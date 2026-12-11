---
title: Signals in a real app: the ApexFlow auth module
description: How the authentication state of my thesis project moved to Angular Signals, what that removed from the code, and where RxJS still belongs.
date: 2026-01-28
updated: 2026-12-11
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7422344320042594307/
project: apexflow
---
When I designed the architecture for ApexFlow, building it around Angular 19 and Signals was a calculated technical bet. Signals were stable but still new to most codebases, the tutorials I was reading still reached for `BehaviorSubject` for everything, and I was setting out to build an enterprise CRM dashboard with varied data flows and role-based permissions. Looking back, it was the soundest architectural choice in the entire project.

The clearest test was the authentication module, which every route guard, navigation bar and view depends on.

## The problem: shared state without race conditions

An authentication service continually answers three essential questions: is someone logged in? Who are they? What permissions do they have? The header, sidebar, route guards, and most pages require these answers synchronously and immediately.

The traditional Angular approach involves a primary `BehaviorSubject` for the user, derived observables for roles, and manual subscriptions across components managed with `takeUntil` or the `async` pipe. It works, but it scatters state across multiple streams that must remain synchronized over time. Every new consumer introduces the potential for leaked subscriptions or subtle timing mismatches.

## Two signals and synchronous derivation

In ApexFlow, the service centralizes state in just two signals, initialized synchronously from local storage when the application boots:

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

From there, consuming state becomes a direct synchronous read. In templates, `auth.currentUser()?.name` is a plain read: the view shows the new value at the next change detection, with no `async` pipe and no subscription. In route guards, authorization checks become a synchronous read, with no observable to await or unsubscribe from:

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

Logging in and out update the two signals with `.set()` (after the HTTP call and the storage writes). Every view that reads them shows the new values at the next change detection, without manual notification dispatches.

## What disappears from the codebase

- **Manual subscriptions.** No component opens a stream to track authentication: no `ngOnDestroy` cleanup boilerplate, and no subscription left open when navigating across complex screens.
- **Timing and order bugs.** A signal always holds a current value, so a guard never waits for a first emission (as it would with a `Subject` that has not emitted yet).
- **Debugging guesswork.** State is a tangible value at a point in time, not an ephemeral stream: you can place a breakpoint anywhere and inspect it directly without injecting temporary `tap()` operators.

## Where RxJS remains indispensable

Signals do not replace RxJS; they clarify its boundaries. The rule I established in ApexFlow is simple: **Signals govern synchronous present state; RxJS handles asynchronous events over time**.

The login HTTP request remains an `Observable`, as do the table requests, where `switchMap` lets a newer query abort the one still in flight. The two paradigms integrate via `toSignal` and `toObservable`, which power ApexFlow’s server-side tables.

## Where that leaves both tools

Signals hold what the app state is right now; RxJS handles events over time and in-flight requests.
