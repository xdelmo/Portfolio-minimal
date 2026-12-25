# signals-in-production

Checked: 2026-12-25 at `677887f`

Frontend: private code, `eecf492`. Read, not run.

| Claim | State | Evidence |
| --- | --- | --- |
| Title, description: the authentication state moved to Signals | verified | private code, `c9fdfec`: `BehaviorSubject` replaced |
| Built on Angular 19 with Signals | verified | private code, `eecf492`: `^19.2.0` |
| Signals were stable but still new | verified | `signal` and `computed` carry no preview tag at https://raw.githubusercontent.com/angular/angular/v19.2.18/packages/core/src/render3/reactivity/signal.ts ; `toSignal`, `toObservable`, `effect` were developer preview; all stable in 20: https://angular.dev/roadmap |
| Signals were a bet; tutorials used `BehaviorSubject`; best technical choice | ask | memories and opinion |
| CRM dashboard with role-based permissions | verified | private code, `eecf492`: admin and owner guards |
| Every route guard, navigation bar and view depends on authentication | verified | private code, `eecf492`: all four guards, sidebar, header; views sit behind a guard |
| Header, sidebar, guards and most pages need the answers right away | verified | same; not every page reads the service itself |
| The usual Angular answer was a `BehaviorSubject` with derived observables; subscriptions can leak | ask | general judgement; the earlier version had one subject (`c9fdfec`) |
| Two signals, read from local storage at start | verified | private code, `eecf492`: auth service |
| Code block: service (trimmed; the post does not say so) | verified | private code, `eecf492`: members match, the rest of the class left out |
| Templates read `currentUser()?.name` (the post writes `auth.currentUser()?.name`) | verified | private code, `eecf492`: header template |
| The view updates at the next change detection, without `async` or subscription | verified | https://angular.dev/guide/signals |
| Code block: guard (simplified; the post does not say so) | verified | private code, `eecf492`: same logic, parameters and names differ |
| Login and logout set both signals after the storage writes; login also waits for HTTP (logout has no HTTP call) | verified | private code, `eecf492`: `login`, `logout` |
| No component subscribes to track authentication; no `ngOnDestroy` cleanup | verified | private code, `eecf492`: the only auth subscription is the login request |
| A signal always has a value, so a guard never waits for a first emission | verified | https://angular.dev/guide/signals ; a `BehaviorSubject` also has one, the post contrasts a plain `Subject` |
| Temporary `tap()` calls disappear; a breakpoint anywhere shows the state | ask | debugging experience |
| Rule: Signals hold what the state is now, RxJS handles events over time | ask | personal rule; the code is consistent with it |
| Login and table requests stay Observables; `switchMap` aborts the older table query | verified | private code, `eecf492`: four lists |
| They meet through `toSignal` and `toObservable`, used by the server-side tables | verified | private code, `eecf492`; link slug `server-side-tables` exists |
