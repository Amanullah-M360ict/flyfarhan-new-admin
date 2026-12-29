"use client";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  dataTableBorderClassName,
  dataTableDensityClassName,
} from "./data-table-styles";
import {
  ApiTablePagination,
  type ApiTablePaginationProps,
} from "./api-table-pagination";
export function DataTableFrame({
  header,
  children,
  className,
  tableClassName,
  caption,
  isFetching = false,
}: {
  header: ReactNode;
  children: ReactNode;
  className?: string;
  tableClassName?: string;
  caption?: string;
  isFetching?: boolean;
}) {
  return (
    <div
      data-slot="api-data-table"
      className={cn("min-w-0 w-full", className)}
      aria-busy={isFetching}
    >
      <Table
        aria-label={caption}
        className={cn(
          "w-full text-xs [&_th]:align-middle [&_td]:align-middle",
          dataTableBorderClassName,
          dataTableDensityClassName,
          tableClassName,
        )}
      >
        <TableHeader className="bg-card">{header}</TableHeader>
        {children}
      </Table>
    </div>
  );
}
export type ApiDataColumn<T> = {
  id?: string;
  accessorKey?: keyof T;
  header: ReactNode;
  cell?: (row: T, index: number) => ReactNode;
  hidden?: boolean;
  align?: "left" | "center" | "right";
  width?: CSSProperties["width"];
  minWidth?: CSSProperties["minWidth"];
  wrap?: boolean;
  className?: string;
  headerClassName?: string;
  sticky?: "left" | "right";
};
function columnClass<T>(column: ApiDataColumn<T>) {
  return cn(
    column.align === "right"
      ? "text-right tabular-nums"
      : column.align === "center"
        ? "text-center"
        : "text-left",
    column.wrap ? "whitespace-normal break-words" : "whitespace-nowrap",
    column.sticky && "sticky z-10 bg-card",
    column.sticky === "left" && "left-0",
    column.sticky === "right" && "right-0",
  );
}
export type ApiDataTableProps<T> = {
  data: readonly T[];
  columns: readonly ApiDataColumn<T>[];
  getRowId?: (row: T) => string | number;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyMessage?: ReactNode;
  caption?: string;
  renderExpandedRow?: (row: T) => ReactNode;
  isExpanded?: (row: T) => boolean;
  className?: string;
  rowClassName?: (row: T) => string | undefined;
  filters?: ReactNode;
  pagination?: Omit<ApiTablePaginationProps, "rowCount">;
};
export function ApiDataTable<T>({
  data,
  columns,
  getRowId,
  isLoading = false,
  isFetching = false,
  error,
  onRetry,
  emptyMessage = "No results found.",
  caption = "Records",
  renderExpandedRow,
  isExpanded,
  className,
  rowClassName,
  filters,
  pagination,
}: ApiDataTableProps<T>) {
  const shown = columns.filter((column) => !column.hidden);
  const visible = shown.length || 1;
  const keyOf = (column: ApiDataColumn<T>, index: number) =>
    column.id ?? String(column.accessorKey ?? index);
  const rowKey = (row: T, index: number) => {
    if (getRowId) return getRowId(row);
    if (row && typeof row === "object") {
      const item = row as {
        id?: string | number;
        booking_id?: string | number;
      };
      return item.id ?? item.booking_id ?? index;
    }
    return index;
  };
  const valueOf = (
    row: T,
    column: ApiDataColumn<T>,
    index: number,
  ): ReactNode => {
    if (column.cell) return column.cell(row, index);
    const value =
      column.accessorKey === undefined ? null : row[column.accessorKey];
    return value === null || value === undefined || value === ""
      ? "-"
      : typeof value === "string" || typeof value === "number"
        ? value
        : String(value);
  };
  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      {filters}
      {error && <DataTableError message={error} onRetry={onRetry} />}
      <div className="relative rounded-lg border bg-card">
        <DataTableFrame
          caption={caption}
          isFetching={isLoading || isFetching}
          tableClassName="[&_th]:px-2 [&_td]:px-2 [&_td]:py-1"
          header={
            <TableRow>
              {shown.map((column, columnIndex) => (
                <TableHead
                  key={keyOf(column, columnIndex)}
                  style={{ width: column.width, minWidth: column.minWidth }}
                  className={cn(
                    columnClass(column),
                    column.sticky && "z-20",
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          }
        >
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={visible}
                  className="h-40"
                  aria-hidden="true"
                />
              </TableRow>
            ) : data.length ? (
              data.map((row, index) => (
                <Fragment key={rowKey(row, index)}>
                  <TableRow className={rowClassName?.(row)}>
                    {shown.map((column, columnIndex) => (
                      <TableCell
                        key={keyOf(column, columnIndex)}
                        style={{
                          width: column.width,
                          minWidth: column.minWidth,
                        }}
                        className={cn(columnClass(column), column.className)}
                      >
                        {valueOf(row, column, index)}
                      </TableCell>
                    ))}
                  </TableRow>
                  {isExpanded?.(row) && renderExpandedRow && (
                    <TableRow>
                      <TableCell colSpan={visible} className="bg-muted/20 p-3">
                        {renderExpandedRow(row)}
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={visible}
                  className="h-24 text-center text-muted-foreground"
                >
                  {error
                    ? "Unable to load records. Please retry."
                    : emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </DataTableFrame>
        {(isLoading || isFetching) && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-30 grid place-items-center rounded-lg bg-background/70"
          >
            <Image
              src="/loading.gif"
              alt=""
              width={80}
              height={80}
              unoptimized
              aria-hidden="true"
              className="size-24 object-contain"
            />
            <span className="sr-only">Loading table data...</span>
          </div>
        )}
      </div>
      {pagination && (
        <ApiTablePagination {...pagination} rowCount={data.length} />
      )}
    </div>
  );
}
export function DataTableError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
    >
      <span className="min-w-0 flex-1">{message}</span>
      {onRetry && (
        <Button type="button" size="sm" variant="outline" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
