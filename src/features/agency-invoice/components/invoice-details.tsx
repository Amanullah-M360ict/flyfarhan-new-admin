"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { IconArrowLeft, IconDownload, IconRefresh } from "@tabler/icons-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/ui/loading-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdmin } from "@/features/auth/hooks/use-admin";
import { hostedImage } from "@/features/flight-booking/utils";
import { getInvoice, invoiceKey } from "../api/service";
import { invoiceDate, invoiceMoney } from "../utils";
import { DueTimeUpdate, InvoicePayment } from "./invoice-actions";

export function InvoiceDetails({ id }: { id: number }) {
  const { profile, profileQuery } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === "B2B - Agency Invoice",
  );
  const query = useQuery({
    queryKey: [...invoiceKey, "detail", id],
    queryFn: ({ signal }) => getInvoice(id, signal),
    enabled: permission?.read === 1,
  });
  const [downloading, setDownloading] = useState(false);
  if (profileQuery.isPending)
    return <p className="text-muted-foreground">Loading permissions…</p>;
  if (profileQuery.isError)
    return (
      <Button onClick={() => void profileQuery.refetch()}>
        Retry loading permissions
      </Button>
    );
  if (permission?.read !== 1)
    return (
      <p className="text-destructive">
        You do not have permission to view agency invoices.
      </p>
    );
  if (query.isPending)
    return <p className="text-muted-foreground">Loading invoice…</p>;
  if (query.isError || !query.data?.data)
    return (
      <div className="space-y-3">
        <p className="text-destructive">
          {query.error?.message || "Invoice unavailable"}
        </p>
        <Button onClick={() => void query.refetch()}>Retry</Button>{" "}
        <Link
          href="/dashboard/agency-invoice"
          className="text-primary hover:underline"
        >
          Back to invoices
        </Link>
      </div>
    );

  const data = query.data.data;
  const agency = data.agency_info;
  const hasDue = Number(data.due) > 0;
  const active = data.is_active !== false;
  const status = !active
    ? "Inactive"
    : hasDue
      ? "Balance due"
      : Number(data.amount_paid) > Number(data.amount_refunded)
        ? "Paid"
        : "Clear";
  const totals = [
    ["Invoice total", data.total_amount],
    ["Paid", data.amount_paid],
    ["Refunded", data.amount_refunded],
    ["Balance due", data.due],
  ] as const;
  async function download() {
    if (downloading) return;
    setDownloading(true);
    try {
      const { createInvoicePdf } = await import("./invoice-pdf");
      const blob = await createInvoicePdf(data);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download =
        "Invoice-" + data.invoice_number.replace(/[<>:"/\\|?*]/g, "_") + ".pdf";
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Invoice downloaded successfully");
    } catch {
      toast.error("Failed to download invoice. Please retry.");
    } finally {
      setDownloading(false);
    }
  }
  return (
    <div className="mx-auto min-w-0 w-full max-w-5xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link
            href="/dashboard/agency-invoice"
            className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs"
          >
            <IconArrowLeft className="size-3.5" /> Back to invoices
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight">
              Invoice {data.invoice_number}
            </h1>
            <Badge
              variant={
                !active ? "outline" : hasDue ? "destructive" : "secondary"
              }
            >
              {status}
            </Badge>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <IconRefresh /> Refresh
          </Button>
          {permission.write === 1 && (
            <DueTimeUpdate id={id} currentDate={data.due_clear_last_date} />
          )}
          <LoadingButton
            size="sm"
            variant="outline"
            loading={downloading}
            onClick={download}
          >
            <IconDownload /> Download PDF
          </LoadingButton>
          {active &&
            hasDue &&
            (permission.write === 1 || permission.write === 1) && (
              <InvoicePayment id={id} due={data.due} />
            )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {totals.map(([label, value]) => (
          <Card key={label} size="sm" className="gap-1">
            <CardContent>
              <p className="text-muted-foreground text-xs">{label}</p>
              <p
                className={
                  "mt-1 text-lg font-semibold tabular-nums break-words " +
                  (label === "Balance due" && hasDue ? "text-destructive" : "")
                }
              >
                {invoiceMoney(value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Agency information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-12 rounded-md">
                <AvatarImage
                  src={
                    agency?.agency_logo
                      ? hostedImage(agency.agency_logo)
                      : undefined
                  }
                  alt=""
                  className="object-contain"
                />
                <AvatarFallback className="rounded-md">
                  {(agency?.agency_name || "A").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <Link
                  href={"/dashboard/agency/" + data.agency_id}
                  prefetch={false}
                  className="font-semibold text-primary hover:underline break-words"
                >
                  {agency?.agency_name || "Agency #" + data.agency_id}
                </Link>
                <p className="text-muted-foreground text-xs">
                  Agency ID #{data.agency_id}
                </p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="min-w-0">
                <dt className="text-muted-foreground text-xs">Email</dt>
                <dd className="break-all">
                  {agency?.email || agency?.agency_email || "—"}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-muted-foreground text-xs">Phone</dt>
                <dd className="break-all">
                  {agency?.phone || agency?.agency_phone || "—"}
                </dd>
              </div>
              <div className="col-span-2 min-w-0">
                <dt className="text-muted-foreground text-xs">Address</dt>
                <dd className="break-words">
                  {agency?.address || agency?.agency_address || "—"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Invoice information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground text-xs">
                  Invoice number
                </dt>
                <dd className="font-medium">{data.invoice_number}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">Created at</dt>
                <dd>{invoiceDate(data.created_at, true)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">Reference</dt>
                <dd>
                  {data.ref_type === "FLIGHT_BOOKING" ? (
                    <Link
                      className="text-primary hover:underline"
                      href={"/dashboard/flight-booking/" + data.ref_id}
                      prefetch={false}
                    >
                      Flight booking #{data.ref_id}
                    </Link>
                  ) : (
                    (data.ref_type?.replaceAll("_", " ") || "Reference") +
                    " #" +
                    data.ref_id
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">
                  Due clear last time
                </dt>
                <dd
                  className={
                    hasDue ? "font-medium text-destructive" : undefined
                  }
                >
                  {invoiceDate(data.due_clear_last_date, true)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Invoice description</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="whitespace-normal">
                    {data.description || "—"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-semibold">
                    {invoiceMoney(data.total_amount)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Payment history</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table className="text-sm">
              <TableHeader className="bg-muted/40">
                <TableRow>
                  {["Date", "Type", "Details / Reference", "Amount"].map(
                    (label) => (
                      <TableHead
                        className={
                          label === "Amount" ? "text-right" : undefined
                        }
                        key={label}
                      >
                        {label}
                      </TableHead>
                    ),
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.payments?.length ? (
                  data.payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{invoiceDate(payment.date, true)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            payment.type?.toLowerCase() === "debit"
                              ? "default"
                              : "secondary"
                          }
                          className="capitalize"
                        >
                          {payment.type || "—"}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <p>{payment.details || "—"}</p>
                        {payment.ref && (
                          <p className="text-xs text-muted-foreground">
                            Ref: {payment.ref}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium">
                        {invoiceMoney(payment.amount)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-6 text-center text-muted-foreground"
                    >
                      No payments recorded.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
