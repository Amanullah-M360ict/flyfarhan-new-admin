"use client";

import { useState, type ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { IconPlane } from "@tabler/icons-react";
import { adminPhotoUrl as storageImageUrl } from "@/features/auth/utils/profile-photo";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Icons } from "@/components/icons";
import {
  bookingChannels,
  type BookingChannel,
  type BookingRecord,
  type StatusRequestGroup,
} from "../api/types";
import { channelLabels, count, dateLabel, money } from "../utils/format";
import { useOverviewData } from "./overview-provider";
import { OverviewState } from "./overview-state";

function RowStatus({ status }: { status: string }) {
  const value = status.toLowerCase();
  const variant = /cancel|reject|void|fail/.test(value)
    ? "destructive"
    : /issued|approved|confirm|complete/.test(value)
      ? "secondary"
      : "outline";
  return (
    <Badge variant={variant} className="capitalize">
      {status ? status.replace(/[_-]/g, " ") : "Unknown"}
    </Badge>
  );
}

function ViewLink({ href, label = "View" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="text-primary hover:underline inline-flex items-center gap-1 text-xs font-medium"
    >
      {label}
      <Icons.arrowRight className="size-3" />
    </Link>
  );
}

function DashboardTable({
  headers,
  children,
  empty,
}: {
  headers: string[];
  children: ReactNode;
  empty: boolean;
}) {
  return (
    <div className="max-h-64 overflow-y-auto">
      <Table className="text-xs [&_td]:px-1.5 [&_td]:py-1.5 [&_th]:h-8 [&_th]:px-1.5">
        <TableHeader>
          <TableRow>
            {headers.map((header) => (
              <TableHead key={header} className="text-xs">
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {empty ? (
            <TableRow>
              <TableCell
                colSpan={headers.length}
                className="text-muted-foreground py-4 text-center text-sm"
              >
                No records available.
              </TableCell>
            </TableRow>
          ) : (
            children
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function ActivityCard({
  title,
  description,
  href,
  children,
}: {
  title: string;
  description: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <Card size="sm" className="h-full min-w-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <ViewLink href={href} label="View all" />
        </CardAction>
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  );
}

const bookingPaths: Record<BookingChannel, string> = {
  b2b: "/dashboard/flight-booking",
  b2c: "/dashboard/b2c-flight-booking",
  group: "/dashboard/group-fare-all-bookings",
};

function bookingRoute(record: BookingRecord, channel: BookingChannel) {
  if (channel === "group") {
    return record.status
      ? bookingPaths.group +
          "?" +
          new URLSearchParams({ status: record.status })
      : bookingPaths.group;
  }
  const id = record.booking_id ?? record.id;
  return id == null ? bookingPaths[channel] : bookingPaths[channel] + "/" + id;
}

export function RecentBookingTable() {
  const { dashboard } = useOverviewData();
  const [channel, setChannel] = useState<BookingChannel>("b2b");
  if (!dashboard.data)
    return (
      <OverviewState
        title="Recent bookings"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );
  const rows = dashboard.data.booking_data[channel];
  return (
    <Card size="sm" className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Recent bookings</CardTitle>
        {/* <CardDescription>
          Latest {channelLabels[channel]} flight and group bookings
        </CardDescription> */}
        <CardAction className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            size="sm"
            variant="outline"
            spacing={0}
            value={[channel]}
            onValueChange={(value) => {
              if (bookingChannels.includes(value[0] as BookingChannel))
                setChannel(value[0] as BookingChannel);
            }}
            aria-label="Recent booking channel"
          >
            {bookingChannels.map((key) => (
              <ToggleGroupItem key={key} value={key}>
                {channelLabels[key]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ViewLink href={bookingPaths[channel]} label="View all" />
        </CardAction>
      </CardHeader>
      <CardContent className="min-w-0">
        <DashboardTable
          headers={[
            "Route / PNR",
            channel === "b2c" ? "Customer" : "Agency",
            "Passengers",
            "Status",
            "Amount",
            channel === "group" ? "Travel date" : "Created",
            "Details",
          ]}
          empty={rows.length === 0}
        >
          {rows.map((record, index) => {
            const route =
              record.route ||
              (record.flight_info?.origin && record.flight_info.destination
                ? record.flight_info.origin +
                  " → " +
                  record.flight_info.destination
                : "—");
            const pnr = record.pnr_code || record.flight_info?.pnr;
            const name =
              channel === "b2c"
                ? record.user_info?.name || record.username
                : record.agency_name || record.agency_info?.name;
            const agencyId = record.agency_info?.id ?? record.agency_id;
            const amount =
              channel === "group"
                ? record.applied_b2b_price
                : (record.pricing?.payable_amount ??
                  record.payable_amount ??
                  record.ticket_price);
            const status = record.booking_status || record.status;
            const date =
              channel === "group"
                ? record.flight_info?.travel_date || record.created_at
                : record.created_at || record.booking_created_at;
            return (
              <TableRow
                key={String(record.booking_id ?? record.id) + "-" + index}
              >
                <TableCell>
                  <div className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-2 font-medium">
                      <Avatar className="size-6 shrink-0 rounded-md">
                        <AvatarImage
                          className="rounded-md object-contain"
                          src={
                            storageImageUrl(record.segments[0]?.airline_logo) ||
                            ""
                          }
                          alt=""
                        />
                        <AvatarFallback className="rounded-md">
                          <IconPlane className="size-3" />
                        </AvatarFallback>
                      </Avatar>
                      {route}{" "}
                      {pnr && (
                        <span className="text-muted-foreground text-xs">
                          ({pnr})
                        </span>
                      )}
                    </span>
                  </div>
                </TableCell>
                <TableCell
                  className="max-w-48 truncate"
                  title={name || undefined}
                >
                  {channel !== "b2c" && agencyId != null ? (
                    <Link
                      href={"/dashboard/agency/" + agencyId}
                      prefetch={false}
                      className="hover:underline"
                    >
                      {name || "Agency #" + agencyId}
                    </Link>
                  ) : (
                    name || "—"
                  )}
                </TableCell>
                <TableCell className="tabular-nums">
                  {count(record.total_passenger)}
                </TableCell>
                <TableCell>
                  <RowStatus status={status} />
                </TableCell>
                <TableCell className="font-medium tabular-nums">
                  {money(amount)}
                </TableCell>
                <TableCell className="text-muted-foreground text-xs">
                  {dateLabel(date || "")}
                </TableCell>
                <TableCell>
                  <ViewLink href={bookingRoute(record, channel)} />
                </TableCell>
              </TableRow>
            );
          })}
        </DashboardTable>
      </CardContent>
    </Card>
  );
}

export function DepositRequestsCard() {
  const { dashboard } = useOverviewData();
  if (!dashboard.data)
    return (
      <OverviewState
        title="Recent deposit requests"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );
  const rows = dashboard.data.recent_deposit_requests.slice(0, 5);
  return (
    <ActivityCard
      title="Recent deposit requests"
      description="Latest agency deposits"
      href="/dashboard/deposit-request"
    >
      <DashboardTable
        headers={["Agency / Date", "Amount", "Status", "Details"]}
        empty={rows.length === 0}
      >
        {rows.map((record, index) => (
          <TableRow key={String(record.id) + "-" + index}>
            <TableCell>
              <Link
                href={`/dashboard/agency/${record.agency_id}`}
                className="flex gap-0.5"
              >
                <span className="max-w-36 truncate font-medium">
                  {record.agency_info?.name || "Unknown agency"}
                </span>
                (
                <span className="text-muted-foreground text-xs">
                  {dateLabel(record.created_at || record.transaction_date)}
                  {record.deposit_type ? " · " + record.deposit_type : ""}
                </span>
                )
              </Link>
            </TableCell>
            <TableCell className="font-medium tabular-nums">
              {money(record.amount)}
            </TableCell>
            <TableCell>
              <RowStatus status={record.status} />
            </TableCell>
            <TableCell>
              <ViewLink
                href={
                  record.agency_id !== null
                    ? "/dashboard/deposit-request?agency_id=" + record.agency_id
                    : "/dashboard/deposit-request"
                }
              />
            </TableCell>
          </TableRow>
        ))}
      </DashboardTable>
    </ActivityCard>
  );
}

export function AgencyRequestsCard() {
  const { requests } = useOverviewData();
  if (!requests.data)
    return (
      <OverviewState
        title="New agency requests"
        pending={requests.isPending}
        error={requests.error?.message}
        retry={() => void requests.refetch()}
      />
    );
  // const rows = requests.data.slice(0, 5);
  const rows = requests.data;
  return (
    <ActivityCard
      title="New agency requests"
      description="Latest registration requests"
      href="/dashboard/agency"
    >
      <DashboardTable
        headers={["Agency", "Address", "Reputation", "Details"]}
        empty={rows.length === 0}
      >
        {rows.map((agency, index) => (
          <TableRow key={String(agency.id) + "-" + index}>
            <TableCell>
              <div className="flex flex-col gap-0.5">
                <span className="max-w-40 truncate font-medium">
                  {agency.agency_name || "—"}
                </span>
                <span className="text-muted-foreground text-xs">
                  {dateLabel(agency.created_at)}
                </span>
              </div>
            </TableCell>
            <TableCell className="max-w-32 truncate" title={agency.address}>
              {agency.address || "—"}
            </TableCell>
            <TableCell>
              <RowStatus status={agency.reputation} />
            </TableCell>
            <TableCell>
              <ViewLink
                href={
                  agency.id === null
                    ? "/dashboard/agency"
                    : "/dashboard/agency/" + agency.id
                }
              />
            </TableCell>
          </TableRow>
        ))}
      </DashboardTable>
    </ActivityCard>
  );
}

function StatusRequestsTable({ group }: { group?: StatusRequestGroup | null }) {
  const rows = group?.data ?? [];
  return (
    <DashboardTable
      headers={["Agency / Route", "Request", "Payable", "Date", "Details"]}
      empty={rows.length === 0}
    >
      {rows.map((request, index) => {
        const url =
          "/dashboard/refund-reissue-void?" +
          new URLSearchParams({
            q: request.booking?.pnr ?? "",
            status: request.status,
            page: "1",
          });
        return (
          <TableRow key={String(request.id) + "-" + index}>
            <TableCell>
              <div className="flex min-w-0 flex-col gap-0.5">
                {request.agency_id !== null ? (
                  <Link
                    href={"/dashboard/agency/" + request.agency_id}
                    prefetch={false}
                    className="max-w-36 truncate font-medium hover:underline"
                  >
                    {request.booked_by || "Agency #" + request.agency_id}
                  </Link>
                ) : (
                  <span className="max-w-36 truncate font-medium">
                    {request.booked_by || "—"}
                  </span>
                )}
                <span className="text-muted-foreground text-xs">
                  {request.booking?.route || "—"}
                  {request.booking?.pnr ? " · " + request.booking.pnr : ""}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-col gap-1">
                <RowStatus status={request.request_type} />
                <span className="text-muted-foreground text-xs">
                  {request.status.replace(/[_-]/g, " ")}
                  {request.staff_status
                    ? " · " + request.staff_status.replace(/[_-]/g, " ")
                    : ""}
                </span>
              </div>
            </TableCell>
            <TableCell className="font-medium tabular-nums">
              {money(request.charges?.payable)}
            </TableCell>
            <TableCell className="text-muted-foreground text-xs">
              {dateLabel(request.started_at)}
            </TableCell>
            <TableCell>
              <ViewLink href={url} />
            </TableCell>
          </TableRow>
        );
      })}
    </DashboardTable>
  );
}

export function StatusChangeCard({
  queue,
}: {
  queue: "awaiting_action" | "awaiting_quote";
}) {
  const { dashboard } = useOverviewData();
  const title =
    queue === "awaiting_action"
      ? "Status change — awaiting action"
      : "Status change — awaiting quote";
  if (!dashboard.data)
    return (
      <OverviewState
        title={title}
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );
  const group = dashboard.data.status_change_requests?.b2b?.[queue];
  const description =
    group?.total != null
      ? count(group.total) + " requests in queue"
      : "B2B status change requests";
  return (
    <ActivityCard
      title={title}
      description={description}
      href="/dashboard/refund-reissue-void"
    >
      <StatusRequestsTable group={group} />
    </ActivityCard>
  );
}
