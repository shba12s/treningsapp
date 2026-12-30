# Treningsapp

- `index.html`: appen for den som trener
- `admin.html`: siden der du lager planen (knappen øverst til høyre i appen)
- `plan.json`: selve planen

## Legg ut på GitHub Pages
1. Lag et repository på GitHub (offentlig på gratisplanen).
2. Velg **Add file → Upload files** og dra inn alt i denne mappa.
3. Gå til **Settings → Pages**, velg **Deploy from a branch**, `main` og `/ (root)`. Lagre.
4. Etter et par minutter ligger appen på `https://BRUKERNAVN.github.io/REPO/`.
5. Den som trener åpner adressen på telefonen og legger den på hjemskjermen før første økt.

**Oppdaterer du en eldre versjon:** har du publisert din egen plan, ikke last opp `plan.json` fra zip-fila. Den ville erstattet planen din.

## Lage planen
Åpne admin. **Ukeplan** styrer hvilke økter som ligger på hvilke dager. **Økter** har øvelser, sett og reps.
**Øvelser** har navn, tips og hvordan de logges. Trykk **Publiser** når du er ferdig.

Første gang må du koble til GitHub under **Publisering**. Nøkkelen lagres bare i din nettleser. Legg den aldri i repoet.
Uten kobling kan du laste ned `plan.json` og bytte den ut i repoet for hånd.

Alle som har adressen kan åpne admin, men bare den som har nøkkelen kan publisere. Repoet er offentlig, så planen og
beskjedene kan ses av alle. Ikke skriv noe privat der.

## Bilder og videoer
Legges inn i appen på telefonen: **Mer → Legg inn bilder**, eller rett på øvelsen under en økt. De lagres bare på telefonen.
I admin: trykk **+ Bilde eller video** på øvelsen. Da ligger bildet på den maskinen til du flytter det med **Publisering → Lag pakke**.
`heic.js` (heic2any, MIT) gjør om iPhone-bilder på PC.
Legg aldri personlige bilder eller bildepakken i repoet. Det som først er lastet opp dit, ligger igjen i historikken selv om fila slettes.
Slettes appen eller nettleserdataene, forsvinner bildene. Lag derfor en pakke som kopi.

## Data
Vektene lagres bare på telefonen til den som trener. Ta kopi under **Mer**.
