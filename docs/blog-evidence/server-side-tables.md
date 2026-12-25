# server-side-tables

Checked: 2026-12-25 at `677887f`

Frontend: private code, `eecf492`. Read, not run.

| Claim | State | Evidence |
| --- | --- | --- |
| Title: ten records is easy, ten thousand is engineering | ask | opinion |
| Description: server-side pagination, sorting and filters for PrimeNG tables, one state class, Signals to RxJS bridge | verified | private code, `eecf492` |
| In my first weeks at IPS I worked on large server-side tables | verified | confirmed by the author, 2026-12-25 |
| With ten records the browser can sort; with ten thousand that breaks down and the server must slice | ask | general judgement; no measurement |
| I took the lesson into ApexFlow and did not want manual `loadData()` calls | ask | motive |
| Customer, order and product lists are PrimeNG tables in lazy mode | verified | private code, `eecf492`: `[lazy]="true"` (users too) |
| A table tracks page, page size, sort field and direction, column filters | verified | private code, `eecf492`: state class |
| It also tracks a global search query | cut | the signal exists but nothing sets it: no global search in the app |
| Scattered state can build a partial request | ask | opinion |
| One class, `TablePaginationState`; values are signals and one `computed` builds the HTTP parameters | verified | private code, `eecf492`; used by five consumers, with a spec file |
| Code block: state class (simplified) | verified | private code, `eecf492`: real class also has refresh, search, embed and status; the block passes `tsc --strict` (6.0.3, stubbed `signal`) |
| PrimeNG reports paging, sorting and filters in one `TableLazyLoadEvent` | verified | https://raw.githubusercontent.com/primefaces/primeng/19.1.4/packages/primeng/src/table/table.interface.ts |
| The class updates a signal only on change (deep check for filters), so a redundant click sends nothing | verified | private code, `eecf492`: `onPageChange`, spec for unchanged values |
| The component turns `params` into an observable and the response back into a signal (simplified) | verified | private code, `eecf492`: customer list; `catchError` lives in the service, not in the block |
| `switchMap` cancels the request in flight, so a late page 2 cannot overwrite page 3 | verified | private code, `eecf492`: all four lists use `switchMap` |
| `toSignal` subscribes at once and unsubscribes when its injector is destroyed (component, or root for a root facade) | verified | https://v19.angular.dev/ecosystem/rxjs-interop |
| Lists that use it need no manual subscribe or unsubscribe | verified | private code, `eecf492`: customers, products, orders; users subscribes with `takeUntilDestroyed` |
| The tables depend only on HTTP: query parameters out, a JSON array and `X-Total-Count` back | verified | private code, `eecf492`: services read the header and the body |
| The frontend first used a mock JSON Server with custom middleware | verified | private code, `eecf492` |
| Switching to Spring Boot only changed the environment configuration; tables untouched | verified | private code, `67add0f`; table fields and filters exist in the backend entities (`9a55329`) |
| Every server-side table (customers, orders, products, users) uses the same class, in the component or a facade | verified | private code, `eecf492`: four lazy tables |
| The component says what to show and how to map it; the request follows from the state | verified | same four |
