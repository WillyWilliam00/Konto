# Konto: regole per Claude Code

Konto è un'app personale per tracciare spese, entrate, budget e risparmi di due persone.
Monorepo pnpm: app Android in Expo/React Native, server Node + Hono + SQLite/Drizzle + Better Auth,
self-hosted su un portatile di casa raggiungibile solo via Tailscale. La repo è **pubblica**.

## Struttura

```
apps/mobile      App Expo (TypeScript, Expo Router)        → ha il suo CLAUDE.md
apps/server      API Hono + Drizzle + Better Auth           → ha il suo CLAUDE.md
packages/shared  Tipi, schemi e logica condivisa (es. Zod, calcoli budget)
```

Quando crei uno di questi pacchetti, aggiungi anche il suo `CLAUDE.md` breve con i comandi
specifici e i passi di CI/CD indicati in fondo a questo file.

## Comandi

Le versioni di Node e pnpm sono fissate in `mise.toml` (usato anche dalla CI): con mise installato,
`mise install` nella cartella del progetto prepara tutto. Non cambiarle senza una PR dedicata.

```bash
mise install        # installa node e pnpm alle versioni del progetto
pnpm install        # installa e attiva gli hook git (lefthook)
pnpm check:fix      # Biome: format + lint con correzioni
pnpm typecheck      # tsc --noEmit in ogni pacchetto
pnpm test           # test di ogni pacchetto
pnpm verify         # tutto quello che fa la CI: lancialo prima di aprire una PR
pnpm --filter <pacchetto> <script>   # un solo pacchetto
```

## Paletti inviolabili

1. **Mai lavorare su `main`.** Un branch per task, sempre una PR. Non fare mai merge: lo fa William.
2. **Mai force push** e mai riscrivere la storia di un branch già pushato.
3. **Segreti:** non leggere, stampare o committare `.env`, chiavi private (Enable Banking, firma APK)
   o token. I valori di esempio vanno in `example.env`. La repo è pubblica: un segreto pushato è bruciato.
4. **Mai saltare i controlli:** niente `--no-verify`, niente test disattivati, `skip`, `only` o
   asserzioni indebolite per far passare la CI. Se un test è sbagliato, correggilo e spiega perché nella PR.
5. **Il task è finito solo se lint, typecheck e test passano.** Se non ci riesci, dillo chiaramente,
   con l'errore: non dichiarare finito un lavoro rotto.
6. **Non modificare** `.claude/settings.json`, gli hook in `.claude/hooks/`, `lefthook.yml` o i workflow
   in `.github/` per aggirare un controllo. Cambiarli è un task a sé, con PR dedicata.

## Metodo di lavoro

- Task piccoli e chiari: procedi direttamente.
- **Scrivi un piano breve e aspetta l'ok di William** prima di toccare codice se il task:
  - cambia lo schema del DB o aggiunge migrazioni;
  - tocca auth, sessioni, permessi o sicurezza;
  - tocca l'integrazione Enable Banking o l'import dei dati bancari;
  - cambia più di un pacchetto insieme;
  - probabilmente supera 400 righe (vedi sotto).
- Il piano dice: cosa cambia, file toccati, come lo testi, come lo spezzi in commit/PR.
- Se una richiesta è ambigua, scegli l'interpretazione più probabile e dichiarala.

## Commit

- Formato **Conventional Commits**: `tipo(scope): descrizione` in minuscolo, max 100 caratteri.
  - Tipi: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `perf`, `build`, `style`, `revert`.
  - Scope: `app`, `server`, `shared`, `db`, `ci`, `docs`, `deps`, `repo` (facoltativo).
  - Controllato da commitlint nell'hook `commit-msg`.
- **Commit atomici:** un cambiamento logico per commit, che compila e passa i test da solo.
  Esempio per una feature: schema + migrazione → servizio + test → endpoint + test → UI.
- Obiettivo **~150 righe per commit**. Refactor e modifiche di comportamento in commit separati.
- Le PR vengono unite con **squash merge**: su `main` resta il titolo della PR, che deve essere
  anch'esso in formato Conventional Commits (lo controlla la CI).

## Dimensione delle PR

Si contano righe aggiunte + rimosse, esclusi `pnpm-lock.yaml`, migrazioni generate da Drizzle,
snapshot e file `*.generated.*`.

- **Fino a 400:** ok.
- **400-800:** la CI dà un avviso. Accettabile solo se non si può spezzare in modo sensato; spiega perché nella PR.
- **Oltre 800:** la CI fallisce, a meno che William non metta l'etichetta `large-pr-ok`.

Se un lavoro supera la soglia, spezzalo in PR in sequenza, ognuna utile e verde da sola
(es. prima schema e servizio, poi endpoint, poi UI). Puoi aprire la seconda sopra il branch della prima.

## Test

- **Server e `packages/shared`:** Vitest. Test di integrazione delle API con SQLite in memoria
  e migrazioni applicate, chiamando l'app Hono con `app.request()`.
- **App:** jest-expo + React Native Testing Library. Testa componenti e hook con logica, non il layout.
- **Obbligatori** per: endpoint, servizi, calcoli (budget, previsioni di risparmio), parsing e import
  (CSV, Enable Banking), auth. **Ogni bugfix ha un test che fallisce senza la correzione.**
- Niente soglia di coverage globale. Niente snapshot test di intere schermate.
- I test non fanno chiamate di rete vere: Enable Banking e servizi esterni vanno simulati.
- E2E (Maestro) più avanti.

## Pull request

- Usa il template (`.github/pull_request_template.md`): cosa, perché, come l'hai testato,
  screenshot per la UI, migrazioni e rischi.
- Prima di segnarla pronta: `pnpm verify` verde, rileggi il diff come farebbe un revisore
  (bug, casi limite, segreti, codice morto), aggiorna la documentazione toccata.
- Assegna la PR a William e chiedigli la review.
- `main` è protetto: CI verde obbligatoria, solo squash merge.

## Stile del codice

- TypeScript `strict` ovunque (estendi `tsconfig.base.json`). Niente `any` senza un commento che lo giustifica.
- Format e lint con Biome (`biome.json`): non discutere lo stile, lancia `pnpm check:fix`.
- Validazione degli input al confine (richieste HTTP, dati bancari, CSV) con schemi condivisi in `packages/shared`.
- Importi in centesimi interi, mai float.

## Hook automatici

- **Claude Code** (`.claude/settings.json`): dopo ogni modifica Biome formatta il file; prima di chiudere
  un task partono lint, typecheck e test dei pacchetti toccati, e un fallimento ti blocca e ti rimanda l'errore.
- **Git** (`lefthook.yml`, per tutti): Biome sui file in stage al commit, commitlint sul messaggio.

## CI/CD

- **CI** (`.github/workflows/ci.yml`, su ogni PR e su `main`): Biome, typecheck, test.
- **Controlli PR** (`.github/workflows/pr-checks.yml`): titolo Conventional Commits e dimensione.
- Da aggiungere **quando nasce `apps/server`**:
  - in CI: build dell'immagine Docker (senza push) e `drizzle-kit check`;
  - deploy al merge su `main`: immagine su GHCR → GitHub Action di Tailscale entra nella tailnet →
    backup del file SQLite → `docker compose pull && up -d` → health check → rollback al tag precedente se fallisce.
- Da aggiungere **quando nasce `apps/mobile`**:
  - in CI: `npx expo-doctor` e i test Jest;
  - al merge su `main`: EAS Update (aggiornamento JS over-the-air) sul canale `production`;
  - su tag `v*`: EAS Build dell'APK (build nativa), solo quando cambiano dipendenze o config native.
    La `runtimeVersion` impedisce update JS su APK incompatibili.
