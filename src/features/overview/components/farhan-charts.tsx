"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { adminPhotoUrl as storageImageUrl } from "@/features/auth/utils/profile-photo";
import { IconPlane } from "@tabler/icons-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bookingChannels, type BookingChannel } from "../api/types";
import { channelLabels, count, totalBookings } from "../utils/format";
import { useOverviewData } from "./overview-provider";
import { OverviewState } from "./overview-state";

const trendConfig = {
  all: { label: "Total bookings", color: "var(--chart-1)" },
  issued: { label: "Issued", color: "var(--chart-2)" },
  pending: { label: "Pending", color: "var(--chart-3)" },
  processing: { label: "Processing", color: "var(--chart-4)" },
  hold: { label: "Hold", color: "var(--chart-5)" },
  cancelled: { label: "Cancelled", color: "var(--destructive)" },
  paid_but_not_issued: {
    label: "Paid, not issued",
    color: "var(--muted-foreground)",
  },
} satisfies ChartConfig;
const statusKeys = [
  "issued",
  "pending",
  "processing",
  "hold",
  "cancelled",
  "paid_but_not_issued",
] as const;

export function BookingTrendChart() {
  const { dashboard } = useOverviewData();
  const [channel, setChannel] = useState<BookingChannel>("b2b");
  const [mode, setMode] = useState<"total" | "status">("total");

  if (!dashboard.data)
    return (
      <OverviewState
        title="Booking trends"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );

  const rows = dashboard.data.booking_graph[channel];
  const visibleStatuses = statusKeys.filter((key) =>
    rows.some((row) => row[key] !== null),
  );
  const hasTotal = rows.some((row) => row.all !== null);
  const hasChart = mode === "total" ? hasTotal : visibleStatuses.length > 0;
  const selectedTotal = dashboard.data.booking_count[channel]?.all;

  return (
    <Card
      size="sm"
      className="from-chart-1/15 via-chart-1/5 to-card h-full min-w-0 bg-gradient-to-br"
    >
      <CardContent className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardDescription>Monthly booking trends</CardDescription>
            <div className="text-3xl font-semibold tracking-tight tabular-nums">
              {count(selectedTotal)}
            </div>
            <span className="text-muted-foreground text-xs">
              {channelLabels[channel]} total bookings
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              variant="outline"
              size="sm"
              spacing={0}
              value={[channel]}
              onValueChange={(value) => {
                if (bookingChannels.includes(value[0] as BookingChannel))
                  setChannel(value[0] as BookingChannel);
              }}
              aria-label="Booking channel"
            >
              {bookingChannels.map((key) => (
                <ToggleGroupItem value={key} key={key}>
                  {channelLabels[key]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <ToggleGroup
              size="sm"
              variant="outline"
              spacing={0}
              value={[mode]}
              onValueChange={(value) => {
                if (value[0] === "total" || value[0] === "status")
                  setMode(value[0]);
              }}
              aria-label="Booking chart type"
            >
              <ToggleGroupItem value="total">Total</ToggleGroupItem>
              <ToggleGroupItem value="status">Status</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
        {hasChart ? (
          <ChartContainer
            config={trendConfig}
            className="aspect-auto h-44 w-full xl:h-52"
          >
            {mode === "total" ? (
              <AreaChart data={rows} margin={{ left: 4, right: 12, top: 8 }}>
                <defs>
                  <linearGradient
                    id="farhan-booking-gradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--color-all)"
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-all)"
                      stopOpacity={0.03}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={45}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  dataKey="all"
                  type="monotone"
                  fill="url(#farhan-booking-gradient)"
                  stroke="var(--color-all)"
                  strokeWidth={2}
                />
                <Area
                  dataKey="issued"
                  type="monotone"
                  fill="var(--color-issued)"
                  fillOpacity={0.08}
                  stroke="var(--color-issued)"
                  strokeWidth={2}
                />
              </AreaChart>
            ) : (
              <BarChart data={rows} margin={{ left: 4, right: 12, top: 8 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={45}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                {visibleStatuses.map((key) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    fill={"var(--color-" + key + ")"}
                    radius={[3, 3, 0, 0]}
                  />
                ))}
              </BarChart>
            )}
          </ChartContainer>
        ) : (
          <div className="text-muted-foreground flex flex-1 items-center justify-center py-8 text-sm">
            No monthly booking data available.
          </div>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {(mode === "total"
            ? (["all", "issued"] as const)
            : visibleStatuses
          ).map((key) => (
            <span className="flex items-center gap-1.5" key={key}>
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: trendConfig[key].color }}
              />
              {trendConfig[key].label}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

const distributionConfig = {
  b2b: { label: "B2B", color: "var(--chart-1)" },
  b2c: { label: "B2C", color: "var(--chart-2)" },
  group: { label: "Group", color: "var(--chart-3)" },
} satisfies ChartConfig;

export function BookingDistributionChart() {
  const { dashboard } = useOverviewData();
  if (!dashboard.data)
    return (
      <OverviewState
        title="Booking distribution"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );

  const rows = bookingChannels.map((channel) => ({
    channel,
    name: channelLabels[channel],
    value: dashboard.data.booking_count[channel]?.all ?? null,
    fill: distributionConfig[channel].color,
  }));
  const chartData = rows.filter((row) => row.value !== null && row.value > 0);
  const total = totalBookings(dashboard.data);

  return (
    <Card size="sm" className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Booking distribution</CardTitle>
        <CardDescription>B2B, B2C and Group</CardDescription>
      </CardHeader>
      <CardContent className="grid items-center gap-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
        {chartData.length > 0 ? (
          <div className="relative min-w-0">
            <ChartContainer
              config={distributionConfig}
              className="mx-auto aspect-square h-36 w-full"
            >
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent nameKey="channel" hideLabel />}
                />
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="channel"
                  innerRadius="70%"
                  outerRadius="94%"
                  stroke="var(--card)"
                  strokeWidth={2}
                  paddingAngle={2}
                />
              </PieChart>
            </ChartContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-semibold tabular-nums">
                {count(total)}
              </span>
              <span className="text-muted-foreground text-xs">Total</span>
            </div>
          </div>
        ) : (
          <div className="text-muted-foreground flex h-36 items-center justify-center text-sm">
            No booking data
          </div>
        )}
        <div className="space-y-2">
          {rows.map((row) => (
            <div
              key={row.channel}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: row.fill }}
                />
                {row.name}
              </span>
              <span className="text-muted-foreground tabular-nums">
                {count(row.value)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

const airlineConfig = {
  tickets: { label: "Tickets", color: "var(--chart-1)" },
} satisfies ChartConfig;

type AirlinePeriod =
  | "current_month"
  | "current_year"
  | "lifetime"
  | "all_channels";
const periodLabels: Record<AirlinePeriod, string> = {
  current_month: "Current month",
  current_year: "Current year",
  lifetime: "Lifetime",
  all_channels: "Overall airlines",
};

export function AirlineVolumeChart() {
  const { dashboard } = useOverviewData();
  const [period, setPeriod] = useState<AirlinePeriod>("current_month");
  if (!dashboard.data)
    return (
      <OverviewState
        title="Top airlines"
        pending={dashboard.isPending}
        error={dashboard.error?.message}
        retry={() => void dashboard.refetch()}
      />
    );
  const rows =
    period === "all_channels"
      ? dashboard.data.highest_ticketed_airlines
      : (dashboard.data.b2b_highest_ticketed_airlines?.[period] ?? []);
  const ordered = rows.toSorted(
    (a, b) => (b.total_tickets ?? -1) - (a.total_tickets ?? -1),
  );
  const data = ordered.slice(0, 10).map((airline) => ({
    name: airline.airline_code || airline.airline_name,
    tickets: airline.total_tickets,
  }));

  return (
    <Card size="sm" className="h-full min-w-0">
      <CardHeader>
        <CardTitle>Top airlines by ticket volume</CardTitle>
        <CardDescription>
          {period === "all_channels"
            ? "All channels"
            : "B2B airline performance"}
        </CardDescription>
        <CardActionSelect period={period} onChange={setPeriod} />
      </CardHeader>
      <CardContent className="grid min-w-0 items-start gap-2 xl:grid-cols-2">
        {data.length > 0 ? (
          <ChartContainer
            config={airlineConfig}
            className="aspect-auto h-44 min-w-0 w-full"
          >
            <BarChart
              data={data}
              layout="vertical"
              margin={{ left: 0, right: 12, top: 4, bottom: 4 }}
            >
              <CartesianGrid horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={45}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="tickets"
                fill="var(--color-tickets)"
                radius={[0, 5, 5, 0]}
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <p className="text-muted-foreground py-8 text-center text-sm">
            No airline data available.
          </p>
        )}
        <div className="max-h-44 min-w-0 space-y-1 overflow-y-auto">
          {ordered.map((airline, index) => (
            <div
              key={airline.airline_code + "-" + index}
              className="flex items-center justify-between gap-2 border-b pb-1 text-sm last:border-0"
            >
              <span className="flex min-w-0 items-center gap-2 truncate">
                <span className="text-muted-foreground text-xs">
                  {index + 1}.
                </span>
                <Avatar className="size-6 shrink-0 rounded-md">
                  <AvatarImage
                    className="rounded-md object-contain"
                    src={storageImageUrl(airline.airline_logo) || ""}
                    alt=""
                  />
                  <AvatarFallback className="rounded-md">
                    <IconPlane className="size-3" />
                  </AvatarFallback>
                </Avatar>
                {airline.airline_name ||
                  airline.airline_code ||
                  "Unknown airline"}{" "}
                {airline.airline_code && (
                  <span className="text-muted-foreground text-xs">
                    ({airline.airline_code})
                  </span>
                )}
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {count(airline.total_tickets)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function CardActionSelect({
  period,
  onChange,
}: {
  period: AirlinePeriod;
  onChange: (period: AirlinePeriod) => void;
}) {
  return (
    <CardAction>
      <Select
        items={(Object.keys(periodLabels) as AirlinePeriod[]).map((value) => ({
          value,
          label: periodLabels[value],
        }))}
        value={period}
        onValueChange={(value) => {
          if (value && value in periodLabels) onChange(value as AirlinePeriod);
        }}
      >
        <SelectTrigger aria-label="Airline volume period" size="sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(periodLabels) as AirlinePeriod[]).map((value) => (
            <SelectItem key={value} value={value}>
              {periodLabels[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </CardAction>
  );
}
