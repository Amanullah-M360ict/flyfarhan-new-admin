"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FareFormValues } from "../api/types";
import { invalidateFares } from "../api/queries";
import { cn } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppForm } from "@/lib/form";
import { useAdmin } from "@/features/auth/hooks/use-admin";
import PageContainer from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/ui/loading-button";
import { Label } from "@/components/ui/label";
import { groupFareRequest } from "../api/service";
import { addGroupFareSchema } from "../schema";
import {
  flightDefaults,
  segmentDefaults,
  numberFields,
  newLeg,
} from "../defaults";
import { LookupSelect } from "./lookup";
import { TimeZoneSelect } from "./time-zone-select";
import { FarePricingPreview } from "./fare-pricing-preview";

const tripOptions = [
  { value: "ONE_WAY", label: "One way" },
  { value: "ROUND_TRIP", label: "Round trip" },
  { value: "MULTI_CITY", label: "Multi city" },
];
const labelOf = (key: string) =>
  key.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const box = "min-w-0 space-y-4 rounded-lg bg-muted/60 p-3 sm:p-4";
const sectionHeading =
  "flex items-center gap-3 text-sm font-semibold before:h-px before:w-5 before:bg-border after:h-px after:flex-1 after:bg-border";
export function GroupFareForm({
  initialValues,
  fareId,
}: { initialValues?: FareFormValues; fareId?: number } = {}) {
  const router = useRouter();
  const admin = useAdmin();
  const permission = admin.profile?.permissions.permissions.find(
    (p) =>
      p.permission_name ===
      (fareId ? "Group Fare - View Group Fare" : "Group Fare - New Group Fare"),
  );
  const canWrite = permission?.write === 1;
  const client = useQueryClient();
  const [errors, setErrors] = useState<string[]>([]);
  const [created, setCreated] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const mutation = useMutation({
    mutationFn: (body: unknown) =>
      groupFareRequest(fareId ? "/" + fareId : "", {
        method: fareId ? "PATCH" : "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: async (result) => {
      toast.success(
        result.message ||
          (fareId ? "Group fare updated" : "Group fare created"),
      );
      setCreated(true);
      await invalidateFares(client);
      router.push("/dashboard/group-fare-list?status=true");
    },
    onError: (error) => toast.error(error.message),
  });
  const defaults: {
    flight: Record<string, string>;
    legs: { key: string; segments: Record<string, string>[] }[];
  } = {
    flight: { ...flightDefaults },
    legs: [
      {
        key: "initial-leg",
        segments: [{ ...segmentDefaults, key: "initial-segment" }],
      },
    ],
  };
  const form = useAppForm({
    defaultValues: initialValues ?? defaults,
    onSubmit: async ({ value }) => {
      if (!canWrite || mutation.isPending || created) return;
      const flight: Record<string, unknown> = { ...value.flight };
      numberFields.forEach((key) => {
        flight[key] = Number(flight[key]);
      });
      const legsWithIds = value.legs.map((leg) => ({
        segments: leg.segments.map((segment) => ({
          ...segment,
          ...(segment.id ? { id: Number(segment.id) } : {}),
        })),
      }));
      const parsed = addGroupFareSchema.safeParse({
        ...value,
        flight: { ...flight, ...(fareId ? { id: fareId } : {}) },
        legs: legsWithIds,
      });
      if (!parsed.success) {
        setErrors(
          parsed.error.issues.map(
            (issue) => issue.path.join(" / ") + ": " + issue.message,
          ),
        );
        toast.error("Please complete the required fields");
        return;
      }
      const legs = parsed.data.legs.map((leg) => ({
        segments: leg.segments.map((segment) => {
          const {
            departure_date,
            departure_time,
            departure_time_zone,
            arrival_date,
            arrival_time,
            arrival_time_zone,
            ...rest
          } = segment;
          return {
            ...rest,
            departure_timestamp:
              departure_date + "T" + departure_time + departure_time_zone,
            arrival_timestamp:
              arrival_date + "T" + arrival_time + arrival_time_zone,
          };
        }),
      }));
      const invalid = legs.some((leg) =>
        leg.segments.some(
          (s) =>
            !Number.isFinite(Date.parse(s.departure_timestamp)) ||
            !Number.isFinite(Date.parse(s.arrival_timestamp)) ||
            Date.parse(s.arrival_timestamp) < Date.parse(s.departure_timestamp),
        ),
      );
      if (invalid) {
        setErrors([
          "Arrival must follow departure, including the selected time zones.",
        ]);
        return;
      }
      if (
        parsed.data.flight.reserved_seats > parsed.data.flight.total_seats ||
        Number(parsed.data.flight.max_child_seats) >
          parsed.data.flight.total_seats
      ) {
        setErrors([
          "Reserved and maximum child seats cannot exceed total seats.",
        ]);
        return;
      }
      const payload = { flight: { ...parsed.data.flight }, legs };
      if (payload.flight.type !== "ROUND_TRIP")
        delete payload.flight.return_date;
      setErrors([]);
      await mutation.mutateAsync(payload).catch(() => {});
    },
  });
  function fieldClass(name: string, value: unknown) {
    const key = name.split(".").at(-1) ?? "";
    const required = name.startsWith("flight.")
      ? [
          "type",
          "vendor",
          "group_country",
          "vendor_total_cost",
          "b2b_price",
          "b2c_price",
          "total_seats",
          "reserved_seats",
          "fare_class",
        ].includes(key) ||
        (key === "return_date" &&
          form.getFieldValue("flight.type") === "ROUND_TRIP")
      : [
          "departure_airport_code",
          "arrival_airport_code",
          "departure_date",
          "departure_time",
          "departure_time_zone",
          "arrival_date",
          "arrival_time",
          "arrival_time_zone",
          "carrier_marketing_code",
          "carrier_operating_code",
        ].includes(key);
    const invalid =
      required &&
      submitted &&
      (value === "" ||
        value === undefined ||
        value === null ||
        (key === "group_country" && Number(value) <= 0));
    return cn(
      "space-y-1.5",
      required &&
        "[&_label]:after:ml-0.5 [&_label]:after:text-destructive [&_label]:after:content-['*']",
      invalid &&
        "[&_input]:border-destructive [&_input]:ring-destructive/20 [&_[data-slot=popover-trigger]]:border-destructive [&_[data-slot=select-trigger]]:border-destructive",
    );
  }
  const text = (key: string, label = labelOf(key), type = "text") => (
    <form.AppField
      key={key}
      name={`flight.${key}`}
      children={(field) => (
        <div className={fieldClass(field.name, field.state.value)}>
          <field.TextField label={label} type={type} />
        </div>
      )}
    />
  );
  const select = (
    key: string,
    label: string,
    options: { value: string; label: string }[],
  ) => (
    <form.AppField
      key={key}
      name={`flight.${key}`}
      children={(field) => (
        <div className={fieldClass(field.name, field.state.value)}>
          <field.SelectField label={label} options={options} />
        </div>
      )}
    />
  );
  function changeType(type: string) {
    const legs = form.getFieldValue("legs");
    if (type === "ONE_WAY") form.setFieldValue("legs", legs.slice(0, 1));
    else if (type === "ROUND_TRIP")
      form.setFieldValue(
        "legs",
        legs.length >= 2 ? legs.slice(0, 2) : [...legs, newLeg()],
      );
    else if (legs.length < 3)
      form.setFieldValue("legs", [
        ...legs,
        ...Array.from({ length: 3 - legs.length }, () => newLeg()),
      ]);
  }
  const loading = admin.status === "loading" || admin.profileQuery.isPending;
  return (
    <PageContainer
      pageTitle={fareId ? "Edit group fare #" + fareId : "Create group fare"}
      pageHeaderAction={
        <Button
          size="sm"
          variant="outline"
          render={
            <Link
              aria-label="View group fares"
              href="/dashboard/group-fare-list?status=true"
            />
          }
        >
          View group fares
        </Button>
      }
      pageDescription="Configure seats, pricing and flight segments."
      isLoading={loading}
      access={loading || canWrite}
    >
      <form
        className="space-y-4 text-[13px] [&_label]:text-[13px] [&_label]:font-normal [&_label]:leading-5 [&_[data-slot=field]]:gap-1.5 [&_input]:h-8 [&_input]:rounded-md [&_input]:bg-background [&_input]:px-2.5 [&_input]:text-[13px] [&_textarea]:rounded-md [&_textarea]:bg-background [&_textarea]:text-[13px] [&_[data-slot=select-trigger]]:h-8 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:rounded-md [&_[data-slot=select-trigger]]:bg-background [&_[data-slot=select-trigger]]:text-[13px] [&_button[role=combobox]]:h-8 [&_button[role=combobox]]:rounded-md [&_button[role=combobox]]:bg-background [&_button[role=combobox]]:text-[13px] [&_button[data-slot=popover-trigger]]:h-8 [&_button[data-slot=popover-trigger]]:rounded-md [&_button[data-slot=popover-trigger]]:bg-background [&_button[data-slot=popover-trigger]]:text-[13px]"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          void form.handleSubmit();
        }}
      >
        {created ? (
          <div
            role="status"
            className="flex items-center justify-between rounded-lg border border-success/25 bg-success/10 p-3 text-sm"
          >
            <span>Group fare created successfully.</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                form.reset();
                setCreated(false);
                setSubmitted(false);
                setErrors([]);
              }}
            >
              Create another
            </Button>
          </div>
        ) : null}
        {errors.length > 0 && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            <ul className="list-inside list-disc">
              {errors.map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
          </div>
        )}
        <fieldset
          disabled={mutation.isPending || created}
          className="grid min-w-0 items-start gap-4 disabled:opacity-70 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_380px]"
        >
          <div className="min-w-0 space-y-4">
            <section className={box}>
              <h2 className={sectionHeading}>Flight information</h2>
              <div className="grid gap-x-3 gap-y-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                <form.AppField
                  name="flight.type"
                  listeners={{ onChange: ({ value }) => changeType(value) }}
                  children={(field) => (
                    <div className={fieldClass(field.name, field.state.value)}>
                      <field.SelectField
                        label="Flight type"
                        options={tripOptions}
                      />
                    </div>
                  )}
                />
                <form.Subscribe
                  selector={(state) => state.values.flight.type}
                  children={(type) =>
                    type === "ROUND_TRIP"
                      ? text("return_date", "Return date", "date")
                      : null
                  }
                />
                <form.Field
                  name="flight.vendor"
                  children={(field) => (
                    <div className={fieldClass(field.name, field.state.value)}>
                      <Label>Vendor</Label>
                      <LookupSelect
                        kind="vendors"
                        label="Vendor"
                        value={field.state.value}
                        onSelect={(item) => field.handleChange(item.api || "")}
                      />
                    </div>
                  )}
                />
                <form.Field
                  name="flight.group_country"
                  children={(field) => (
                    <div className={fieldClass(field.name, field.state.value)}>
                      <Label>Group country</Label>
                      <LookupSelect
                        kind="countries"
                        label="Group country"
                        value={
                          field.state.value === "0" ? "" : field.state.value
                        }
                        onSelect={(item) => field.handleChange(String(item.id))}
                      />
                    </div>
                  )}
                />
                {["total_seats", "max_child_seats", "reserved_seats"].map(
                  (key) => text(key, labelOf(key), "number"),
                )}
                {select("fare_class", "Fare class", [
                  { value: "Y", label: "Economy" },
                  { value: "P", label: "Premium economy" },
                  { value: "B", label: "Business" },
                  { value: "F", label: "First class" },
                ])}
                {select("is_meal_provided", "Meal", [
                  { value: "true", label: "Included" },
                  { value: "false", label: "Not included" },
                ])}
                {text("auto_cancel_hours", "Auto cancel (hrs)", "number")}
                {text(
                  "agent_booking_hold_minutes",
                  "Booking hold (min)",
                  "number",
                )}
                {text("pnr", "PNR")}
              </div>
              <p className="text-xs text-muted-foreground">
                Booking hold is disabled when hold minutes is 0.
              </p>
            </section>

            <form.Subscribe
              selector={(state) => state.values.legs}
              children={(legs) => (
                <div className="space-y-4">
                  {legs.map((leg, li) => (
                    <section key={leg.key} className={box}>
                      <div className="flex items-center justify-between">
                        <h2 className={sectionHeading}>Flight {li + 1}</h2>
                        {li > 0 && (
                          <Button
                            type="button"
                            variant="destructive"
                            size="xs"
                            onClick={() => {
                              const next = legs.filter((_, i) => i !== li);
                              form.setFieldValue("legs", next);
                              form.setFieldValue(
                                "flight.type",
                                next.length === 1
                                  ? "ONE_WAY"
                                  : next.length === 2
                                    ? "ROUND_TRIP"
                                    : "MULTI_CITY",
                              );
                            }}
                          >
                            Remove flight
                          </Button>
                        )}
                      </div>
                      {leg.segments.map((segment, si) => {
                        const prefix = `legs[${li}].segments[${si}]` as const;
                        const segmentText = (key: string) => {
                          const type = key.endsWith("_date")
                            ? "date"
                            : key.endsWith("_time")
                              ? "time"
                              : "text";
                          return (
                            <form.AppField
                              key={key}
                              name={`${prefix}.${key}`}
                              children={(field) => (
                                <div
                                  className={fieldClass(
                                    field.name,
                                    field.state.value,
                                  )}
                                >
                                  <field.TextField
                                    label={labelOf(key)}
                                    type={type}
                                  />
                                </div>
                              )}
                            />
                          );
                        };
                        return (
                          <div
                            key={segment.key}
                            className="space-y-4 rounded-md border border-border/60 bg-background/50 p-3"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="mr-auto text-xs font-medium">
                                Segment {si + 1}
                              </h3>
                              <div className="w-full sm:w-64">
                                <LookupSelect
                                  kind="flights"
                                  label="Quick fill from saved flights"
                                  value=""
                                  onSelect={(item) => {
                                    const patch = {
                                      departure_airport_code: item.origin,
                                      arrival_airport_code: item.destination,
                                      carrier_marketing_code: item.carrier,
                                      carrier_operating_code: item.carrier,
                                      carrier_marketing_flight_number:
                                        item.flight_number,
                                      carrier_operating_flight_number:
                                        item.flight_number,
                                      departure_time: item.departure_time,
                                      arrival_time: item.arrival_time,
                                      departure_time_zone:
                                        item.departure_time_zone,
                                      arrival_time_zone: item.arrival_time_zone,
                                    };
                                    Object.entries(patch).forEach(
                                      ([key, value]) => {
                                        if (value)
                                          form.setFieldValue(
                                            `${prefix}.${key}`,
                                            value,
                                          );
                                      },
                                    );
                                    if (item.group_country)
                                      form.setFieldValue(
                                        "flight.group_country",
                                        String(item.group_country),
                                      );
                                  }}
                                />
                              </div>
                              {si > 0 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="xs"
                                  onClick={() =>
                                    form.setFieldValue(
                                      `legs[${li}].segments`,
                                      leg.segments.filter((_, i) => i !== si),
                                    )
                                  }
                                >
                                  Remove segment
                                </Button>
                              )}
                            </div>
                            <div className="grid gap-x-3 gap-y-3 sm:grid-cols-2 2xl:grid-cols-4">
                              {(["departure", "arrival"] as const).map(
                                (side) => (
                                  <form.Field
                                    key={side}
                                    name={`${prefix}.${side}_airport_code`}
                                    children={(field) => (
                                      <div
                                        className={fieldClass(
                                          field.name,
                                          field.state.value,
                                        )}
                                      >
                                        <Label>{labelOf(side)} airport</Label>
                                        <LookupSelect
                                          kind="airports"
                                          label="Airport"
                                          value={field.state.value}
                                          onSelect={(item) => {
                                            field.handleChange(
                                              item.iata_code || "",
                                            );
                                            form.setFieldValue(
                                              `${prefix}.${side}_city`,
                                              [item.city_name, item.country]
                                                .filter(Boolean)
                                                .join(" "),
                                            );
                                          }}
                                        />
                                      </div>
                                    )}
                                  />
                                ),
                              )}
                              {[
                                "departure_date",
                                "departure_time",
                                "arrival_date",
                                "arrival_time",
                              ].map(segmentText)}
                              {["departure_time_zone", "arrival_time_zone"].map(
                                (key) => (
                                  <form.AppField
                                    key={key}
                                    name={`${prefix}.${key}`}
                                    children={(field) => (
                                      <div
                                        className={fieldClass(
                                          field.name,
                                          field.state.value,
                                        )}
                                      >
                                        <Label>{labelOf(key)}</Label>
                                        <TimeZoneSelect
                                          label={labelOf(key)}
                                          value={field.state.value}
                                          onChange={field.handleChange}
                                        />
                                      </div>
                                    )}
                                  />
                                ),
                              )}
                              {[
                                "carrier_marketing_code",
                                "carrier_operating_code",
                              ].map((key) => (
                                <form.Field
                                  key={key}
                                  name={`${prefix}.${key}`}
                                  children={(field) => (
                                    <div
                                      className={fieldClass(
                                        field.name,
                                        field.state.value,
                                      )}
                                    >
                                      <Label>{labelOf(key)}</Label>
                                      <LookupSelect
                                        kind="airlines"
                                        label="Airline"
                                        value={field.state.value}
                                        onSelect={(item) =>
                                          field.handleChange(
                                            item.code || item.iata_code || "",
                                          )
                                        }
                                      />
                                    </div>
                                  )}
                                />
                              ))}
                              {[
                                "carrier_marketing_flight_number",
                                "carrier_operating_flight_number",
                              ].map(segmentText)}
                            </div>
                            <details className="text-xs">
                              <summary className="cursor-pointer text-muted-foreground">
                                City, terminal & aircraft details
                              </summary>
                              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                {[
                                  "departure_city",
                                  "arrival_city",
                                  "departure_terminal_code",
                                  "arrival_terminal_code",
                                  "carrier_aircraft_code",
                                  "carrier_aircraft_name",
                                ].map(segmentText)}
                              </div>
                            </details>
                          </div>
                        );
                      })}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          form.pushFieldValue(`legs[${li}].segments`, {
                            ...segmentDefaults,
                            key: crypto.randomUUID(),
                          })
                        }
                      >
                        Add segment
                      </Button>
                    </section>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      form.pushFieldValue("legs", newLeg());
                      const count = legs.length + 1;
                      form.setFieldValue(
                        "flight.type",
                        count === 2 ? "ROUND_TRIP" : "MULTI_CITY",
                      );
                    }}
                  >
                    Add flight
                  </Button>
                </div>
              )}
            />
            <section className={box}>
              <h2 className={sectionHeading}>Baggage allowance</h2>
              <div className="grid gap-x-3 gap-y-3 sm:grid-cols-2 2xl:grid-cols-4">
                {text("baggage_weight", "Checked baggage weight", "number")}
                {select("baggage_unit", "Checked baggage unit", [
                  { value: "KG", label: "KG" },
                  { value: "PIECES", label: "Pieces" },
                ])}
                {text("hand_baggage_weight", "Hand baggage weight", "number")}
                {select("hand_baggage_unit", "Hand baggage unit", [
                  { value: "KG", label: "KG" },
                  { value: "PIECES", label: "Pieces" },
                ])}
              </div>
            </section>
          </div>
          <aside className="min-w-0 space-y-5 xl:sticky xl:top-4">
            <form.Subscribe
              selector={(state) => state.values.flight}
              children={(flight) => <FarePricingPreview flight={flight} />}
            />
            <section className="space-y-3">
              <h2 className={sectionHeading}>Pricing & cost</h2>
              <div className="space-y-3">
                {[
                  [
                    "Vendor costs",
                    [
                      "adult_vendor_cost",
                      "child_vendor_cost",
                      "infant_vendor_cost",
                      "vendor_total_cost",
                    ],
                  ],
                  [
                    "B2B prices",
                    ["b2b_price", "child_b2b_price", "infant_b2b_price"],
                  ],
                  [
                    "B2C prices",
                    ["b2c_price", "child_b2c_price", "infant_b2c_price"],
                  ],
                ].map(([title, keys]) => (
                  <div
                    key={title as string}
                    className="space-y-3 rounded-lg bg-muted/50 p-3"
                  >
                    <h3 className="text-xs font-medium">{title}</h3>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                      {(keys as string[]).map((key) =>
                        text(
                          key,
                          key === "b2b_price" || key === "b2c_price"
                            ? "Adult price"
                            : labelOf(key),
                          "number",
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section className="space-y-3">
              <form.AppField
                name="flight.extra_description"
                children={(field) => (
                  <field.TextareaField
                    label="Notes / extra description"
                    rows={3}
                  />
                )}
              />
            </section>{" "}
            <div className="flex items-center justify-between gap-3 border-t pt-4">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={mutation.isPending}
                onClick={() =>
                  router.push("/dashboard/group-fare-list?status=true")
                }
              >
                Cancel
              </Button>
              <LoadingButton
                type="submit"
                size="sm"
                loading={mutation.isPending}
                disabled={!canWrite || created}
              >
                {fareId ? "Save changes" : "Create group fare"}
              </LoadingButton>
            </div>
          </aside>
        </fieldset>
      </form>
    </PageContainer>
  );
}
