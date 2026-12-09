# Konto: rules for Claude Code

Konto is a personal app to track expenses, income, budgets and savings for two people.
pnpm monorepo: Android app in Expo/React Native, Node + Hono + SQLite/Drizzle + Better Auth server,
self-hosted on a home laptop reachable only through Tailscale. The repository is **public**.

**Everything in the repository is written in English:** code, comments, commit messages, PR titles
and descriptions, docs, changelog. (Conversations with William happen in Italian; that does not change this.)

## Layout

```
apps/mobile      Expo app (TypeScript, Expo Router)          → has its own CLAUDE.md
apps/server      Hono API + Drizzle + Better Auth            → has its own CLAUDE.md
packages/shared  Shared types, schemas and logic (e.g. Zod, budget calculations)
```

When you create one of these packages, also add its short `CLAUDE.md` with its specific commands,
and the CI/CD steps listed at the end of this file.

## Commands

Node and pnpm versions are pinned in `mise.toml` (CI uses it too): with mise installed,
`mise install` in the project folder sets everything up. Do not change them outside a dedicated PR.

```bash
mise install        # install node and pnpm at the project versions
pnpm install        # install dependencies and enable git hooks (lefthook)
pnpm check:fix      # Biome: format + lint with fixes
pnpm typecheck      # tsc --noEmit in every package
pnpm test           # tests in every package
pnpm verify         # everything CI runs: run it before opening a PR
pnpm --filter <package> <script>   # a single package
```

## Non-negotiable rules

1. **Never work on `main`.** One branch per task, always a PR. Never merge: William does.
2. **Never force push** and never rewrite the history of a branch that has been pushed.
3. **Secrets:** never read, print or commit `.env`, private keys (Enable Banking, APK signing) or tokens.
   Example values go in `example.env`. The repository is public: a pushed secret is burned.
4. **Never skip checks:** no `--no-verify`, no disabled tests, `skip`, `only` or weakened assertions
   to make CI pass. If a test is wrong, fix it and explain why in the PR.
5. **A task is done only when lint, typecheck and tests pass.** If you cannot get there, say so
   clearly, with the error: never report broken work as done.
6. **Do not edit** `.claude/settings.json`, the hooks in `.claude/hooks/`, `lefthook.yml` or the workflows
   in `.github/` to get around a check. Changing them is a task of its own, with a dedicated PR.

## Working method

- Small, clear tasks: go ahead directly.
- **Write a short plan and wait for William's approval** before touching code when the task:
  - changes the database schema or adds migrations;
  - touches auth, sessions, permissions or security;
  - touches the Enable Banking integration or the import of bank data;
  - changes more than one package at once;
  - will likely exceed 400 lines (see below).
- The plan states: what changes, files touched, how you will test it, how you will split it into commits/PRs.
- If a request is ambiguous, pick the most likely reading and say which one you picked.

## Branches

Trunk-based: `main` is the only long-lived branch and is always releasable. No `develop`.
Every task gets a short-lived branch named `<type>/<short-description>` (e.g. `feat/budget-screen`,
`fix/monthly-total`) that lives hours or days and lands through a PR.

## Commits

- **Conventional Commits** format: `type(scope): description`, lowercase, max 100 characters.
  - Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `perf`, `build`, `style`, `revert`.
  - Scopes: `app`, `server`, `shared`, `db`, `ci`, `docs`, `deps`, `repo` (optional).
  - Enforced by commitlint in the `commit-msg` hook.
- **Atomic commits:** one logical change per commit, which builds and passes tests on its own.
  Example for a feature: schema + migration → service + tests → endpoint + tests → UI.
- Aim for **~150 lines per commit**. Keep refactors and behaviour changes in separate commits.
- PRs are merged with **squash merge**: `main` keeps the PR title, which must also follow
  Conventional Commits (CI checks it). It becomes the changelog entry, so write it for a reader.
- Breaking changes: add `!` after the type (`feat(server)!: …`) and explain them in the PR.

## PR size

Count added + removed lines, excluding `pnpm-lock.yaml`, Drizzle-generated migrations,
snapshots and `*.generated.*` files.

- **Up to 400:** fine.
- **400-800:** CI warns. Acceptable only if it cannot be split sensibly; explain why in the PR.
- **Over 800:** CI fails, unless William adds the `large-pr-ok` label.

If a change exceeds the limit, split it into sequential PRs, each useful and green on its own
(e.g. schema and service first, then endpoint, then UI). The second can be based on the first one's branch.

## Tests

- **Server and `packages/shared`:** Vitest. API integration tests against in-memory SQLite
  with migrations applied, calling the Hono app through `app.request()`.
- **App:** jest-expo + React Native Testing Library. Test components and hooks with logic, not layout.
- **Required** for: endpoints, services, calculations (budgets, savings forecast), parsing and import
  (CSV, Enable Banking), auth. **Every bug fix comes with a test that fails without the fix.**
- No global coverage threshold. No snapshot tests of whole screens.
- Tests never make real network calls: Enable Banking and other external services are mocked.
- E2E (Maestro) later.

## Pull requests

- Use the template (`.github/pull_request_template.md`): what, why, how you tested it,
  screenshots for UI, migrations and risks.
- Before marking it ready: `pnpm verify` green, review the diff as a reviewer would
  (bugs, edge cases, secrets, dead code), update the docs you touched.
- Assign the PR to William.
- `main` is protected: green CI required, squash merge only, review conversations resolved.

## Versions and releases

- **One version for the whole monorepo**, semver, starting at `0.x` until the app is considered stable.
  `fix` → patch, `feat` → minor, `!` / breaking change → major (minor while on `0.x`).
- Releases are managed by **release-please**: after each merge it opens or updates a release PR
  (`chore: release x.y.z`) with the version bump and `CHANGELOG.md` built from the Conventional Commit titles.
- **Merging to `main` does not deploy.** Production changes only when William merges the release PR:
  that creates the `vX.Y.Z` tag and the GitHub Release, and triggers the deploys below.
- Never edit versions, `CHANGELOG.md` or tags by hand, and never merge the release PR yourself.

## Code style

- TypeScript `strict` everywhere (extend `tsconfig.base.json`). No `any` without a comment justifying it.
- Formatting and linting with Biome (`biome.json`): do not argue about style, run `pnpm check:fix`.
- Validate inputs at the boundary (HTTP requests, bank data, CSV) with schemas shared in `packages/shared`.
- Money amounts are integer cents, never floats.

## Automatic hooks

- **Claude Code** (`.claude/settings.json`): after every edit Biome formats the file; before you finish
  a task, lint, typecheck and tests run on the touched packages, and a failure blocks you and sends the error back.
- **Git** (`lefthook.yml`, for everyone): Biome on staged files at commit, commitlint on the message.

## CI/CD

- **CI** (`.github/workflows/ci.yml`, on every PR and on `main`): Biome, typecheck, tests.
- **PR checks** (`.github/workflows/pr-checks.yml`): Conventional Commits title and size.
- To add **with the first deploy** (needs a token secret, because PRs opened with `GITHUB_TOKEN` do not trigger CI):
  release-please workflow, with the deploy jobs running when a release is created.
- To add **when `apps/server` is created**:
  - in CI: Docker image build (no push) and `drizzle-kit check`;
  - on release: image to GHCR → Tailscale GitHub Action joins the tailnet → SQLite backup on the laptop
    (sqlite backup command, last 10 kept, never leaves the laptop) → `docker compose pull && up -d` →
    health check → roll back to the previous image tag if it fails.
- To add **when `apps/mobile` is created**:
  - in CI: `npx expo-doctor` and the Jest tests;
  - on release: EAS Update (over-the-air JS update) to the `production` channel;
  - on release, only when native dependencies or native config changed: EAS Build of the APK.
    `runtimeVersion` prevents JS updates from reaching incompatible APKs.
