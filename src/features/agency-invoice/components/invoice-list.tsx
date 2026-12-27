"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import Link from "next/link";
import {
  IconChevronLeft,
  IconChevronRight,
  IconRefresh,
} from "@tabler/icons-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAdmin } from "@/features/auth/hooks/use-admin";
import { PaginatedAgencySelect } from "@/features/flight-booking/components/lookups";
import { hostedImage } from "@/features/flight-booking/utils";
import { getInvoices, invoiceKey } from "../api/service";
import { invoiceDate, invoiceMoney } from "../utils";
import { DueTimeUpdate } from "./invoice-actions";

const parsers = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(20),
  status: parseAsString.withDefault(""),
  flightAPIID: parseAsString.withDefault(""),
};

export function InvoiceList() {
  const { profile, profileQuery } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === "B2B - Agency Invoice",
  );
  const [filters, setFilters] = useQueryStates(parsers);
  const page = Math.max(1, filters.page);
  const limit = Math.min(100, Math.max(1, filters.limit));
  const due =
    filters.status === "true" || filters.status === "false"
      ? filters.status
      : "";
  const queryFilters = { page, limit, due, agency_id: filters.flightAPIID };
  const query = useQuery({
    queryKey: [...invoiceKey, "list", queryFilters],
    queryFn: ({ signal }) => getInvoices(queryFilters, signal),
    enabled: permission?.read === 1,
    placeholderData: keepPreviousData,
  });
  const rows = query.data?.data ?? [];
  const total = query.data?.total ?? rows.length;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const agencies = Array.from(
    new Map(
      rows.map((row) => [
        row.agency_id,
        {
          id: row.agency_id,
          agency_name:
            row.agency_info?.agency_name || "Agency #" + row.agency_id,
        },
      ]),
    ).values(),
  );

  if (profileQuery.isPending)
    return (
      <p className="text-muted-foreground text-sm">Loading permissions…</p>
    );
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

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">Agency Invoice</h1>
          <p className="text-muted-foreground text-xs">
            Manage agency invoices and due payments
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          <IconRefresh /> Refresh
        </Button>
      </div>
      <Card size="sm">
        <CardContent className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            size="sm"
            variant="outline"
            spacing={0}
            aria-label="Invoice balance status"
            value={[due || "all"]}
            onValueChange={(values) => {
              if (values[0])
                void setFilters({
                  status: values[0] === "all" ? "" : values[0],
                  page: 1,
                });
            }}
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="true">Due</ToggleGroupItem>
            <ToggleGroupItem value="false">Clear</ToggleGroupItem>
          </ToggleGroup>
          <div className="w-full sm:w-60">
            <PaginatedAgencySelect
              value={filters.flightAPIID}
              onChange={(value) =>
                void setFilters({ flightAPIID: value, page: 1 })
              }
              initialAgencies={agencies}
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              void setFilters({ status: "", flightAPIID: "", page: 1 })
            }
          >
            Reset
          </Button>
        </CardContent>
      </Card>
      <div className="overflow-hidden rounded-lg border">
        <Table className="text-xs [&_th]:h-9 [&_td]:py-2">
          <TableHeader className="bg-muted/40">
            <TableRow>
              {[
                "Invoice no.",
                "Type / Reference",
                "Agency",
                "Created at",
                "Due clear time",
                "Total amount",
                "Paid",
                "Refunded",
                "Due",
                "Description",
                "Actions",
              ].map((label) => (
                <TableHead key={label}>{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {query.isPending ? (
              <TableRow>
                <TableCell
                  colSpan={11}
                  className="py-10 text-center text-muted-foreground"
                >
                  Loading invoices…
                </TableCell>
              </TableRow>
            ) : query.isError ? (
              <TableRow>
                <TableCell
                  colSpan={11}
                  className="py-8 text-center text-destructive"
                >
                  {query.error.message}{" "}
                  <Button size="sm" onClick={() => void query.refetch()}>
                    Retry
                  </Button>
                </TableCell>
              </TableRow>
            ) : !rows.length ? (
              <TableRow>
                <TableCell
                  colSpan={11}
                  className="py-10 text-center text-muted-foreground"
                >
                  No invoices found.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => {
                const agency = row.agency_info;
                const hasDue = Number(row.due) > 0;
                return (
                  <TableRow key={row.id}>
                    <TableCell>
                      <Link
                        prefetch={false}
                        href={"/dashboard/agency-invoice/" + row.id}
                        className="text-primary font-semibold hover:underline"
                      >
                        {row.invoice_number || "#" + row.id}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <p className="text-muted-foreground capitalize">
                        {row.ref_type?.replaceAll("_", " ").toLowerCase() ||
                          "—"}
                      </p>
                      {row.ref_type === "FLIGHT_BOOKING" ? (
                        <Link
                          prefetch={false}
                          href={"/dashboard/flight-booking/" + row.ref_id}
                          className="text-primary hover:underline"
                        >
                          #{row.ref_id}
                        </Link>
                      ) : (
                        "#" + row.ref_id
                      )}
                    </TableCell>
                    <TableCell>
                      <Link
                        prefetch={false}
                        href={
                          "/dashboard/agency/" + row.agency_id
                        }
                        className="flex items-center gap-2 hover:underline"
                      >
                        <Avatar className="size-8">
                          <AvatarImage
                            src={
                              agency?.agency_logo
                                ? hostedImage(agency.agency_logo)
                                : undefined
                            }
                            alt=""
                            className="object-contain"
                          />
                          <AvatarFallback>
                            {(agency?.agency_name || "A")
                              .slice(0, 2)
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="max-w-48 min-w-0">
                          <p
                            className="truncate font-medium"
                            title={agency?.agency_name}
                          >
                            {agency?.agency_name || "Agency #" + row.agency_id}
                          </p>
                          <p className="text-muted-foreground truncate">
                            {agency?.agency_email || agency?.email}
                          </p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>{invoiceDate(row.created_at, true)}</TableCell>
                    <TableCell>
                      {invoiceDate(row.due_clear_last_date, true)}
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {invoiceMoney(row.total_amount)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {invoiceMoney(row.amount_paid)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {invoiceMoney(row.amount_refunded)}
                    </TableCell>
                    <TableCell>
                      <p
                        className={
                          hasDue
                            ? "font-semibold text-destructive tabular-nums"
                            : "font-medium tabular-nums"
                        }
                      >
                        {invoiceMoney(row.due)}
                      </p>
                    </TableCell>
                    <TableCell
                      className="max-w-60 truncate text-muted-foreground"
                      title={row.description}
                    >
                      {row.description || "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {permission.write === 1 && (
                          <DueTimeUpdate
                            id={row.id}
                            currentDate={row.due_clear_last_date}
                          />
                        )}
                        <Link
                          prefetch={false}
                          href={"/dashboard/agency-invoice/" + row.id}
                          className={buttonVariants({ size: "sm" })}
                        >
                          View
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t p-2 text-xs">
          <span>{query.isFetching ? "Updating…" : total + " invoices"}</span>
          <div className="flex items-center gap-2">
            <select
              aria-label="Rows per page"
              className="h-7 rounded-md border bg-background px-2"
              value={limit}
              onChange={(event) =>
                void setFilters({ limit: Number(event.target.value), page: 1 })
              }
            >
              {Array.from(new Set([10, 20, 50, 100, limit]))
                .toSorted((a, b) => a - b)
                .map((size) => (
                  <option key={size}>{size}</option>
                ))}
            </select>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Previous page"
              disabled={page <= 1 || query.isFetching}
              onClick={() => void setFilters({ page: page - 1 })}
            >
              <IconChevronLeft />
            </Button>
            <span>
              Page {page} of {pageCount}
            </span>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Next page"
              disabled={page >= pageCount || query.isFetching}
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
