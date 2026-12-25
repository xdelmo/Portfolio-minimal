---
title: Gestire 10 record è facile, gestirne 10.000 è ingegneria
description: Paginazione, ordinamento e filtri lato server per le tabelle PrimeNG, con una sola classe TablePaginationState e il ponte tra Signals e RxJS.
date: 2026-03-02
updated: 2026-12-25
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7434229982136168448/
project: apexflow
---
Nelle prime settimane in IPS ho lavorato su tabelle con molti dati, con paginazione, ordinamento e filtri gestiti dal server. Con dieci record puoi caricare tutto e ordinarlo nel browser. Con diecimila non regge più: il server deve affettare e indicizzare i dati, e il frontend deve chiedere solo la fetta visibile.

Ho portato la lezione in ApexFlow. Le liste di clienti, ordini e prodotti sono tabelle PrimeNG in modalità lazy-loading, e non volevo che ogni interazione chiamasse a mano un metodo `loadData()`.

## Lo stato che una tabella lato server deve tenere

Una tabella lato server tiene più stato di quanto sembri:
- La pagina corrente (`currentPage`) e la dimensione del blocco (`pageSize`).
- Il campo attivo e la direzione dell’ordinamento (`sortField`, `sortOrder`).
- I filtri di colonna (`filters`).

Se questi valori sono sparsi tra le proprietà di un componente, ogni clic su un’intestazione, un filtro o una pagina può comporre una richiesta parziale che ne dimentica uno.

## Una classe per lo stato: TablePaginationState

In ApexFlow tutto questo sta in una classe, `TablePaginationState` (qui semplificata). Ogni valore è un `signal`, e un solo `computed` ne ricava i parametri HTTP:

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

PrimeNG comunica paginazione, ordinamento e filtri con un solo evento, `TableLazyLoadEvent`. La classe normalizza l’evento e aggiorna un signal solo quando il suo valore è cambiato (i filtri con un confronto in profondità), così un clic ridondante non manda nessuna richiesta.

## Dallo stato al network: il ponte Signals-RxJS

Il componente trasforma `params` in un observable, lascia a RxJS la richiesta e riporta la risposta in un signal per il template (anche qui semplificato):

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

Così si risolvono tre problemi:
1. **Le risposte in ritardo:** `switchMap` annulla la richiesta in volo quando l’utente cambia pagina o filtro. Una risposta ritardata della pagina 2 non potrà mai sovrascrivere i dati della pagina 3.
2. **Le sottoscrizioni:** `toSignal` si sottoscrive da solo e si disiscrive quando viene distrutto il suo injector: quello del componente, o quello dell’applicazione per un facade fornito in root. Le liste che lo usano non hanno `subscribe()` né `unsubscribe()` manuali.
3. **Il backend può cambiare:** HTTP è l’unico contratto tra client e server: partono i parametri, tornano un array JSON e `X-Total-Count`. All’inizio il frontend lavorava contro un JSON Server con middleware personalizzato; passare all’API Spring Boot ha richiesto solo di cambiare la configurazione dell’ambiente Angular (`npm run start:springboot`), senza toccare le tabelle.

## Risultato

Ogni tabella lato server di ApexFlow (clienti, ordini, prodotti, utenti) usa la stessa `TablePaginationState`, nel componente della pagina o nel suo service facade. Il componente dice cosa mostrare e come mapparlo; la richiesta segue dallo stato.
