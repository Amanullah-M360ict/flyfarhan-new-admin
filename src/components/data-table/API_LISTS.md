# Common API tables

Use `ApiDataTable` for feature lists. Define columns and pass API rows; the component renders headers and cells with consistent sizing and alignment.

```tsx
import { ApiDataTable, type ApiDataColumn } from '@/components/data-table/api-data-table';
import { Button } from '@/components/ui/button';

type Booking = { id: number; pnr: string; amount: number };

const columns: ApiDataColumn<Booking>[] = [
  { accessorKey: 'id', header: 'ID', width: 80 },
  { accessorKey: 'pnr', header: 'PNR', minWidth: 140 },
  { accessorKey: 'amount', header: 'Amount', align: 'right' },
  { id: 'actions', header: 'Action', cell: row => <Button size='sm' variant='outline' onClick={() => openDetails(row.id)}>View</Button> }
];

<ApiDataTable data={rows} columns={columns} />
```

`cell(row, index)` handles custom links, badges and action buttons. `accessorKey` reads a top-level property without a custom renderer. Set `wrap`, `align`, `width`, `minWidth`, `hidden`, or `sticky: 'right'` on a column as needed. Rows use `id` or `booking_id` by default; pass `getRowId` for another primary key.

For API queries, pass `isLoading`, `isFetching`, `error`, and `onRetry`. Optional `pagination` accepts `page`, `pageSize`, `total`, `onPageChange`, and `onPageSizeChange`; changing page size should reset the page to 1 in the feature. Omit `total` when the backend does not provide it. The table does not filter, sort, or paginate API rows locally. Services retain their existing backend query mapping, including `skip = (page - 1) * limit`.

Use `isExpanded` and `renderExpandedRow` for passenger/subrecord rows. Keep selection state and mutation permissions in the feature, including the `permission.write` check.

Common filters come from `api-table-filters.tsx`: `DataTableFilters`, `DataTableFilterField`, `DataTableSearchFilter`, `DataTableSelectFilter`, and `DataTableDateFilter`. They are controlled components: the feature decides whether to apply immediately, on submit, or after debouncing. Styled selects support an empty/all value. Pagination can also be rendered separately using `ApiTablePagination` for pages with a custom surrounding layout.


## Compact feature pages

Use `useApiListState(defaults)` to own URL filters, page and page size. Put feature-specific columns and filter definitions in their own modules, then render:

```tsx
const state = useApiListState(filterDefaults);
const query = useQuery(listQuery({ ...state.filters, page: state.page, limit: state.pageSize }));

<ApiDataList query={query} state={state} columns={columns} filterConfig={filters} />
```

`ApiDataList` owns query loading/error/empty handling, filter toolbar, refresh/reset and API pagination. Filter config supports `search`, `select`, `tabs`, `date` and custom controls. Keep API names, permissions, modal state and action handlers in the feature. The shared state uses UI `page`/`limit`; services convert to backend `skip`/`limit`.

Agency, booking holds and all-group-bookings use this compact pattern. Lower-level `ApiDataTable` remains available for specialized page layouts.
