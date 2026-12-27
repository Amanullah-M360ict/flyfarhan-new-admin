"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconWallet,
  IconTicket,
  IconClock,
  IconArrowsExchange,
  IconReceipt,
  IconChartBar,
} from "@tabler/icons-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Icons } from "@/components/icons";
import { IconChip, GoalRing } from "./widgets";
import { useOverviewData } from "./overview-provider";
import { OverviewState } from "./overview-state";
import {
  bookingChannels,
  type BookingChannel,
  type BookingCount,
} from "../api/types";
import {
  channelLabels,
  count,
  dhakaDate,
  money,
  MONTHLY_SALES_TARGET,
  sumKnown,
  totalBookings,
} from "../utils/format";

export function B2BSalesTile() {
  const { dashboard } = useOverviewData();
  const [period, setPeriod] = useState("today");
  if (!dashboard.data)
    return (
      <OverviewState
        title="B2B sales"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );

  const today = dhakaDate();
  const periods = [
    {
      key: "today",
      label: "Today",
      hint: "Today",
      value: dashboard.data.today_b2b_sales,
      startDate: today,
    },
    {
      key: "month",
      label: "Monthly",
      hint: "Current month",
      value: dashboard.data.current_month_b2b_sales,
      startDate: today.slice(0, 7) + "-01",
    },
    {
      key: "lifetime",
      label: "Lifetime",
      hint: "All time",
      value: dashboard.data.lifetime_b2b_sales,
      startDate: "2024-01-01",
    },
  ];
  const selected = periods.find((item) => item.key === period) ?? periods[0];
  const href =
    "/dashboard/report/b2b/sales?" +
    new URLSearchParams({
      start_date: selected.startDate,
      end_date: today,
      page: "1",
    });

  return (
    <Card
      size="sm"
      className="h-full p-0 m-0 min-w-0 justify-center"
      aria-label="B2B sales"
    >
      <CardContent className="flex flex-col gap-2 m-0">
        <div className="flex items-center justify-between gap-2">
          <ToggleGroup
            size="sm"
            variant="outline"
            spacing={0}
            value={[period]}
            onValueChange={(value) => {
              if (value[0]) setPeriod(value[0]);
            }}
            aria-label="B2B sales period"
          >
            {periods.map((item) => (
              <ToggleGroupItem key={item.key} value={item.key}>
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Link
            href={href}
            prefetch={false}
            className="text-muted-foreground hover:text-foreground shrink-0"
            aria-label={"View " + selected.label + " B2B sales"}
          >
            <Icons.arrowRight className="size-4" />
          </Link>
        </div>
        <div aria-live="polite">
          <p className="text-xl font-semibold tracking-tight break-words tabular-nums sm:text-2xl">
            {money(selected.value)}
          </p>
          <p className="text-muted-foreground text-xs">{selected.hint}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function AgencyBalanceMetric() {
  const { balances } = useOverviewData();
  if (!balances.data)
    return (
      <OverviewState
        title="Agency balance"
        pending={balances.isPending}
        error={balances.error?.message}
        retry={() => void balances.refetch()}
      />
    );

  return (
    <Card size="sm" className="h-full min-w-0 justify-start">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <IconChip icon={IconWallet} className="size-7" />
          Agency balance
        </CardDescription>
        <CardAction>
          <Link
            href="/dashboard/agency"
            prefetch={false}
            className="text-muted-foreground hover:text-foreground"
            aria-label="View Agency balance"
          >
            <Icons.arrowRight className="size-4" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-xl font-semibold tracking-tight break-words tabular-nums sm:text-2xl">
          {money(balances.data.total_accumulated_balance)}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">
          Accumulated balance
        </p>
      </CardContent>
    </Card>
  );
}

export function MonthlyGoalTile() {
  const { dashboard } = useOverviewData();
  if (!dashboard.data)
    return (
      <OverviewState
        title="Monthly sales milestone"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );
  const sales = dashboard.data.current_month_b2b_sales;
  const percentage =
    sales === null
      ? null
      : Math.max(0, Math.round((sales / MONTHLY_SALES_TARGET) * 100));
  return (
    <Card size="sm" className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Monthly sales milestone</CardTitle>
        <CardDescription>2 crore B2B sales</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        {percentage !== null && (
          <GoalRing
            value={Math.min(100, percentage)}
            className="max-w-20 shrink-0"
          />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-medium break-words tabular-nums">{money(sales)}</p>
          <p className="text-muted-foreground text-xs">
            Target {money(MONTHLY_SALES_TARGET)}
          </p>
          {percentage !== null && percentage >= 100 && (
            <Badge variant="secondary">Target achieved · {percentage}%</Badge>
          )}
          {percentage !== null && percentage < 100 && (
            <p className="text-muted-foreground text-xs">
              {money(Math.max(0, MONTHLY_SALES_TARGET - (sales ?? 0)))}{" "}
              remaining
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

const statuses: {
  key: keyof BookingCount;
  label: string;
  reputation?: string;
}[] = [
  { key: "all", label: "Total" },
  { key: "issued", label: "Issued", reputation: "issued" },
  { key: "pending", label: "Pending", reputation: "pending" },
  { key: "cancelled", label: "Cancelled", reputation: "booking-cancelled" },
  { key: "processing", label: "Processing" },
  { key: "hold", label: "Hold" },
  { key: "paid_but_not_issued", label: "Paid, not issued" },
  { key: "reissued", label: "Reissued" },
  { key: "refunded", label: "Refunded" },
  { key: "ticket_in_process", label: "Ticket in process" },
  { key: "voided", label: "Voided" },
];

export function BookingSummaryTile() {
  const { dashboard } = useOverviewData();
  const [channel, setChannel] = useState<BookingChannel>("b2b");
  if (!dashboard.data)
    return (
      <OverviewState
        title="Booking performance"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );
  const current = dashboard.data.booking_count[channel];
  const base =
    channel === "b2b"
      ? "/dashboard/flight-booking"
      : channel === "b2c"
        ? "/dashboard/b2c-flight-booking"
        : "/dashboard/group-fare-list";
  const visible = statuses.filter(
    (status, index) => index < 4 || current?.[status.key] != null,
  );
  return (
    <Card size="sm" className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Booking performance</CardTitle>
        <CardDescription>Status breakdown by channel</CardDescription>
        <CardAction>
          <ToggleGroup
            size="sm"
            variant="outline"
            spacing={0}
            value={[channel]}
            onValueChange={(value) => {
              if (bookingChannels.includes(value[0] as BookingChannel))
                setChannel(value[0] as BookingChannel);
            }}
            aria-label="Booking performance channel"
          >
            {bookingChannels.map((key) => (
              <ToggleGroupItem key={key} value={key}>
                {channelLabels[key]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {visible.map((status) => {
          const href =
            channel !== "group" && status.reputation
              ? base + "?reputation=" + status.reputation
              : base;
          return (
            <Link
              key={status.key}
              href={href}
              prefetch={false}
              className="hover:bg-muted/50 rounded-lg border p-2 transition-colors"
            >
              <p className="text-muted-foreground text-xs">{status.label}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {count(current?.[status.key])}
              </p>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function BookingOperationsTile() {
  const { dashboard } = useOverviewData();
  if (!dashboard.data)
    return (
      <OverviewState
        title="Booking operations"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );
  const data = dashboard.data;
  const stats = [
    {
      label: "Total bookings",
      value: count(totalBookings(data)),
      icon: IconChartBar,
    },
    {
      label: "Total tickets",
      value: count(
        sumKnown(
          data.booking_count.b2b?.issued,
          data.booking_count.b2c?.issued,
        ),
      ),
      icon: IconTicket,
    },
    {
      label: "Reissue requests",
      value: count(data.reissue_count),
      icon: IconArrowsExchange,
    },
    {
      label: "Total reissued",
      value: count(
        sumKnown(
          data.booking_count.b2b?.reissued,
          data.booking_count.b2c?.reissued,
        ),
      ),
      icon: IconTicket,
    },
    {
      label: "Partial payment bookings",
      value: count(data.partial_payment_count),
      icon: IconClock,
    },
    {
      label: "Partial payment due",
      value: money(data.total_partial_due),
      icon: IconReceipt,
    },
  ];

  return (
    <Card size="sm" className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Booking operations</CardTitle>
        <CardDescription>Ticketing and payment overview</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex min-w-0 items-start gap-2 rounded-lg border p-2"
          >
            <IconChip icon={stat.icon} />
            <div className="min-w-0 flex-1">
              <p className="text-muted-foreground text-xs">{stat.label}</p>
              <p className="font-semibold break-words tabular-nums">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function AgencyBalanceTile() {
  const { balances } = useOverviewData();
  const [expanded, setExpanded] = useState(false);
  if (!balances.data)
    return (
      <OverviewState
        title="Agency balances"
        pending={balances.isPending}
        error={balances.error?.message}
        retry={() => void balances.refetch()}
      />
    );
  const rows = balances.data.agency_wise_balance.toSorted(
    (first, second) =>
      (second.balance ?? -Infinity) - (first.balance ?? -Infinity),
  );
  const visible = expanded ? rows : rows.slice(0, 5);

  return (
    <Card size="sm" className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Agency balances</CardTitle>
        <CardDescription>
          {count(rows.length)} agency balances ·{" "}
          {money(balances.data.total_accumulated_balance)} total
        </CardDescription>
        <CardAction>
          <Link
            href="/dashboard/agency"
            prefetch={false}
            className="text-muted-foreground hover:text-foreground text-xs"
          >
            View agencies
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-2">
        {visible.length === 0 ? (
          <p className="text-muted-foreground py-3 text-center text-sm">
            No agency balances available.
          </p>
        ) : (
          <div className="max-h-52 space-y-1 overflow-y-auto">
            {visible.map((row, index) => (
              <div
                key={String(row.agency_id) + "-" + index}
                className="flex items-center justify-between gap-2 border-b pb-1 text-sm last:border-0"
              >
                <span>
                  {row.agency_id !== null ? (
                    <Link
                      href={"/dashboard/agency/" + row.agency_id}
                      prefetch={false}
                      className="hover:underline"
                    >
                      Agency #{row.agency_id}
                    </Link>
                  ) : (
                    "Agency"
                  )}
                </span>
                <span className="font-medium tabular-nums">
                  {money(row.balance)}
                </span>
              </div>
            ))}
          </div>
        )}
        {rows.length > 5 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Show fewer" : "Show all balances"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
