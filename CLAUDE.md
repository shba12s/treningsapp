# Treningsapp

Statisk treningsapp på norsk (bokmål) for én nybegynner. Ligger på GitHub Pages: https://shba12s.github.io/treningsapp/
Ingen byggesteg og ingen avhengigheter utenom `heic.js`. Et push til `main` publiserer siden.

## Filer
- `index.html`: appen for den som trener (hjem, økt, cardioklokke, historikk, bilder)
- `admin.html`: for den som lager planen (ukeplan, økter, øvelser, publisering)
- `felles.js`: delt kode: reserveplan (`STD`), `norm()`, uker, bilder/video, lagring
- `stil.css`: felles stil. Lys og mørk følger enheten.
- `plan.json`: den publiserte planen. Skrives av «Publiser» i admin.
- `sw.js`: lagrer appen for bruk uten nett
- `heic.js`: heic2any, lastes bare når et HEIC-bilde ikke kan leses direkte

## Faste regler
- **Bilder og videoer skal aldri lastes opp.** De er personlige, og repoet er offentlig. De ligger i IndexedDB (`trening-media`) på enheten og flyttes med en bildepakke. Ikke legg inn opplasting.
- **Ikke overskriv `plan.json`** uten å spørre. Kjør `git pull` først, for eieren publiserer fra admin.
- Ingen nøkler eller private opplysninger i repoet. GitHub-nøkkelen til admin ligger bare i nettleseren.
- **Øk nummeret i `APP` i `sw.js`** når en app-fil endres, ellers ser brukerne den gamle versjonen.
- Behold eksisterende `id`-er på økter og øvelser. Historikk og bilder er knyttet til dem.
- Lagrede data på telefonen må overleve oppdateringer. Endres planformatet, må `norm()` håndtere gamle planer.
- `index.html` og `admin.html` laster `felles.js` i samme navnerom. Samme `const` eller funksjon i begge gir blank side.

## Data
- `localStorage`, prefiks `trening.`: `logg`, `okt` (pågående økt), `utkast`, `publisert`, `pubTid`, `github`, `nokkel`
- Nyeste plan etter `oppdatert` vinner mellom `STD`, `publisert` og `utkast`.
- `plan.uker` har mandagens dato som nøkkel. Uker uten egen oppføring følger `standarduke`. En økt med `egen` er tilpasset bare den uka.
- Opplegget i en cardioøkt ligger i `økt.prog[øvelses-id]`.

## Avklart med eieren
- Én person og én plan. Ingen innlogging eller deling av vekter; egen historikk holder.
- Planen publiseres fra admin med en GitHub-nøkkel.

## Før du pusher
Start `python3 -m http.server`, og prøv begge sidene i 360 px bredde: start og lagre en økt, endre en uke i admin, og se at konsollen er uten feil.
