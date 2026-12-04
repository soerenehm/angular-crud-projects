# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Angular 22 CRUD application for administering IT projects, backed by a json-server mock REST API.

## Commands

```bash
npm install
./start.sh                 # builds/starts the json-server container on port 80, then runs `ng serve --open`
npm start                  # Angular dev server only (no backend)
npm run build              # production build into dist/
npm test                   # all Jest tests (coverage is always collected, see jest.config.ts)
npx jest src/app/auth/auth.component.spec.ts    # single test file
npx jest -t 'should create'                     # tests by name
npx ng test                # same tests through the Angular builder
npm run lint               # ng lint: TS and HTML templates
```

- Angular 22 needs Node 22.22.3+, 24.15.0+ or 26+, and TypeScript 6.0.
- `npm run lint` passes without findings; keep it that way. `prefer-on-push-component-change-detection` is switched off on purpose (see change detection below).
- `start.sh` needs Docker, a free port 80 and a global `ng`. It reuses an existing `json-server` container, so after changing the `Dockerfile` run `docker rm json-server` first.

## Architecture

**Standalone components, no NgModules.** `src/main.ts` bootstraps `AppComponent` and holds all app-wide providers (router, HTTP client, interceptor, zone change detection). Routes are in `src/app/app.routes.ts`. Components list their own template dependencies in `imports`, use `inject()` instead of constructor injection, and use `@if`/`@for` templates. `AuthInterceptor` is still class-based, so `provideHttpClient` needs `withInterceptorsFromDi()`. TypeScript `strict` and Angular `strictTemplates` are explicitly off.

**Zone-based change detection.** Components assign plain fields inside subscriptions, so they depend on `provideZoneChangeDetection()` in `src/main.ts` and `ChangeDetectionStrategy.Eager` on every component. Angular 22 defaults to zoneless and OnPush, so new components written in this style need `Eager` too. The component specs catch violations.

**Component specs check the rendered page.** They use the real services with only HTTP mocked, `autoDetectChanges()` and `whenStable()`, and no manual `detectChanges()`. Answer requests with `respond()` from `src/testing/respond.ts`: a bare `flush()` runs outside the Angular zone, so the view would not update.

**Jest has two entry points.** `npm test` uses `jest.config.ts` directly. `ng test` merges that file into its own config and initializes the test environment itself, which is why `setup-jest.ts` checks before doing so.

**Backend.** `db.json` defines the json-server resources `projects` and `users`. It is bind-mounted into the container. Services hardcode `http://localhost/...` (port 80); the `environment` files hold no API URL, and `angular.json` has no `fileReplacements`, so `environment.prod.ts` is never used.

**State flows through services with RxJS Subjects.** Service methods that call the API generally return nothing useful to subscribe to. They subscribe internally, then emit on `projectsChanged` / `userChanged`, or on `errorOccurred` (a message string). Components subscribe in `ngOnInit` and unsubscribe in `ngOnDestroy`. `ProjectService.getProjects()` returns the current cache synchronously and triggers a fetch whose result arrives via `projectsChanged`.

**Projects are selected by array index, changed by id.** `ProjectListComponent` passes `selectedIndex` to its child `ProjectEditComponent`, and `ProjectService` maps the index to its cached array, so list order must match the service cache. Responses are applied by id, because the list may have changed in the meantime. The edit form is always rendered but hidden. It is driven by the two-way bound `editMode` (`EditMode` enum) and populated in `ngOnChanges`. The enum value is also the submit button's label.

**Auth is a client-side fake.** `AuthService` looks users up by email, compares base64-encoded passwords in the browser, and stores the user with a random UUID token in `localStorage`. `AuthInterceptor` sends that token as the `auth` header. There are two user streams:
- `userChanged` (Subject) drives the header and the redirects in `AuthComponent`.
- `userChangedLast` (BehaviorSubject) is what `AuthGuard` reads. Emit on both whenever the user changes.

The session is not restored from `localStorage` on reload, although the interceptor keeps sending the stored token.

## Conventions

- UI labels are mostly German (e.g. "Aufgabenstellung", "Tätigkeiten"); code identifiers are English.
- Styling uses Bootstrap 5 classes.
- The available customers are hardcoded in `ProjectService`, not served by the API.
- `project-list.component.spec.ts` also covers the embedded edit form.
