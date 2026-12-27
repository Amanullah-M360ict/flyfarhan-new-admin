"use client";

import type { ReactNode } from "react";
import { IconRefresh } from "@tabler/icons-react";
import PageContainer from "@/components/layout/page-container";
import { LoadingButton } from "@/components/ui/loading-button";
import { useOverviewData } from "./overview-provider";
import {
  B2BSalesTile,
  AgencyBalanceMetric,
  BookingSummaryTile,
  BookingOperationsTile,
  MonthlyGoalTile,
  AgencyBalanceTile,
} from "./farhan-metrics";
import {
  AgencyRequestsCard,
  DepositRequestsCard,
  StatusChangeCard,
} from "./farhan-activity";

export function FarhanOverview({
  areaStats,
  pieStats,
  barStats,
  sales,
}: {
  areaStats: ReactNode;
  pieStats: ReactNode;
  barStats: ReactNode;
  sales: ReactNode;
}) {
  const { dashboard, requests, balances } = useOverviewData();
  const fetching =
    dashboard.isFetching || requests.isFetching || balances.isFetching;
  async function refresh() {
    if (fetching) return;
    await Promise.allSettled([
      dashboard.refetch(),
      requests.refetch(),
      balances.refetch(),
    ]);
  }

  return (
    <PageContainer>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-muted-foreground text-sm">
              Farhan sales, bookings and daily operations.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {!!dashboard.dataUpdatedAt && (
              <span className="text-muted-foreground text-xs">
                Updated{" "}
                {new Date(dashboard.dataUpdatedAt).toLocaleTimeString("en-BD", {
                  timeZone: "Asia/Dhaka",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
            <LoadingButton
              size="sm"
              variant="outline"
              loading={fetching}
              onClick={() => void refresh()}
            >
              <IconRefresh />
              Refresh
            </LoadingButton>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
          <div className="min-w-0">{areaStats}</div>
          <div className="min-w-0">{sales}</div>
          <div className="min-w-0">
            <DepositRequestsCard />
          </div>
          <div className="min-w-0">
            <AgencyRequestsCard />
          </div>
        </div>

        {/* Keep the starter's responsive Bento layout and parallel-route panels. */}
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4">
          <div className="min-w-0 md:col-span-2">
            <B2BSalesTile />
          </div>
          <AgencyBalanceMetric />
          <MonthlyGoalTile />

          <div className="min-w-0 md:col-span-2">
            <BookingSummaryTile />
          </div>
          <div className="min-w-0 md:col-span-2">{pieStats}</div>

          <div className="min-w-0 md:col-span-2">
            <BookingOperationsTile />
          </div>
          <div className="min-w-0 md:col-span-2">{barStats}</div>

          <div className="min-w-0 md:col-span-2">
            <StatusChangeCard queue="awaiting_action" />
          </div>
          <div className="min-w-0 md:col-span-2">
            <StatusChangeCard queue="awaiting_quote" />
          </div>
          <div className="min-w-0 md:col-span-2 lg:col-span-4">
            <AgencyBalanceTile />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
