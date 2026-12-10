# Konto

A self-hosted personal finance app for a household of two: expenses, income, budgets, savings and net worth,
with transactions imported automatically from the bank.

> **Status: early development.** The repository has the tooling, rules and CI in place; the server and the
> app are being built now. The screens below are design mockups, not screenshots of a finished app.

<p align="center">
  <img src="docs/images/mockup-home.png" alt="Home: a grid of widgets with the monthly allowance left, the margin on the main account, the review queue, the latest transactions, savings and net worth" width="19%">
  <img src="docs/images/mockup-review.png" alt="Review queue: new transactions with a clean name and a suggested category, confirmed with a swipe" width="19%">
  <img src="docs/images/mockup-budgets.png" alt="Budgets: one ring per category and a total bar with a marker for today" width="19%">
  <img src="docs/images/mockup-savings.png" alt="Savings: total on savings accounts, monthly amount set aside, forecast and goals" width="19%">
  <img src="docs/images/mockup-accounts.png" alt="Net worth: total of all accounts, split by role and by account, with consent expiry warnings" width="19%">
</p>
<p align="center"><sub>Home · Review queue · Budgets · Savings · Accounts. Mockups with made-up data; the app UI is in Italian.</sub></p>

## What it does

- **Automatic import** of balances and transactions from the bank, a few times a day, through
  [Enable Banking](https://enablebanking.com/) (PSD2 open banking).
- **Review queue:** new transactions arrive with a clean merchant name and a suggested category;
  confirm them with a swipe. Corrections turn into automatic rules.
- **Account roles:** each account is _main_ (salary and bills), _spending_ (a monthly allowance) or _savings_,
  and each role shows the number that matters for it: the margin until the next payday, what is left of the
  allowance, or how savings are growing.
- **Transfers between your own accounts** are recognised and never counted as expenses or income.
- **Budgets** per category and month, with a marker showing where you should be today.
- **Savings forecast:** "in the last 6 months you saved X a month; at this pace in 3 years you will have Y",
  with cautious and optimistic scenarios, plus savings goals.
- **Home made of widgets** you pick and reorder; the same widgets can become Android home screen widgets.
- **Two people, one server:** each person has their own account and banks; shared savings and split expenses
  are visible to both.
- Planned next: subscriptions and price increases, recurring and yearly bills, tags and custom dashboards,
  monthly summary notifications, CSV import as a fallback for banks Enable Banking does not cover.

## How it runs

```
 Android phones (APK)  ──Tailscale──▶  Home laptop: Konto server (Docker)  ──HTTPS──▶  Enable Banking  ──▶  Banks
   Expo / React Native                 Hono API · SQLite · sync job
```

- **Server on a home laptop.** A small Node.js server runs in Docker Compose on an always-on laptop at home.
  It holds the SQLite database and the Enable Banking private key, and syncs transactions on a schedule,
  even when the apps are closed.
- **Private network only.** The server is not exposed to the Internet: the phones reach it through
  [Tailscale](https://tailscale.com/). Tailscale also provides the HTTPS certificate (`*.ts.net`) used as the
  Enable Banking redirect URL.
- **Android app, sideloaded.** The app is distributed as an APK installed by hand (no Play Store for now).
  It holds no bank credentials or keys, only its Konto session in the phone's secure storage, and asks for
  fingerprint or PIN on every launch.
- **Why a server at all:** an APK can be unzipped by anyone, so the Enable Banking key cannot live in the app.
  The server also gives both phones one shared database and runs the sync job reliably.
- **Enable Banking in restricted mode:** free for personal, non-commercial use, and it can only read the
  accounts you link yourself. The bank login happens on the bank's own page; Konto never sees bank
  credentials. Consents last up to about 180 days and the app warns before they expire.
- **Security layers:** Tailscale (network), [Better Auth](https://www.better-auth.com/) sessions (account),
  biometric unlock (device). A lost phone is revoked from the app and removed from the tailnet.

## Stack

| Part     | Choice                                                                                     |
| -------- | ------------------------------------------------------------------------------------------ |
| Language | TypeScript (`strict`) everywhere, with types and schemas shared between app and server     |
| App      | Expo + React Native, Expo Router, TanStack Query and Form, Zod                             |
| Server   | Node.js 24, Hono, Drizzle ORM, SQLite, Better Auth, `jose` for Enable Banking JWTs         |
| Shared   | `packages/shared`: Zod schemas and money/budget logic. Amounts are integer cents           |
| Tests    | Vitest (server, shared), jest-expo + React Native Testing Library (app)                    |
| Tooling  | pnpm workspaces, mise, Biome, lefthook, commitlint                                         |
| Delivery | GitHub Actions, release-please, Docker image on GHCR, EAS Update and EAS Build for the APK |

## Repository layout

```
apps/mobile      Expo app                                  (coming soon)
apps/server      Hono API, Drizzle schema, Enable Banking   (coming soon)
packages/shared  Shared types, schemas and logic            (coming soon)
docs/            Documentation and images
```

## Getting started

Requirements: [mise](https://mise.jdx.dev/) (it installs the pinned Node.js and pnpm versions from `mise.toml`).

```bash
git clone https://github.com/WillyWilliam00/Konto.git
cd Konto
mise install      # Node.js and pnpm at the project versions
pnpm install      # dependencies, and git hooks via lefthook
pnpm verify       # lint, typecheck and tests: what CI runs
```

Configuration goes in a `.env` file created from [`example.env`](example.env). `.env` and private keys are
never committed. Instructions for running the server and the app will be added with those packages.

## Development workflow

- **Trunk-based:** `main` is always releasable; every change lands through a short-lived branch and a
  squash-merged pull request.
- **Conventional Commits** for commits and PR titles (`feat(server): …`, `fix(app): …`), checked by
  commitlint and CI. PR titles become the changelog.
- **Small PRs:** CI warns above 400 changed lines and fails above 800.
- **Checks on every PR:** Biome, typecheck, tests, PR title and size.
- **Releases:** release-please keeps a release PR with the next version and `CHANGELOG.md`. Merging to `main`
  does not deploy; merging the release PR tags `vX.Y.Z` and deploys the server (with a database backup,
  health check and rollback) and the app (over-the-air update, or a new APK when native code changes).

The full rules, including the ones for AI coding agents, are in [CLAUDE.md](CLAUDE.md).

## License

Konto is free software, licensed under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0).
You can use, study, modify and self-host it. If you distribute a modified version, or run one as a
service that others use over a network, you must make its source code available under the same license.

Copyright © 2026 [WillyWilliam00](https://github.com/WillyWilliam00).
