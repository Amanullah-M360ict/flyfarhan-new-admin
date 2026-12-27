/* oxlint-disable shadcn/no-raw-colors -- Original flight booking document palette. */
"use client";
import Image from "next/image";
import { ChevronDown, ChevronUp, Pencil } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  TB2BFlightBookingDetails,
  Traveler,
  UpdateFlightBooking,
} from "@/features/flight-booking/api";
import {
  formateFlightTime,
  formatFlightDate,
  formatNumber,
  hostedImage,
  minutesToHoursMinutes,
} from "@/features/flight-booking/utils";
import { Badge } from "@/components/ui/badge";
import { LoadingButton as Button } from "@/components/ui/loading-button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

import { useQueryClient } from "@tanstack/react-query";
import { invalidateBookingRecords } from "@/features/flight-booking/api/service";

type Props = {
  data: TB2BFlightBookingDetails;
  canEdit: boolean;
};

const BookingDetails = ({ data, canEdit }: Props) => {
  const queryClient = useQueryClient();
  const isIssued = data?.booking_status === "issued";
  const [isCustomerFareOpen, setIsCustomerFareOpen] = useState(true);
  const [isPassengerOpen, setIsPassengerOpen] = useState(true);
  const [open, setOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [baggagePassenger, setBaggagePassenger] = useState<Traveler | null>(
    null,
  );
  const [baggageDescription, setBaggageDescription] = useState("");
  const [isBaggageUpdating, setIsBaggageUpdating] = useState(false);

  const handleOpen = (url: string) => {
    setFileUrl(url);
    setOpen(true);
  };

  const openBaggageModal = (passenger: Traveler) => {
    if (!canEdit) return;
    setBaggagePassenger(passenger);
    setBaggageDescription(passenger.baggage_description || "");
  };

  const handleBaggageUpdate = async () => {
    if (!baggagePassenger || !canEdit) return;

    if (baggageDescription === (baggagePassenger.baggage_description || "")) {
      toast.info("No baggage changes to update");
      return;
    }

    setIsBaggageUpdating(true);

    try {
      const response = await UpdateFlightBooking(
        {
          travelers: [
            {
              id: baggagePassenger.id,
              baggage_description: baggageDescription,
            },
          ],
        },
        data.booking_id,
      );

      if (response.success) {
        toast.success(response.message || "Baggage updated successfully");
        setBaggagePassenger(null);
        void invalidateBookingRecords(queryClient);
      } else {
        toast.error(response.message || "Failed to update baggage");
      }
    } catch {
      toast.error("Failed to update baggage");
    } finally {
      setIsBaggageUpdating(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1000px] bg-primary/5 p-4 dark:bg-card text-gray-900 dark:text-card-foreground ">
      <div className="mb-2">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-medium text-[#292764] dark:text-foreground">
              {data?.route}
            </h1>
            <span className="rounded bg-orange-100 dark:bg-amber-950/50 px-2 py-0.5 text-sm text-orange-600 dark:text-amber-300">
              {data?.change_status ? data?.change_status : data?.booking_status}{" "}
              {data?.cancel_requested && (
                <span className="animate-bounce text-xs font-bold text-red-800 dark:text-red-200">
                  {" "}
                  (Cancel Requested)
                </span>
              )}
            </span>
            <Badge>{data?.api}</Badge>
          </div>
        </div>

        {/* Booking Details Row */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-[5px] bg-[#f7f9fa] dark:bg-muted/50 p-[12px]">
            <div className="text-xs text-[#292764cb] dark:text-foreground/90">
              Booking Id
            </div>
            <div className=" text-[16px] text-sm ">{data?.booking_id}</div>
          </div>
          <div className="rounded-[5px] bg-[#f7f9fa] dark:bg-muted/50 p-[12px]">
            <div className="text-xs text-[#292764cb] dark:text-foreground/90">
              Booking Created
            </div>
            <div className="text-[16px] text-[#00597d] dark:text-primary">
              {data?.created_at?.slice(0, 16)}
            </div>
          </div>

          <div className="rounded-[5px] bg-[#f7f9fa] dark:bg-muted/50 p-[12px]">
            <div className="text-xs text-[#292764cb] dark:text-foreground/90">
              Departure Date
            </div>
            <div className="text-[16px] text-[#00597d] dark:text-primary">
              {data?.segment?.[0]?.departure_date?.slice(0, 10)}
            </div>
          </div>

          {isIssued ? (
            <div className="rounded-[5px] bg-[#f7f9fa] dark:bg-muted/50 p-[12px]">
              <div className="text-xs text-[#292764cb] dark:text-foreground/90">
                Issued At
              </div>
              <div className="text-[16px] text-[#00597d] dark:text-primary">
                {data?.issued_at || "—"}
              </div>
            </div>
          ) : (
            <div className="rounded-[5px] border border-red-400 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-[12px] shadow-sm">
              <div className="text-xs font-semibold text-red-600 dark:text-red-300">
                Issue Before
              </div>
              <div className="text-sm font-bold text-red-700 dark:text-red-300">
                {data?.ticket_issue_last_time?.slice(0, 16)}
              </div>
            </div>
          )}
          {!isIssued && data?.issue_before_text && (
            <div className="rounded-[5px] border border-orange-400 dark:border-amber-800 bg-orange-50 dark:bg-amber-950/40 p-[12px] shadow-sm">
              <div className="text-xs font-semibold text-orange-600 dark:text-amber-300">
                Issue Before Info
              </div>
              <div className="text-sm font-bold text-orange-700 dark:text-amber-300">
                {data?.issue_before_text}
              </div>
            </div>
          )}

          <div className="rounded-[5px] bg-[#f7f9fa] dark:bg-muted/50 p-[12px]">
            <div className="text-xs text-[#292764cb] dark:text-foreground/90">
              PNR
            </div>
            <div className="text-sm text-[#00597d] dark:text-primary">
              {data?.airline_pnr}
            </div>
          </div>
          <div className="rounded-[5px] bg-[#f7f9fa] dark:bg-muted/50 p-[12px]">
            <div className="text-xs text-[#292764cb] dark:text-foreground/90">
              GDS PNR
            </div>
            <div className="text-sm text-[#00597d] dark:text-primary">
              {data?.pnr_code}
            </div>
          </div>

          <div className="rounded-[5px] bg-[#f7f9fa] dark:bg-muted/50 p-[12px]">
            <div className="text-xs text-[#292764cb] dark:text-foreground/90">
              Refundable
            </div>
            <div className="text-sm text-[#00597d] dark:text-primary">
              {data?.refundable ? "Yes" : "No"}
            </div>
          </div>
          <div className="rounded-[5px] bg-[#dbf9e8] dark:bg-emerald-950/40 p-[12px]">
            <div className="text-xs text-[#292764cb] dark:text-foreground/90">
              Total Amount
            </div>
            <div className=" text-sm font-medium text-green-700 dark:text-emerald-300">
              {formatNumber(Number(data?.pricing?.final_payable_amount))} BDT
            </div>
          </div>
        </div>
      </div>

      {/* Flight Information */}
      <div className="mb-6">
        {data?.segment?.map((segment, index) => (
          <div
            className="rounded-[5px] border border-[#2927641c] dark:border-border "
            key={index}
          >
            <div className="rounded-sm bg-[#2927641c] dark:bg-muted px-[16px] py-[6.4px]">
              <div className="flex items-center gap-2 text-sm text-[#292764] dark:text-foreground">
                <span className="flex items-center ">
                  {segment?.origin?.split(",")[1]?.split(")")[0]?.trim() ||
                    segment?.origin}{" "}
                  -{" "}
                  {segment?.destination?.split(",")[1]?.split(")")[0]?.trim() ||
                    segment?.destination}
                </span>
                <span>|</span>
                <span>{segment?.departure_date?.split(" ")[0]}</span>
                <span>|</span>
                <span>
                  {segment?.stoppage !== 0
                    ? segment?.stoppage === 1
                      ? "1 Stop"
                      : segment?.stoppage === 2 && "2 Stop"
                    : "Non Stop"}
                </span>
              </div>
            </div>
            <div key={segment?.id} className="p-[16px]">
              <div className=" flex items-center gap-2">
                <Image
                  unoptimized
                  src={hostedImage(
                    `/${segment?.airline_logo || "/placeholder.svg"}`,
                  )}
                  alt={""}
                  width={24}
                  height={24}
                />
                <span className="text-sm text-[#00597d] dark:text-primary">
                  {segment?.airline} | {segment?.airline_code}-
                  {segment?.flight_number} | {segment?.class}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-medium  text-[#292764] dark:text-foreground">
                    {segment?.departure_date?.split(" ")[0]},{" "}
                    <span className="text-primary">
                      {formateFlightTime(segment?.departure_time)}
                    </span>
                  </div>

                  <div className="mt-1 text-[11px] leading-[1.2] text-[#292764] dark:text-foreground">
                    {segment?.origin}
                  </div>
                  <div className="text-xs text-[#292764cb] dark:text-foreground/90">
                    ECONOMY
                  </div>
                </div>

                <div className="mr-[17px] flex basis-[48%] flex-col justify-center ps-[8px] md:mr-0 md:basis-[58.3333%] 2xl:pe-[16px]">
                  <div className="invisible block">gap fill up for design</div>
                  <div className="relative border-t border-dashed border-gray-400 dark:border-muted-foreground">
                    <svg
                      className=" absolute left-0 top-1/2 inline-block h-[13px] w-[20px]  -translate-y-1/2 transform  bg-white dark:bg-card fill-current text-primary transition-colors duration-200 ease-in-out"
                      focusable="false"
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />
                    </svg>

                    <svg
                      className="absolute right-0 top-1/2 inline-block h-[25px] w-[20px] -translate-y-1/2 rotate-90 transform fill-current text-primary transition-colors duration-200 ease-in-out"
                      focusable="false"
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                    >
                      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                    </svg>
                  </div>

                  <div className="mt-1 flex items-center justify-around">
                    <p className="flex items-center  text-[8px] text-[#97abc3] dark:text-muted-foreground  md:text-[11px]">
                      <svg
                        className="inline-block h-[20px] w-[15px]  fill-current transition-colors duration-200 ease-in-out"
                        focusable="false"
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        data-testid="ScheduleIcon"
                      >
                        <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />
                        <path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
                      </svg>
                      <span className="ms-1">
                        {minutesToHoursMinutes(segment?.duration).time}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-medium text-[#292764] dark:text-foreground">
                    {formatFlightDate(segment?.arrival_date?.split(" ")[0])},{" "}
                    <span className="text-primary">
                      {formateFlightTime(segment?.arrival_time)}
                    </span>
                  </div>
                  <div className="text-sm leading-[1.1] text-[#292764cb] dark:text-foreground/90"></div>
                  <div className="mt-1 text-[11px] leading-[1.1] text-[#292764] dark:text-foreground">
                    {segment?.destination}
                  </div>
                  <div className="text-xs text-[#292764cb] dark:text-foreground/90">
                    ECONOMY
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Passenger Information */}
      <div>
        <div className="mb-12 overflow-x-auto">
          <h2 className="mb-2 bg-[#f5f5f5] dark:bg-muted px-[10px] py-[4px] text-[12px] font-medium text-[#292764] dark:text-foreground">
            Traveler information
          </h2>
          <table className="min-w-full border border-gray-300 dark:border-border text-xs">
            <thead className="bg-gray-100 dark:bg-muted text-gray-700 dark:text-foreground">
              <tr>
                <th className="border px-2 py-1">Name</th>
                <th className="border px-2 py-1">Type</th>
                <th className="border px-2 py-1">Gender</th>
                <th className="border px-2 py-1">DOB</th>
                <th className="border px-2 py-1">Contact</th>
                <th className="border px-2 py-1">Passport No.</th>
                <th className="border px-2 py-1">PASS. EX. Date</th>
                <th className="border px-2 py-1">Ticket No.</th>
                <th className="border px-2 py-1">Status</th>
                <th className="border px-2 py-1">Baggage</th>
                <th className="border px-2 py-1">Fare</th>
                <th className="border px-2 py-1">Passport</th>
                <th className="border px-2 py-1">Visa</th>
              </tr>
            </thead>
            <tbody>
              {data?.traveler?.map((t) => (
                <tr
                  key={t.id}
                  className="odd:bg-white dark:odd:bg-card even:bg-gray-50 dark:even:bg-muted/30"
                >
                  <td className="border px-2 py-1">
                    {t.first_name} / {t.last_name}
                  </td>
                  <td className="border px-2 py-1">{t.type}</td>
                  <td className="border px-2 py-1">{t.gender}</td>
                  <td className="border px-2 py-1">
                    {" "}
                    {new Date(t.date_of_birth)
                      .toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                      .replace(/ /g, "-")}
                  </td>
                  <td className="border px-2 py-1">{t.contact_number}</td>
                  <td className="border px-2 py-1">
                    {t.passport_number || "N/A"}
                  </td>
                  <td className="border px-2 py-1">
                    {new Date(t.passport_expiry_date)
                      .toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                      .replace(/ /g, "-")}
                  </td>
                  <td className="border px-2 py-1">{t.ticket_number}</td>
                  <td className="border px-2 py-1">{t.ticket_status}</td>

                  <td className="border px-2 py-1">
                    <div className="flex min-w-32 items-center justify-between gap-2">
                      <span className="whitespace-pre-line">
                        {t.baggage_description || "N/A"}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 shrink-0 p-0 text-blue-600 dark:text-primary"
                        aria-label="Edit baggage"
                        disabled={!canEdit}
                        onClick={() => openBaggageModal(t)}
                        title={`Edit baggage for ${t.first_name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="sr-only">
                          Edit baggage for {t.first_name}
                        </span>
                      </Button>
                    </div>
                  </td>
                  <td className="border px-2 py-1">
                    {t.fare?.payable?.toLocaleString()} ৳
                  </td>
                  {t.passport_copy ? (
                    <td className="border px-2 py-1">
                      <button
                        type="button"
                        aria-label="Preview passport"
                        onClick={() => handleOpen(t.passport_copy)}
                        className="cursor-pointer"
                      >
                        <Image
                          unoptimized
                          src={hostedImage(t.passport_copy)}
                          alt=""
                          width={20}
                          height={20}
                        />
                      </button>
                    </td>
                  ) : (
                    <td className="border px-2 py-1">N/A</td>
                  )}
                  {t.visa_copy ? (
                    <td className="border px-2 py-1">
                      <button
                        type="button"
                        aria-label="Preview visa"
                        onClick={() => handleOpen(t.visa_copy)}
                        className="cursor-pointer"
                      >
                        <Image
                          unoptimized
                          src={hostedImage(t.visa_copy)}
                          alt=""
                          width={20}
                          height={20}
                        />
                      </button>
                    </td>
                  ) : (
                    <td className="border px-2 py-1">N/A</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Modal */}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>File Preview</DialogTitle>
              </DialogHeader>
              {fileUrl && (
                <Image
                  unoptimized
                  src={hostedImage(fileUrl)}
                  alt="file"
                  width={600}
                  height={400}
                  className="h-auto w-full rounded-md border"
                />
              )}
            </DialogContent>
          </Dialog>

          <Dialog
            open={Boolean(baggagePassenger)}
            onOpenChange={(isOpen) => {
              if (!isOpen && !isBaggageUpdating) {
                setBaggagePassenger(null);
              }
            }}
          >
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  Update Baggage
                  {baggagePassenger &&
                    ` - ${baggagePassenger.first_name} ${baggagePassenger.last_name}`}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="baggage-description"
                    className="text-sm font-medium"
                  >
                    Baggage Description
                  </label>
                  <Textarea
                    id="baggage-description"
                    value={baggageDescription}
                    onChange={(event) =>
                      setBaggageDescription(event.target.value)
                    }
                    placeholder="Enter baggage description"
                    rows={4}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBaggageUpdating}
                    onClick={() => setBaggagePassenger(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    loading={isBaggageUpdating}
                    onClick={handleBaggageUpdate}
                  >
                    Update Baggage
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {/* ssr info */}
      {data.ssr && data.ssr.length > 0 && (
        <div className="mb-4">
          <h2 className="mb-2 bg-[#f5f5f5] dark:bg-muted px-[10px] py-[4px] text-[12px] font-medium text-[#292764] dark:text-foreground">
            SSR Information
          </h2>
          {/* showing ssr all data in a table */}
          <table className="w-full border border-gray-300 dark:border-border text-xs">
            <thead className="bg-gray-100 dark:bg-muted text-gray-700 dark:text-foreground">
              <tr>
                <th className="border px-2 py-1">Origin</th>
                <th className="border px-2 py-1">Destination</th>
                <th className="border px-2 py-1">Description </th>
                <th className="border px-2 py-1">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.ssr.map((ssrItem) => (
                <tr
                  key={ssrItem.id}
                  className="odd:bg-white dark:odd:bg-card even:bg-gray-50 dark:even:bg-muted/30"
                >
                  <td className="border px-2 py-1">{ssrItem?.origin}</td>
                  <td className="border px-2 py-1">{ssrItem.destination}</td>
                  <td className="border px-2 py-1">{ssrItem.description}</td>
                  <td className="border px-2 py-1">{ssrItem.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Customer Fare Summary */}
      <div className="mb-4">
        <h2 className="mb-2 bg-[#f5f5f5] dark:bg-muted px-[10px] py-[4px] text-[12px] font-medium text-[#292764] dark:text-foreground">
          Fare Summery
        </h2>
        <div className="mt-2 ">
          <table className="w-full">
            <thead>
              <tr className=" rounded-[5px] bg-[#2927641c] dark:bg-muted px-[16px] py-[6.4px] text-sm text-[#292764] dark:text-foreground [&>th]:p-[8px] [&>th]:text-[14px]">
                <th>Pax Type</th>
                <th>Base Fare</th>
                <th>Tax</th>
                <th>Service Fee</th>
                <th>Discount</th>
                <th className="p-2 text-center">Amount</th>
              </tr>
            </thead>
            <tbody className="rounded-sm border border-[#2927641c] dark:border-border  ">
              {data?.traveler?.map((traveler, index) => (
                <tr
                  className="text-[#292764] dark:text-foreground [&>td]:border [&>td]:p-[8px] [&>td]:text-[13px] "
                  key={index}
                >
                  <td className="p-2 text-center">{traveler?.type}</td>
                  <td className="p-2 text-center">
                    {formatNumber(traveler?.fare?.base_fare)}
                  </td>
                  <td className="p-2 text-center">
                    {formatNumber(traveler?.fare?.total_tax)}
                  </td>
                  <td className="p-2 text-center">
                    {formatNumber(traveler?.fare?.convenience_fee)}
                  </td>
                  <td className="p-2 text-center">
                    {traveler?.fare?.discount}
                  </td>

                  <td className="p-2 text-center">
                    {formatNumber(traveler?.fare?.payable)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex items-center justify-end pt-[16px]">
            <div className="basis-[25%]">
              <div className="flex   items-center justify-between">
                <div className="text-[12px] font-[500] text-[#292764cb] dark:text-foreground/90">
                  <p>Total Traveler</p>
                  <p>Total Base Fare</p>
                  <p>Total Taxes</p>
                  <p>Total AIT</p>
                  <p>Total Convenience Fee</p>
                  <p>SSR Price</p>
                  <p>Total Discount (-)</p>
                  <p className="text-green-500 dark:text-emerald-300">
                    Price change extra amount:
                  </p>
                </div>

                <div className="text-right text-[12px] font-[500] text-[#292764cb] dark:text-foreground/90">
                  <p>{data?.total_passenger} Pax</p>
                  <p>{data?.pricing?.base_fare}</p>
                  <p>{data?.pricing?.total_tax}</p>
                  <p>{data?.pricing?.ait}</p>
                  <p>{data?.pricing?.total_convenience_fee}</p>
                  <p>{data?.pricing?.vendor_ssr}</p>
                  <p> {data?.pricing?.total_discount}</p>

                  <p> {data?.pricing?.vendor_extra_amount}</p>
                </div>
              </div>

              <div className="my-[8px] flex items-center justify-between border-t border-t-[#2927641c] dark:border-border px-[8px] py-[8px] text-[14px] font-[500] text-[#292764cb] dark:text-foreground/90">
                <p>Total Payable</p>
                <p>
                  BDT{" "}
                  {formatNumber(Number(data?.pricing?.final_payable_amount))}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;
