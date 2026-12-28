# Farhan New Admin ? Agent Handoff

This is a working summary of the previous Codex conversation for Cline or another coding agent. Read `AGENTS.md`, this file, and the relevant current source before changing code. Source code and the user's latest instructions take precedence over this summary. This is not a complete audit of the application.

## Projects and goal

- Target: `C:\Users\Public\Projects\Farhan Tours & Travels\farhan-new-admin`
- Reference old admin: `C:\Users\Public\Projects\Farhan Tours & Travels\Farhan_OTA_Admin`
- Migrate old Farhan business functionality into the newer Kiranism-based Next.js admin, retaining the new architecture, theme support and existing features.
- Latest design direction: old admin's compact table/filter dimensions and typography, with softer theme-dependent colors in the new admin.
- Communicate briefly in Bangla or Roman Bangla. Implement requested work; do not stop after proposing a plan.
- Preserve user edits and existing business behavior. Do not reset/revert unrelated work or recreate repository metadata without a request.

## User requirements that must persist

1. Authentication follows the old Farhan backend/session process. Do not introduce Clerk authentication merely because the starter includes Clerk dependencies.
2. Mutation permissions use `permission.write` (usually `=== 1`). Never introduce `permission.update`. Preserve the feature's existing permission names and read/create rules.
3. Backend pagination uses `skip` and `limit`, NOT `page`. UI URLs/state can still use `page`; feature services translate it to skip.
4. Use backend query filters when the endpoint supports them. Preserve exact API parameter names. Do not silently filter only the currently fetched server page.
5. Filter controls must use styled project components, not native HTML select elements.
6. Reuse common table/filter/pagination components. Feature columns, filter configuration, queries and API mapping remain feature-specific.
7. Avoid nested `PageContainer` components: one rendered page container per screen. Preserve loading, permission denial and retry behavior.
8. Compact spacing and readable text are priorities. All control baselines must align, including custom lookup controls.
9. Use existing themes for light/dark mode. No fixed blue table header; use a soft dynamic primary color.
10. Keep original ticket/PDF behavior. Old reference implementations are `app/api/ticket` and `app/api/agency-ticket`; do not replace these with a different PDF method without a request.
11. Notification polling every 60 seconds was explicitly turned off. Do not reintroduce it.
12. Overview browser console logging was explicitly requested. Development-only logs are intentional and have documented lint exceptions.
13. Required field stars/errors should use destructive color; invalid inputs should have red borders.
14. Sidebar business groups should be reusable/collapsible. B2B starts collapsed immediately after Dashboard, has an icon and indented children. Preserve B2C and Group Fare Management groups.
15. Work module by module when migrating new functionality. The user previously requested reviewing a module before the next migration. Tests were subsequently explicitly authorized.

## Architecture and project conventions

- Next.js App Router, React, TypeScript, Tailwind, Base UI/shadcn, TanStack React Query.
- Use the existing feature-based architecture under `src/features`.
- Check `AGENTS.md` for conventions, including Icons registry, forms and PageContainer header props. Some starter documentation describes Clerk; the user's old-auth requirement overrides that starter description.
- Use `@/components/icons` for new icon usage.
- Prefer existing `useAppForm` forms for new form work; do not rewrite legacy migrated forms as an unrelated change.
- Feature API layers generally separate queries, services, route proxies and backend data access. Inspect the module's actual files rather than assuming every feature is identical.
- Read environment configuration locally; never copy passwords, tokens or `.env` contents into handoff notes or logs.

## Shared list system

Start with `src/components/data-table/API-LISTS.md`.

Main files:

- `api-data-list.tsx`: query-aware composition, filters, refresh/reset, loading/error/empty/retry and pagination.
- `api-data-table.tsx`: generic typed column rendering and `DataTableFrame`; expanded rows supported.
- `api-list-filters.tsx`: declarative search/text/select/tabs/date/custom filter renderer.
- `api-table-filters.tsx`: shared controlled filter primitives.
- `api-table-pagination.tsx`: server-pagination controls; supports unknown totals and mutation locks.
- `use-api-list-state.ts`: typed URL filter/page state with Next navigation.
- `list-state-utils.ts`: pure URL/pagination normalization.
- `data-table-styles.ts`: shared cell borders, density and filter sizing.
- `data-table.tsx`: existing advanced TanStack table used by starter/demo screens; shares border/density styling but is not the same component as ApiDataList.

Typical feature code:

```tsx
const state = useApiListState(defaultFilters, { pageSizes: [20, 50, 100] });
const query = useQuery(featureListQuery({
  ...state.filters,
  page: state.page,
  limit: state.pageSize
}));
return <ApiDataList query={query} state={state}
  columns={columns} filterConfig={filters} />;
```

The feature service must translate UI page to backend skip. ApiDataTable itself never slices or filters server results.

- Columns: `accessorKey`, `id`, `header`, `cell`, `hidden`, `align`, `width`, `minWidth`, `wrap`, `className`, `headerClassName`, `sticky`.
- Filters: search (submit/debounce), text, select, tabs, date, custom render callback.
- `hideLabel` preserves accessible control labels while hiding the visual field label.
- `filtersApplyMode="submit"` stages values until Apply filters; `validateFilters` handles cross-field validation.
- `filterFooterActions` supports bulk/report actions; pagination overrides support selection summaries and disabled states.
- Layout options exist: wrap, single-row and compact. Flight booking currently uses wrap with small controls, following the latest old-admin design request. Do not restore its rejected wide scrolling toolbar.
- URL filter changes reset the page; unrelated URL keys are preserved. Reset restores feature defaults.
- Use ApiDataTable directly for embedded/local datasets; leave PDF/print templates and card/infinite feeds in their dedicated renderers.

## Migrated common list consumers verified in current source

- Agency: `agency/components/agency-list.tsx`
- Agency invoice: `agency-invoice/components/invoice-list.tsx`
- Agency overdraft: `agency-overdraft/components/overdraft-page.tsx`
- Overdraft requests: `overdraft-requests/components/requests-page.tsx`
- B2B flight booking: `flight-booking/components/booking-list.tsx`
- Failed B2B booking: `flight-booking/components/failed/failed-list.tsx`
- B2C flight booking: `b2c-flight-booking/components/booking-list.tsx`
- Refund/reissue/void: `refund-reissue-void/components/request-list.tsx`
- Hotel booking: `hotel-booking/components/hotel-list.tsx`
- Search history: `search-history/components/search-history-page.tsx`
- Group fares: `group-fare/components/fare-list.tsx`
- Booking holds: `group-fare/components/hold-list.tsx`
- All group bookings: `group-fare/components/all-bookings-list.tsx`

Column factories and list configuration are separated in these features. Embedded agency users, search ranking and group booking passenger displays also use the shared typed table.

Exception to investigate before extending backend filtering: overdraft requests currently preserve an earlier all-records query plus local agency/status filtering when filters are active. Do not claim every module is fully server-filtered. Verify endpoint support before changing this contract. Agency users are a local embedded dataset.

## Important business flows and API contracts

### Agency

- `agency/api/list-params.ts` maps URL state to backend: q -> trimmed name, pagination -> skip/limit, sorting -> order_by/order_type.
- Normal status and registration-request flags have separate backend keys.
- Restricted roles can search by agency name without general list access; preserve the minimum search-length rule and omission of privileged filters.

### Booking holds

Endpoint: `GET /admin/group-fare/booking-hold`

- `skip`: integer >= 0; `limit`: integer >= 1.
- `status`: active, inactive, expired. Omit it for all.
- Active = enabled and unexpired; inactive = disabled; expired = enabled with elapsed hold time.
- Existing q search is passed through; do not replace it with browser-only filtering.
- Hold create/update actions protect against duplicate submission and closing while pending.
- Fare lookup searches/paginates on the server; do not eagerly load every fare for local search.
- Clock/deadline behavior can refresh active/expired views at expiry; this is separate from disabled notification polling.

### Group fares and all bookings

- Keep inline edits, clone/hold dialogs, active/per-fare report download and bulk enable/disable confirmation.
- Preserve selection scope so changing page/filters cannot accidentally act on stale selections.
- `/dashboard/group-fare-all-bookings` View opens a right-side details Sheet.
- Details retain passengers/documents, invoice/payment data, ticket upload/send and booking issue/cancel actions.
- Existing all-bookings service maps the UI api_name filter to backend vendor.
- Ticket mutations must keep their existing invalidation and pending guards.

### Flight booking / documents / PDF

- Preserve booking actions, staff assignment, manual booking, failed-booking recovery, invoice links and passenger documents.
- Manual booking and PNR import now use explicit types in flight-booking API types. Preserve extra prefill data when constructing recovery payloads.
- Session response parsing accepts unknown input and validates tokens/expiry; do not weaken it to unvalidated any.
- Ticket PDF type cleanup should not be treated as authorization to redesign ticket layouts.

## Latest visual changes and fixes

- Shared table font: 12px. Header height: 28px. Cell padding: px-2 / py-1.
- Subtle vertical cell separators and row borders, soft alternate row background.
- Table heading uses primary/10 and theme foreground; light/dark follow current theme.
- Filter controls: 28px high; default search width 220px; small 12px text and compact buttons.
- Flight booking filter widths/config live in `booking-list-config.tsx`: 220px search, small independent status buttons, airline/provider controls, Today Flight / Flight date / Tomorrow Flight.
- Select triggers explicitly use size=sm and py-0; setting h-7 alone was insufficient due to data-size styles.
- Latest alignment fix: DataTableFilterField uses flex-col + gap-1, NOT space-y margins. Base UI Select adds hidden elements that produced unwanted sibling spacing with space-y.
- Hidden labels use gap-0 and sr-only; visible labels have consistent height/line-height.
- If a custom lookup still appears offset, inspect its rendered trigger and label spacing; do not patch each page with arbitrary top margins.

### Duplicate page container fixes

- `/dashboard/refund-reissue-void/page.tsx` now only provides metadata/Suspense around RequestList. RequestList owns the one PageContainer, title, description, permissions, loading and retry.
- `/dashboard/agency-invoice/page.tsx` now only renders InvoiceList with metadata. InvoiceList owns the one PageContainer and handles permission retry inside it.
- Other route/feature pairs have NOT been exhaustively checked for duplicate containers. Check them before claiming the issue is solved project-wide.

### Current IDE focus

The user was inspecting agency invoice:

- `src/features/agency-invoice/components/invoice-list.tsx`
- `src/features/agency-invoice/components/invoice-list-config.tsx`
- `src/app/dashboard/agency-invoice/page.tsx`

Its filters are balance status tabs and a PaginatedAgencySelect. Current URL keys status/flightAPIID map to API due/agency_id. Do not rename URL/API keys as a cosmetic change.

## Validation and limitations

Last full checks after the broad lint cleanup passed:

```powershell
npm.cmd run typecheck -- --incremental false
npm.cmd run lint:strict
npm.cmd run lint
node --experimental-strip-types --test scripts/test-api-lists.mjs scripts/test-session-core.mjs
```

- 22 tests passed: pagination/URL/agency mapping plus session response validation and return paths.
- Subsequent table/filter styling changes passed TypeScript, strict lint and deprecated API checks at that stage.
- The most recent alignment and duplicate-container edits received focused lint checks; the full suite was not rerun after every cosmetic edit.
- No final browser/end-to-end verification or production build was performed for these latest visual changes. Do not claim they were.
- npm lint scripts now invoke npm instead of requiring Bun. The unsupported npm shamefully-hoist option was removed.
- Node 22 type-stripping tests may emit experimental/module-type warnings; these are distinct from application lint diagnostics.

## Suggested next-agent workflow

1. Read the relevant current route, feature component/config/columns, service/query, and common components.
2. Use the old project only as a reference for functionality/design, retaining the new architecture and theme behavior.
3. Make the requested scoped change. Prefer a shared fix for common spacing or table rendering problems.
4. Verify permissions, backend query mapping, mutation guards and container ownership if those areas are touched.
5. Run appropriate lint/type/test checks and report exactly what was checked.
6. Follow the user's next instruction; there is no new migration task authorized by this handoff file alone.
