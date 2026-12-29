"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Icons } from "@/components/icons";
import { adminPhotoUrl } from "@/features/auth/utils/profile-photo";
import type { PartialPayment } from "../api/types";
import { partialDate, partialMoney, partialPaidState } from "../utils";
import { PartialPayments } from "./partial-payments";
function Fields({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 break-words text-xs font-medium">
            {value ?? "-"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function PartialPaymentSheet({
  invoice,
  open,
  onOpenChange,
}: {
  invoice: PartialPayment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const paidState = partialPaidState(invoice?.due),
    agency = invoice?.agency_info;
  const totals = invoice
    ? [
        ["Total amount", invoice.total_amount],
        ["Amount paid", invoice.amount_paid],
        ["Outstanding", invoice.due],
        ["Refunded", invoice.amount_refunded],
      ]
    : [];
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {invoice && (
        <SheetContent
          side="right"
          className="gap-0 duration-300 ease-out data-[side=right]:w-full data-[side=right]:data-starting-style:translate-x-full data-[side=right]:data-ending-style:translate-x-full data-[side=right]:sm:max-w-[760px] motion-reduce:transition-none"
        >
          <SheetHeader className="shrink-0 border-b bg-primary/5 pr-12">
            <SheetTitle className="text-sm font-semibold">
              Payment details ?{" "}
              {invoice.invoice_number || "Invoice #" + invoice.id}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Invoice summary, settlement information and payment history.
            </SheetDescription>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className={
                  paidState === "paid"
                    ? "border-success/20 bg-success/10 text-success-foreground"
                    : paidState === "unpaid"
                      ? "border-destructive/20 bg-destructive/10 text-destructive"
                      : ""
                }
              >
                {paidState === "paid"
                  ? "Paid"
                  : paidState === "unpaid"
                    ? "Unpaid"
                    : "Payment status unknown"}
              </Badge>
              {invoice.booking?.status && (
                <Badge variant="outline" className="capitalize">
                  {invoice.booking.status}
                </Badge>
              )}
              <span className="text-xs text-muted-foreground">
                Invoice #{invoice.id}
              </span>
            </div>
          </SheetHeader>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            <section
              aria-label="Invoice amounts"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {totals.map(([label, value]) => (
                <div
                  key={label}
                  className="min-w-0 rounded-lg border bg-muted/20 px-3 py-2"
                >
                  <p className="text-[11px] text-muted-foreground">{label}</p>
                  <p
                    className={
                      label === "Outstanding" && paidState === "unpaid"
                        ? "mt-1 break-words text-sm font-semibold tabular-nums text-destructive"
                        : "mt-1 break-words text-sm font-semibold tabular-nums"
                    }
                  >
                    {partialMoney(value)}
                  </p>
                </div>
              ))}
            </section>
            <section className="space-y-3 rounded-lg border p-3">
              <h3 className="text-xs font-semibold">Agency</h3>
              <div className="flex items-start gap-3">
                <Avatar className="size-9">
                  <AvatarImage src={adminPhotoUrl(agency?.agency_logo)} />
                  <AvatarFallback>
                    {agency?.agency_name?.slice(0, 2) || "AG"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1 space-y-1 text-xs">
                  <Link
                    href={"/dashboard/agency/" + invoice.agency_id}
                    className="break-words font-medium text-primary hover:underline"
                  >
                    {agency?.agency_name || "Agency #" + invoice.agency_id}
                  </Link>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                    {agency?.agency_phone && (
                      <>
                        <a
                          href={"tel:" + agency.agency_phone}
                          className="hover:text-primary"
                        >
                          {agency.agency_phone}
                        </a>
                        <a
                          aria-label="WhatsApp agency"
                          href={
                            "https://wa.me/" +
                            agency.agency_phone.replace(/\D/g, "")
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-primary"
                        >
                          <Icons.whatsapp className="size-3.5" />
                          WhatsApp
                        </a>
                      </>
                    )}
                    {agency?.agency_email && (
                      <a
                        href={"mailto:" + agency.agency_email}
                        className="break-all hover:text-primary"
                      >
                        {agency.agency_email}
                      </a>
                    )}
                  </div>
                  {agency?.agency_address && (
                    <p className="break-words text-muted-foreground">
                      {agency.agency_address}
                    </p>
                  )}
                </div>
              </div>
            </section>
            <div className="grid gap-3 sm:grid-cols-2">
              <section className="space-y-3 rounded-lg border p-3">
                <h3 className="text-xs font-semibold">Invoice information</h3>
                <Fields
                  items={[
                    ["Invoice no.", invoice.invoice_number || "-"],
                    ["Invoice date", partialDate(invoice.created_at, true)],
                    [
                      "Settlement within",
                      partialDate(invoice.due_clear_last_date, true),
                    ],
                    ["Reference type", invoice.ref_type || "-"],
                  ]}
                />
              </section>
              <section className="space-y-3 rounded-lg border p-3">
                <h3 className="text-xs font-semibold">Booking information</h3>
                <Fields
                  items={[
                    [
                      "Booking ID",
                      invoice.ref_id ? (
                        <Link
                          className="text-primary underline"
                          href={"/dashboard/flight-booking/" + invoice.ref_id}
                        >
                          #{invoice.ref_id}
                        </Link>
                      ) : (
                        "-"
                      ),
                    ],
                    ["Status", invoice.booking?.status || "-"],
                    [
                      "Booked at",
                      partialDate(invoice.booking?.created_at, true),
                    ],
                    [
                      "Issued at",
                      partialDate(invoice.booking?.issued_at, true),
                    ],
                    ["Travel date", partialDate(invoice.booking?.travel_date)],
                  ]}
                />
              </section>
            </div>
            {invoice.description && (
              <section className="space-y-1.5 rounded-lg bg-muted/30 p-3">
                <h3 className="text-xs font-semibold">Description</h3>
                <p className="whitespace-pre-wrap break-words text-xs text-muted-foreground">
                  {invoice.description}
                </p>
              </section>
            )}
            <PartialPayments invoice={invoice} />
          </div>
          <SheetFooter className="mt-0 shrink-0 flex-row flex-wrap items-center justify-between gap-2 border-t bg-muted/20 p-3">
            <div className="flex flex-wrap gap-2">
              <Link
                aria-label="View agency invoice"
                href={"/dashboard/agency-invoice/" + invoice.id}
                className={cn(
                  buttonVariants({ size: "sm", variant: "default" }),
                )}
              >
                View invoice
              </Link>
              {invoice.ref_id && (
                <Link
                  aria-label="View flight booking"
                  href={"/dashboard/flight-booking/" + invoice.ref_id}
                  className={cn(
                    buttonVariants({ size: "sm", variant: "default" }),
                  )}
                >
                  View booking
                </Link>
              )}
            </div>
            <SheetClose
              render={<Button type="button" size="sm" variant="outline" />}
            >
              Close
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      )}
    </Sheet>
  );
}
