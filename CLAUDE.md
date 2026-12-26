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
npm run lint               # ng lint: TS and HTML templates
```

- Angular 22 needs Node 22.22.3+, 24.15.0+ or 26+, and TypeScript 6.0.
- `npm run lint` passes without findings; keep it that way.
- `.github/workflows/ci.yml` runs lint, tests and build with Node 24 on every push. The repository only allows actions created by GitHub.
- Tests run with Jest directly; there is no `ng test` target. The test environment is `jest-preset-angular`'s own (`testEnvironment` in `jest.config.ts`), which uses the project's `jsdom`; `jest-environment-jsdom` is not installed because it bundles an older `jsdom`.
- `start.sh` needs Docker, a free port 80 and a global `ng`. It reuses an existing `json-server` container, so after changing the `Dockerfile` or moving the project folder run `docker rm json-server` first. `Ctrl-C` stops the container but does not remove it.

## Architecture

**Standalone components, no NgModules.** `src/main.ts` bootstraps `AppComponent` and holds all app-wide providers (router, HTTP client, interceptor). Routes are in `src/app/app.routes.ts`. Components list their own template dependencies in `imports`, use `inject()` instead of constructor injection, and use `@if`/`@for` templates. TypeScript `strict` is on, and so is Angular `strictTemplates` (the default in v22).

**Zoneless and OnPush.** There is no zone.js. The view only updates when a signal read in the template changes, or after a template event, so anything that changes asynchronously and is shown must be a signal, updated immutably. The component specs catch violations.

**Component specs check the rendered page.** They use the real services with only HTTP mocked, and wait with `whenStable()` instead of calling `detectChanges()`, which would hide missing updates. Answer requests with `respond()` from `src/testing/respond.ts`.

**Backend.** `db.json` defines the json-server resources `projects` and `users`. It is bind-mounted into the container as a single file. json-server saves by renaming a temporary file over it, which fails silently on a mount point: changes live in memory and are lost when the container stops, so `db.json` stays unchanged. json-server is pinned to 0.17.4, the last stable version. Raising it to 1.x is not enough on its own: ids become strings, and the failing write is no longer ignored. Services hardcode `http://localhost/...` (port 80); there are no environment files.

**State lives in signals in the services.** `ProjectService` and `AuthService` expose read-only signals (`projects`, `isAuthenticated`, `errorMessage`); components reference them directly. Methods that call the API return nothing: they subscribe internally and update the signals. Because `errorMessage` outlives a component, each page calls `clearError()` when it is created.

**Editing projects.** `ProjectListComponent` passes `selectedProject` to its child `ProjectEditComponent`; the service applies responses by id, because the list may have changed in the meantime. The edit form is a signal form (`@angular/forms/signals`) without the id: `NewProject` (id `null`) is sent for new projects, and the id of `selectedProject` is added on update. It is always rendered but hidden. It is driven by the two-way bound `editMode` (`EditMode` enum, a `model()`) and populated in `ngOnChanges`. `reset()` without a value keeps the entered values, so the forms always pass one.

**Auth is a client-side fake.** `AuthService` looks users up by email, compares base64-encoded passwords in the browser, and stores the user with a random UUID token in `localStorage`. It restores that session when the app starts and discards unusable entries. It also handles the navigation after sign-in and logout. `AuthGuard` reads `isAuthenticated`; `authInterceptor` sends the stored token as the `auth` header.

## Conventions

- Labels, buttons and error messages shown to the user are German; code identifiers are English.
- Failed requests go through `httpErrorMessage()` in `src/app/shared/http-error-message.ts`.
- Styling uses Bootstrap 5 classes. Header and page content share the `container` width.
- Each page shows at most one "Anmelden": the header link is hidden on `/auth` (`routerLinkActive="d-none"`), and the home page has no buttons of its own.
- In forms the main action comes first, then "Abbrechen", aligned with the input fields.
- The available customers are hardcoded in `ProjectService`, not served by the API.
- `project-list.component.spec.ts` also covers the embedded edit form.
