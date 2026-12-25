---
title: Signals in un’app vera: il modulo di autenticazione di ApexFlow
description: Come lo stato di autenticazione del mio progetto di tesi è passato ai Signals di Angular, cosa ha tolto dal codice e dove RxJS resta lo strumento giusto.
date: 2026-01-28
updated: 2026-12-25
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7422344320042594307/
project: apexflow
---
Costruire ApexFlow su Angular 19 e sui Signals era una scommessa. I Signals erano stabili ma ancora nuovi, i tutorial che leggevo usavano `BehaviorSubject` per qualsiasi cosa, e io avevo da costruire una dashboard CRM con permessi basati sui ruoli. Ripensandoci, è stata la scelta tecnica migliore del progetto.

La prova più chiara è stata il modulo di autenticazione, da cui dipendono ogni route guard, barra di navigazione e vista.

## Il problema: uno stato condiviso senza race condition

Un servizio di autenticazione risponde a tre domande: c’è un utente autenticato? Chi è? Cosa può fare? L’header, la sidebar, le route guard e la maggior parte delle pagine hanno bisogno subito delle risposte.

La risposta abituale in Angular era un `BehaviorSubject` per l’utente, observable derivati per i ruoli e sottoscrizioni nei componenti, gestite con `takeUntil` o la pipe `async`. Funziona, ma lo stato si divide in più flussi che devono restare allineati, e ogni nuovo componente può lasciare aperta una sottoscrizione.

## Due signal

In ApexFlow il servizio tiene lo stato in due signal, letti dallo storage locale all’avvio dell’applicazione (codice semplificato):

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

Da lì in poi usare lo stato è una semplice lettura. I template leggono `currentUser()?.name` e la view mostra il nuovo valore al successivo change detection, senza pipe `async` e senza sottoscrizioni. Una route guard lo legge allo stesso modo, senza observable da attendere (codice semplificato):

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

Login e logout aggiornano i due signal con `.set()` (dopo l’aggiornamento dello storage; il login aspetta anche la chiamata HTTP). Ogni view che li legge mostra i nuovi valori al successivo change detection, senza notificare niente a mano.

## Cosa scompare dal codice

- **Le sottoscrizioni manuali.** Nessun componente apre un flusso per monitorare la sessione: niente pulizia in `ngOnDestroy`, nessuna sottoscrizione lasciata aperta quando si cambia pagina.
- **I bug di tempi e di ordine.** Un signal ha sempre un valore corrente, quindi una guard non aspetta mai una prima emissione (come invece accadrebbe con un `Subject` che non ha ancora emesso).
- **I `tap()` provvisori.** Lo stato è un valore, quindi un breakpoint in qualsiasi punto lo mostra.

## Dove serve ancora RxJS

La regola che seguo in ApexFlow: **i Signals tengono lo stato di adesso, RxJS gestisce gli eventi nel tempo**.

La chiamata HTTP di login rimane un `Observable`, così come le richieste delle tabelle, dove `switchMap` annulla quella ancora in corso quando ne parte una nuova. I due si incontrano con `toSignal` e `toObservable`, su cui si basano [le tabelle lato server](/it/blog/server-side-tables).
