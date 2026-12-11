---
title: Gestire 10 record è facile, gestirne 10.000 è ingegneria
description: Paginazione, ordinamento e filtri lato server per le tabelle PrimeNG, con una sola classe TablePaginationState e il ponte tra Signals e RxJS.
date: 2026-03-02
updated: 2026-12-11
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7434229982136168448/
project: apexflow
---
Nelle prime settimane del mio percorso in IPS ho affrontato una delle sfide classiche del frontend enterprise: la gestione di tabelle dati su larga scala con paginazione, ordinamento e filtri delegati al server. Con dieci record puoi permetterti di caricare l’intero dataset e ordinarlo in memoria nel browser. Con diecimila record questo approccio fallisce: il server deve occuparsi di affettare e indicizzare i dati, mentre il client deve chiedere solo la fetta di record visibile in quel momento.

Ho applicato questo approccio in ApexFlow. Le schermate di clienti, ordini e prodotti sono tabelle PrimeNG in modalità lazy-loading, e il mio obiettivo era superare l’antipattern in cui ogni interazione utente invoca manualmente un metodo imperativo `loadData()`.

## Lo stato che una tabella lato server deve tenere

Una tabella lato server gestisce una matrice di parametri più articolata di quanto appaia:
- La pagina corrente (`currentPage`) e la dimensione del blocco (`pageSize`).
- Il campo attivo e la direzione dell’ordinamento (`sortField`, `sortOrder`).
- I filtri di colonna e la query di ricerca globale (`filters`, `query`).

Se questi valori vivono sparsi nelle proprietà di un componente, ogni evento (click sull’intestazione, digitazione nel filtro, cambio pagina) rischia di comporre una richiesta parziale, dimenticando uno dei parametri o introducendo race condition.

## Incapsulamento reattivo: TablePaginationState

In ApexFlow ho isolato l’intera logica di paginazione nella classe `TablePaginationState` (qui in versione semplificata). Ogni parametro di navigazione è un `signal`, e un unico valore derivato `computed` genera l’oggetto di configurazione per i parametri HTTP:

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

PrimeNG emette tutte le interazioni dell’utente (paginazione, ordinamento, filtri) attraverso un singolo evento `TableLazyLoadEvent`. La classe normalizza l’evento e aggiorna i rispettivi signal solo quando il valore effettivo è cambiato (i filtri vengono verificati con un confronto in profondità). In questo modo, click ridondanti non innescano alcuna chiamata API superflua.

## Dallo stato al network: il ponte Signals-RxJS

Il componente converte il computed `params` in un flusso observable, delega a RxJS la gestione asincrona del ciclo di vita della richiesta e riconverte il risultato finale in un signal per il template (anche qui semplificato):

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

L’architettura risolve tre problemi critici in poche righe:
1. **Eliminazione delle race condition:** `switchMap` cancella automaticamente qualsiasi richiesta HTTP ancora in volo se l’utente cambia pagina o digita un nuovo filtro. Una risposta ritardata della pagina 2 non potrà mai sovrascrivere i dati della pagina 3.
2. **Ciclo di vita pulito:** `toSignal` si sottoscrive da solo e si disiscrive quando viene distrutto il suo injector: quello del componente, o quello dell’applicazione per un facade fornito in root. Le liste che lo usano non hanno `subscribe()` né `unsubscribe()` manuali.
3. **Disaccoppiamento totale dal backend:** I parametri HTTP rappresentano l’unico contratto tra client e server. Durante lo sviluppo del backend Spring Boot, il frontend ha operato contro un JSON Server con middleware personalizzato: il passaggio all’API definitiva in Java è passato solo dalla configurazione dell’ambiente Angular (`npm run start:springboot`), senza toccare le tabelle.

## Risultato

Ogni tabella lato server di ApexFlow (clienti, ordini, prodotti, utenti) riutilizza la medesima classe `TablePaginationState`, nel componente della pagina o nel suo service facade. Il codice dei componenti resta dichiarativo: indica quali dati mostrare e come mapparli, mentre la sincronizzazione tra interfaccia e server passa dal flusso reattivo.
