"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  IconPlus,
  IconRefresh,
  IconChevronLeft,
  IconChevronRight,
  IconPhone,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAdmin } from "@/features/auth/hooks/use-admin";
import { toast } from "sonner";
import {
  bookingKey,
  GetB2BFlightBookingList,
  GetFlightAPIList,
  GetAllStaff,
  assignStaff,
} from "../api/service";
import { formatNumber } from "../utils";
import { dhakaDate } from "@/features/overview/utils/format";

const parsers = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(20),
  q: parseAsString.withDefault(""),
  reputation: parseAsString.withDefault(""),
  status: parseAsString.withDefault(""),
  flightAPIID: parseAsString.withDefault(""),
  flight_date: parseAsString.withDefault(""),
};
const statuses = [
  ["", "All"],
  ["pending", "Pending"],
  ["booked", "Hold"],
  ["processing", "Processing"],
  ["issued", "Issued"],
  ["booking-cancelled", "Cancelled"],
  ["cancel_requested", "Cancel requested"],
];
const selectStyle =
  "h-8 min-w-0 rounded-lg border border-input bg-background px-2 text-xs";
const providerLogos: [RegExp, string][] = [
  [/^SABRE/i, "sabre.jpg"],
  [/^BDFARE/i, "bdfare.png"],
  [/^VERTEIL/i, "verteil.png"],
  [/^NZTRIP/i, "nztrip.jpg"],
  [/^AIR ARABIA/i, "air-arabia.png"],
  [/^TRAVELPORT/i, "travelport.png"],
  [/^WT/i, "wt.png"],
  [/^TAKE/i, "TAKEOFF.svg"],
  [/US BANGLA/i, "homepage_logo.png.svg"],
];

function StaffAssignment({ id }: { id: number }) {
  const [open, setOpen] = useState(false);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: [...bookingKey, "staff"],
    queryFn: ({ signal }) => GetAllStaff(signal),
    enabled: open,
    staleTime: 60_000,
  });
  const mutation = useMutation({
    mutationFn: (staffId: number) => assignStaff(id, staffId),
    onSuccess: async () => {
      toast.success("Staff assigned");
      setOpen(false);
      await client.invalidateQueries({ queryKey: [...bookingKey, "list"] });
    },
    onError: (error) => toast.error(error.message),
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="xs" variant="outline" />}>
        Assign
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign staff</DialogTitle>
        </DialogHeader>
        {query.isPending ? (
          <p>Loading staff…</p>
        ) : query.isError ? (
          <Button onClick={() => void query.refetch()}>Retry</Button>
        ) : (
          <div className="max-h-80 overflow-auto space-y-1">
            {query.data?.data
              ?.filter((staff) => staff.status)
              .map((staff) => (
                <Button
                  key={staff.id}
                  variant="outline"
                  className="w-full justify-between"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate(staff.id)}
                >
                  {staff.username}
                  <span className="text-muted-foreground text-xs">
                    {staff.role}
                  </span>
                </Button>
              ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function BookingList() {
  const { profile, profileQuery } = useAdmin();
  const allowed = profile?.permissions.permissions.find(
    (p) => p.permission_name === "B2B - Flight Booking",
  );
  const [filters, setFilters] = useQueryStates(parsers);
  const [searchState, setSearchState] = useState({
    query: filters.q,
    value: filters.q,
  });
  if (searchState.query !== filters.q)
    setSearchState({ query: filters.q, value: filters.q });
  const search =
    searchState.query === filters.q ? searchState.value : filters.q;
  const setSearch = (value: string) =>
    setSearchState({ query: filters.q, value });
  useEffect(() => {
    if (search === filters.q) return;
    const timer = setTimeout(
      () => void setFilters({ q: search, page: 1 }),
      400,
    );
    return () => clearTimeout(timer);
  }, [search, filters.q, setFilters]);
  const page = Math.max(1, filters.page);
  const limit = Math.min(100, Math.max(1, filters.limit));
  const query = useQuery({
    queryKey: [...bookingKey, "list", { ...filters, page, limit }],
    queryFn: ({ signal }) =>
      GetB2BFlightBookingList({ ...filters, page, limit }, signal),
    enabled: allowed?.read === 1,
    placeholderData: keepPreviousData,
  });
  const providers = useQuery({
    queryKey: [...bookingKey, "providers"],
    queryFn: ({ signal }) => GetFlightAPIList(signal),
    enabled: allowed?.read === 1,
    staleTime: 300_000,
  });
  const rows = query.data?.data ?? [];
  const airlines = new Map(
    rows
      .flatMap((row) => row.segments ?? [])
      .map((segment) => [segment.airline_code, segment.airline]),
  );
  if (filters.status && !airlines.has(filters.status))
    airlines.set(filters.status, filters.status);
  const total = Number(query.data?.total ?? rows.length);
  const today = dhakaDate();
  const tomorrow = new Date(
    new Date(today + "T00:00:00Z").getTime() + 86_400_000,
  )
    .toISOString()
    .slice(0, 10);
  if (profileQuery.isPending)
    return (
      <p className="text-muted-foreground text-sm">Loading permissions…</p>
    );
  if (allowed?.read !== 1)
    return (
      <p className="text-destructive">
        You do not have permission to view B2B flight bookings.
      </p>
    );
  return (
    <div className="space-y-3 min-w-0">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-xl font-semibold">B2B Flight Bookings</h1>
          <p className="text-xs text-muted-foreground">
            Manage flight bookings and agency tickets
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link
            href="/dashboard/flight-booking/failed"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Failed bookings
          </Link>
          {allowed.write === 1 && (
            <Link
              href="/dashboard/flight-booking/manual-booking"
              className={buttonVariants({ size: "sm" })}
            >
              <IconPlus /> Add manual booking
            </Link>
          )}
          <Button
            size="sm"
            variant="outline"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <IconRefresh /> Refresh
          </Button>
        </div>
      </div>
      <Card size="sm">
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Input
              aria-label="Search booking"
              placeholder="PNR, agency, user"
              className="w-52"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <ToggleGroup
              size="sm"
              variant="outline"
              spacing={0}
              value={[filters.reputation || "all"]}
              onValueChange={(value) => {
                if (value[0])
                  void setFilters({
                    reputation: value[0] === "all" ? "" : value[0],
                    page: 1,
                  });
              }}
              className="flex-wrap"
            >
              {statuses.map(([value, label]) => (
                <ToggleGroupItem key={label} value={value || "all"}>
                  {label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="flex items-center flex-wrap gap-2">
            <select
              aria-label="Airline"
              className={selectStyle}
              value={filters.status}
              onChange={(e) =>
                void setFilters({ status: e.target.value, page: 1 })
              }
            >
              <option value="">All airlines</option>
              {Array.from(airlines).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="API provider"
              className={selectStyle}
              value={filters.flightAPIID}
              onChange={(e) =>
                void setFilters({ flightAPIID: e.target.value, page: 1 })
              }
            >
              <option value="">All providers</option>
              {providers.data?.data?.map((p) => (
                <option key={p.id} value={p.api}>
                  {p.api}
                </option>
              ))}
              {filters.flightAPIID &&
                !providers.data?.data?.some(
                  (p) => p.api === filters.flightAPIID,
                ) && <option>{filters.flightAPIID}</option>}
            </select>
            <Button
              size="sm"
              variant={filters.flight_date === today ? "default" : "outline"}
              onClick={() =>
                void setFilters({
                  flight_date: filters.flight_date === today ? "" : today,
                  page: 1,
                })
              }
            >
              Today flight
            </Button>
            <Input
              aria-label="Flight date"
              type="date"
              className="w-auto"
              value={filters.flight_date}
              onChange={(e) =>
                void setFilters({ flight_date: e.target.value, page: 1 })
              }
            />
            <Button
              size="sm"
              variant={filters.flight_date === tomorrow ? "default" : "outline"}
              onClick={() =>
                void setFilters({
                  flight_date: filters.flight_date === tomorrow ? "" : tomorrow,
                  page: 1,
                })
              }
            >
              Tomorrow flight
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setSearch("");
                void setFilters({
                  q: "",
                  reputation: "",
                  status: "",
                  flightAPIID: "",
                  flight_date: "",
                  page: 1,
                });
              }}
            >
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>
      <div className="rounded-lg border overflow-hidden">
        <Table className="text-xs [&_td]:py-1.5 [&_th]:h-9">
          <TableHeader className="bg-muted/40">
            <TableRow>
              {[
                "PNR",
                "Airline",
                "API",
                "Status",
                "Route / Flight",
                "Passengers",
                "Booked date",
                "Flight date",
                "Time limit",
                "Amount",
                "Staff",
                "Agency",
                "View",
              ].map((head) => (
                <TableHead key={head}>{head}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {query.isPending ? (
              <TableRow>
                <TableCell colSpan={13} className="py-12 text-center">
                  Loading bookings…
                </TableCell>
              </TableRow>
            ) : query.isError ? (
              <TableRow>
                <TableCell
                  colSpan={13}
                  className="py-8 text-center text-destructive"
                >
                  {query.error.message}{" "}
                  <Button size="sm" onClick={() => void query.refetch()}>
                    Retry
                  </Button>
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={13}
                  className="py-8 text-center text-muted-foreground"
                >
                  No bookings found.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => {
                const segment = row.segments?.[0],
                  agency = row.agency_info,
                  logo = providerLogos.find(([pattern]) =>
                    pattern.test(row.api ?? ""),
                  )?.[1];
                return (
                  <TableRow key={row.booking_id}>
                    <TableCell>
                      <Link
                        prefetch={false}
                        href={"/dashboard/flight-booking/" + row.booking_id}
                        className="font-semibold text-primary hover:underline"
                      >
                        {row.airline_pnr || row.pnr_code || row.booking_id}
                      </Link>
                    </TableCell>
                    <TableCell>{segment?.airline || "—"}</TableCell>
                    <TableCell>
                      {logo && (
                        <Image
                          src={"/" + logo}
                          alt=""
                          width={42}
                          height={18}
                          className="object-contain max-h-5 w-auto"
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          /cancel|fail/i.test(row.booking_status)
                            ? "destructive"
                            : "outline"
                        }
                        className="capitalize"
                      >
                        {row.change_status || row.booking_status}
                      </Badge>
                      {row.cancel_requested && (
                        <p className="text-destructive">Cancel requested</p>
                      )}
                    </TableCell>
                    <TableCell>
                      {row.route}
                      <p className="text-muted-foreground">
                        {row.journey_type}
                      </p>
                    </TableCell>
                    <TableCell
                      className="max-w-44 truncate"
                      title={row.travelers
                        ?.map((p) => p.first_name + " " + p.last_name)
                        .join(", ")}
                    >
                      {row.travelers
                        ?.map((p) => p.first_name + " " + p.last_name)
                        .join(", ") || row.total_passenger}
                    </TableCell>
                    <TableCell>{row.created_at?.slice(0, 16)}</TableCell>
                    <TableCell>
                      {segment?.departure_date}{" "}
                      {segment?.departure_time?.slice(0, 5)}
                    </TableCell>
                    <TableCell>
                      {String(row.ticket_issue_last_time ?? "—")}
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {formatNumber(
                        row.pricing?.final_payable_amount ?? row.payable_amount,
                      )}{" "}
                      BDT
                    </TableCell>
                    <TableCell>
                      {row.assigned_to ? (
                        row.assigned_to_name
                      ) : allowed.write === 1 ? (
                        <StaffAssignment id={row.booking_id} />
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      {agency && (
                        <>
                          <Link
                            prefetch={false}
                            href={
                              "/dashboard/flight-booking/agency/" + agency.id
                            }
                            className="text-primary hover:underline"
                          >
                            {agency.name}
                          </Link>
                          {agency.phone && (
                            <div className="flex items-center gap-2">
                              <a
                                aria-label="WhatsApp"
                                href={
                                  "https://wa.me/" +
                                  agency.phone.replace(/\D/g, "")
                                }
                                target="_blank"
                                rel="noreferrer"
                              >
                                <IconBrandWhatsapp size={14} />
                              </a>
                              <a
                                aria-label="Call agency"
                                href={"tel:" + agency.phone}
                              >
                                <IconPhone size={14} />
                              </a>
                            </div>
                          )}
                        </>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link
                        prefetch={false}
                        href={"/dashboard/flight-booking/" + row.booking_id}
                        className={buttonVariants({
                          variant: "link",
                          size: "xs",
                        })}
                      >
                        View
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t p-2 text-xs">
          <span>{query.isFetching ? "Updating…" : total + " bookings"}</span>
          <div className="flex items-center gap-2">
            <select
              className={selectStyle}
              aria-label="Rows per page"
              value={limit}
              onChange={(e) =>
                void setFilters({ limit: Number(e.target.value), page: 1 })
              }
            >
              {[10, 20, 50, 100].map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Previous page"
              disabled={page === 1 || query.isFetching}
              onClick={() => void setFilters({ page: page - 1 })}
            >
              <IconChevronLeft />
            </Button>
            <span>
              Page {page} of {Math.max(1, Math.ceil(total / limit))}
            </span>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Next page"
              disabled={page >= Math.ceil(total / limit) || query.isFetching}
              onClick={() => void setFilters({ page: page + 1 })}
            >
              <IconChevronRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
