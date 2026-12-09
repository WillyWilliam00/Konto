## Cosa

<!-- Cosa cambia, in 1-3 frasi. -->

## Perché

<!-- Il problema o l'obiettivo. Link al thread o all'issue se c'è. -->

## Come l'ho testato

<!-- Test aggiunti/aggiornati, comandi lanciati, prove manuali. -->

## Screenshot

<!-- Solo per modifiche alla UI. Altrimenti cancella la sezione. -->

## Migrazioni e rischi

<!-- Migrazioni DB, cambi di config/segreti, cose da fare al deploy. "Nessuno" se non ce ne sono. -->

## Checklist

- [ ] Titolo in formato Conventional Commits (`tipo(scope): descrizione`)
- [ ] Sotto le 400 righe, o spiegato perché no
- [ ] Test per la logica nuova e per ogni bugfix
- [ ] `pnpm verify` passa in locale
- [ ] Nessun segreto, `.env` o chiave nel diff
