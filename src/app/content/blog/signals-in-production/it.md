---
title: Signals in un’app vera: il modulo di autenticazione di ApexFlow
description: Come lo stato di autenticazione del mio progetto di tesi è passato ai Signals di Angular, cosa ha tolto dal codice e dove RxJS resta lo strumento giusto.
date: 2026-01-28
updated: 2026-12-11
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7422344320042594307/
project: apexflow
---
Quando ho impostato l’architettura di ApexFlow, costruirla su Angular 19 e sui Signals era una scommessa tecnica. I Signals erano ormai stabili ma ancora poco diffusi, i tutorial che leggevo usavano ancora `BehaviorSubject` per qualsiasi cosa, e io stavo progettando una dashboard CRM con dati eterogenei e permessi basati sui ruoli. Ripensandoci, è stata la scelta architetturale più solida dell’intero progetto.

Il banco di prova più netto è stato il modulo di autenticazione: lo stato critico da cui dipende ogni route guard, barra di navigazione e vista dell’applicazione.

## Il problema: uno stato condiviso senza race condition

Un servizio di autenticazione risponde costantemente a tre domande fondamentali: c’è un utente autenticato? Chi è? Quali permessi possiede? L’header, la sidebar, le route guard e la maggior parte delle schermate hanno bisogno di queste risposte all’istante.

L’approccio convenzionale in Angular prevede un `BehaviorSubject` principale per l’utente, una serie di observable derivati e sottoscrizioni manuali nei componenti, gestite tramite `takeUntil` o la pipe `async`. Funziona, ma frammenta lo stato in flussi multipli che devono rimanere sincronizzati nel tempo. Ogni nuovo componente consumatore introduce il rischio di un `subscribe()` non ripulito o di disallineamenti di fase.

## Due signal e derivazione sincrona

In ApexFlow il servizio centralizza lo stato in due soli signal, inizializzati in modo sincrono dallo storage locale all’avvio dell’applicazione:

```ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  isLoggedIn = signal<boolean>(this.hasToken());
  currentUser = signal<User | null>(this.getUserFromStorage());

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  isAdmin(): boolean {
    const user = this.currentUser();
    return user?.role === UserRole.Admin;
  }
}
```

Da quel momento, consumare lo stato diventa una lettura diretta. Nel template, `auth.currentUser()?.name` è una lettura diretta: la view mostra il nuovo valore al successivo change detection, senza pipe `async` e senza sottoscrizioni. Nelle guard di routing la verifica diventa una lettura sincrona, senza observable da attendere o da chiudere:

```ts
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) {
    return true;
  }
  router.navigate(['/login']);
  return false;
};
```

Login e logout aggiornano i due signal con `.set()` (dopo la chiamata HTTP e la scrittura nello storage). Ogni view che li legge mostra i nuovi valori al successivo change detection, senza bisogno di notifiche manuali.

## Cosa scompare dal codice

- **Le sottoscrizioni manuali.** Nessun componente apre un flusso per monitorare la sessione: niente boilerplate di teardown in `ngOnDestroy`, nessuna sottoscrizione lasciata aperta quando l’utente naviga tra pagine complesse.
- **I problemi di timing e race condition.** Un signal ha sempre un valore corrente, quindi una guard non aspetta mai una prima emissione (come invece accadrebbe con un `Subject` che non ha ancora emesso).
- **La complessità nel debugging.** Lo stato è un valore puntuale, non un flusso temporale: basta un breakpoint per leggerne il contenuto esatto in qualsiasi momento, senza dover inserire operatori `tap()` per tracciare cosa sta transitando.

## Dove RxJS resta indispensabile

I Signals non sostituiscono RxJS; ne chiariscono i confini. La regola che ho adottato in ApexFlow è semplice: **i Signals governano lo stato sincrono presente, RxJS gestisce gli eventi asincroni nel tempo**.

La chiamata HTTP di login rimane un `Observable`, così come le richieste delle tabelle, dove `switchMap` annulla quella ancora in corso quando ne parte una nuova. I due mondi comunicano in modo pulito tramite le primitive di interop `toSignal` e `toObservable`, fondamentali per la gestione delle tabelle lato server.

## Dove resta ognuno dei due

I Signals tengono lo stato dell’app in questo istante; RxJS gestisce gli eventi nel tempo e le richieste in volo.
