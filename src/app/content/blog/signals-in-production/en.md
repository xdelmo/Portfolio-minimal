---
title: Signals in a real app: the ApexFlow auth module
description: How the authentication state of my thesis project moved to Angular Signals, what that removed from the code, and where RxJS still belongs.
date: 2026-01-28
updated: 2026-12-25
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7422344320042594307/
project: apexflow
---
Building ApexFlow on Angular 19 and Signals was a bet. Signals were stable but still new, the tutorials I was reading used `BehaviorSubject` for everything, and I had a CRM dashboard with role-based permissions to build. Looking back, it was the best technical choice in the project.

The clearest test was the authentication module, which every route guard, navigation bar and view depends on.

## The problem: shared state without race conditions

An authentication service answers three questions: is someone logged in? Who are they? What can they do? The header, the sidebar, the route guards and most pages need the answers right away.

The usual Angular answer was a `BehaviorSubject` for the user, derived observables for the roles, and subscriptions in the components managed with `takeUntil` or the `async` pipe. It works, but the state is spread over several streams that must stay in sync, and every new consumer can leak a subscription.

## Two signals

In ApexFlow the service keeps the state in two signals, read from local storage when the application starts (simplified):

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

From there, using the state is a plain read. Templates read `currentUser()?.name`, and the view shows the new value at the next change detection, with no `async` pipe and no subscription. A route guard reads it the same way, with no observable to wait for (simplified):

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

Logging in and out update the two signals with `.set()` (after the storage is updated; login waits for the HTTP call too). Every view that reads them shows the new values at the next change detection, with nothing to notify by hand.

## What disappears from the codebase

- **Manual subscriptions.** No component opens a stream to track authentication: no cleanup in `ngOnDestroy`, and no subscription left open when the page changes.
- **Timing and order bugs.** A signal always holds a current value, so a guard never waits for a first emission (as it would with a `Subject` that has not emitted yet).
- **Temporary `tap()` calls.** The state is a value, so a breakpoint anywhere shows it.

## Where RxJS still belongs

The rule I follow in ApexFlow: **Signals hold what the state is now; RxJS handles events over time**.

The login HTTP request remains an `Observable`, as do the table requests, where `switchMap` lets a newer query abort the one still in flight. The two meet through `toSignal` and `toObservable`, which [the server-side tables](/en/blog/server-side-tables) rely on.
