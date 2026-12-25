---
title: Ten records is easy, ten thousand is engineering
description: Server-side pagination, sorting and filters for PrimeNG tables, with one TablePaginationState class and the bridge between Signals and RxJS.
date: 2026-03-02
updated: 2026-12-25
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7434229982136168448/
project: apexflow
---
In my first weeks at IPS I worked on large data tables, with pagination, sorting and filters handled by the server. With ten records you can fetch everything and sort it in the browser. With ten thousand that breaks down: the server has to slice and index the data, and the frontend has to ask only for the slice on screen.

I took the lesson into ApexFlow. The customer, order and product lists are PrimeNG tables in lazy-loading mode, and I did not want every interaction to call a `loadData()` method by hand.

## What a server-side table has to track

A server-side table holds more state than it seems:
- Active page index (`currentPage`) and batch size (`pageSize`).
- Sort field and direction (`sortField`, `sortOrder`).
- Column filters (`filters`).

When these values are scattered across a component’s properties, any click on a header, a filter or a page can build a partial request that forgets one of them.

## One class for the state: TablePaginationState

In ApexFlow all of it lives in one class, `TablePaginationState` (simplified here). Each value is a `signal`, and a single `computed` builds the HTTP parameters from them:

```ts
export class TablePaginationState {
  currentPage = signal(1);
  pageSize = signal(10);
  sortField = signal<string | undefined>(undefined);
  sortOrder = signal<'asc' | 'desc' | undefined>(undefined);
  filters = signal<Record<string, string | boolean>>({});
  totalRecords = signal(0);

  params = computed((): HttpParamsConfig => ({
    _page: this.currentPage(),
    _limit: this.pageSize(),
    ...(this.sortField() ? { _sort: this.sortField(), _order: this.sortOrder() ?? 'asc' } : {}),
    ...this.filters(),
  }));
}
```

PrimeNG reports paging, sorting and filters through one `TableLazyLoadEvent`. The class normalizes the event and updates a signal only when its value changed (filters get a deep equality check), so a redundant click sends no request.

## From state to network: the Signals-RxJS bridge

The component turns `params` into an observable, lets RxJS handle the request, and turns the response back into a signal for the template (simplified here too):

```ts
export class CustomerListComponent {
  pagination = new TablePaginationState();
  isLoading = signal(false);

  customers = toSignal(
    toObservable(this.pagination.params).pipe(
      tap(() => this.isLoading.set(true)),
      switchMap((params) => this.customerService.getCustomers(params)),
      tap((response) => {
        this.pagination.setTotal(response.total);
        this.isLoading.set(false);
      }),
      map((response) => response.data),
    ),
    { initialValue: [] },
  );
}
```

This solves three problems:
1. **Late responses:** `switchMap` cancels the request in flight when the user changes page or filter. A delayed response from page 2 can never overwrite page 3.
2. **Subscriptions:** `toSignal` subscribes on its own and unsubscribes when its injector is destroyed: the component’s, or the application’s for a facade provided in root. The lists that use it need no manual `subscribe()` or `unsubscribe()`.
3. **The backend can change:** HTTP is the only contract between client and server: query parameters go out, a JSON array and `X-Total-Count` come back. At first the frontend worked against a mock JSON Server with custom middleware; switching to the Spring Boot API only meant changing the Angular environment configuration (`npm run start:springboot`), leaving the tables untouched.

## The result

Every server-side table in ApexFlow (customers, orders, products, users) uses the same `TablePaginationState`, in the page component or in its facade service. The component says what to show and how to map it; the request follows from the state.
