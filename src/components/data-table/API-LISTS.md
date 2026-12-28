# API list pages

Define feature columns and filter config, keep backend query mapping in the feature, then render:

```tsx
const state = useApiListState(defaultFilters, { pageSizes: [20, 50, 100] });
const query = useQuery(featureListQuery({ ...state.filters, page: state.page, limit: state.pageSize }));
return <ApiDataList query={query} state={state} columns={columns} filterConfig={filters} />;
```

`ApiDataList` handles loading, empty/error/retry, refresh, filter reset and pagination. Feature services translate UI page to backend skip. Table rendering never filters or slices server results.

Columns support accessorKey, cell, hidden, align, width, minWidth, wrap and sticky. Filters support search (submit or debounce), text, select, tabs, date and custom controls. Use filtersApplyMode="submit" for an Apply filters toolbar and validateFilters for cross-field validation. Use filterFooterActions for bulk actions. Supply pagination overrides for selection summaries or mutation locks.

Use ApiDataTable directly for embedded/local datasets, with optional shared filter primitives and pagination. Starter TanStack tables keep their existing shared component. Print/PDF layouts and card/infinite feeds keep their dedicated renderers.

Run pagination and agency API contract tests with:

`node --experimental-strip-types scripts/test-api-lists.mjs`
