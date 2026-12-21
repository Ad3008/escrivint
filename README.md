# Escrivint…

Obra de **net art** feta amb **Vue 3 + Vite**. Pràctica 2 de Disseny Web · Grau en Disseny Digital i Tecnologies Creatives (DDTeC) · Universitat de Lleida.

**Autors:** Alba Montoya, Adrià Gabaldón i Duna Ibars

- Web publicada (Firebase Hosting): <https://escrivint-netart.web.app>
- Web publicada (GitHub Pages): <https://ad3008.github.io/escrivint/>

## Què és

Escrivint… simula una aplicació de missatgeria. La persona escriu, les converses responen i la pantalla s'omple de bafarades que reclamen atenció. L'obra té dos finals:

- **Final 1 · Deixar d'escriure.** Cada cinc missatges (als 5, 10 i 15) l'obra pregunta si vols continuar, amb un to més dur cada vegada. Si pares, s'esvaeixen només els missatges dels altres (els teus es queden sols a la pantalla), després tot es fon a negre i apareix la reflexió final: *qui t'ha preguntat a tu com estàs?*
- **Final 2 · Vint missatges.** Si arribes als vint, la pantalla es fon a negre i hi apareix la pregunta *«Si deixessis d'escriure, algú notaria la teva absència?»* amb l'única opció de tornar a començar des de zero.

És una reinterpretació de la Pràctica 1 (versió en HTML/CSS/JS pur) cap a una aplicació Vue amb diverses pàgines, animació amb GSAP i tres fonts de dades.

## Requisits de l'enunciat i on es compleixen

| Requisit | Solució |
|---|---|
| Vue 3 + Vite | Tot el projecte (`src/`, `vite.config.js`) |
| Vue Router, diverses subpàgines | `/` converses · `/buit` final · `/sobre` · 404 (`src/router/index.js`) |
| Framework CSS | **PaperCSS** (botons i camps dibuixats a mà, utilitats) + CSS propi a `src/assets/main.css` |
| Framework JS / animació | **GSAP** (entrada i sortida de bafarades, transicions de ruta) + **Pinia** (estat) |
| JSON propi | `src/data/*.json`: missatges, respostes segons el que escriu la persona, perfils, textos en català i castellà, configuració. Els missatges i els perfils també són la còpia de reserva si Firebase no respon |
| API pública | **TMDB**: pel·lícula d'estrena recent i data d'estrena dins d'alguns missatges (`src/services/movies.js`) |
| Base de dades Firebase | **Firestore**: col·leccions `perfils` i `missatges`, només lectura (`src/services/firebase.js`, `src/stores/content.js`) |
| Accessibilitat | Teclat, `<dialog>` natius, enllaç per saltar al contingut, `aria-live`, lectura en veu alta, mida de text, volum/silenci, **reduir el moviment** (també respecta `prefers-reduced-motion`), contrast, mode fosc |
| Usabilitat | Feedback en cada acció, comptador de missatges, suggeriments de resposta, control de l'experiència (parar o reiniciar), responsiu |
| Publicació | GitHub Pages (`.github/workflows/deploy.yml`) i Firebase Hosting (`firebase.json`) |

## Posar-lo en marxa

Cal Node.js 20.19 o superior.

```bash
npm install
npm run dev              # http://localhost:5173
npm run build            # genera dist/
npm run preview          # prova el build
```

Sense cap configuració l'obra **ja funciona**: fa servir el JSON propi per als perfils i missatges, i una llista de pel·lícules de reserva. Les claus següents són per activar l'API i Firebase.

Copia `.env.example` a `.env` i omple els valors que vulguis activar.

## API de pel·lícules (TMDB)

1. Crea un compte a [themoviedb.org](https://www.themoviedb.org) i demana una clau a *Configuració → API* (és gratuïta; per a un projecte educatiu tria l'ús personal/educatiu).
2. Copia la **Clau d'API (v3)** a `VITE_TMDB_API_KEY` dins `.env`.
3. L'obra demana les pel·lícules en cartellera (`/movie/now_playing`, regió ES) i en tria una a l'atzar per als missatges. Si no hi ha clau o la petició falla, fa servir la llista del JSON.

*Atribució (condició d'ús de TMDB):* "Aquest producte fa servir l'API de TMDB, però no està avalat ni certificat per TMDB." Surt a la pàgina *Sobre el projecte*.

## Firebase (base de dades i hosting)

1. A la [consola de Firebase](https://console.firebase.google.com) crea un projecte i una **app web**; copia la configuració al fitxer `.env`.
2. Activa **Firestore Database**.
3. Posa l'identificador del projecte a `.firebaserc`.
4. Instal·la l'eina i entra: `npm install -g firebase-tools && firebase login`.
5. Publica les regles: `firebase deploy --only firestore:rules`.
6. **Puja les dades:** descarrega una clau de compte de servei (Configuració del projecte → Comptes de servei), i executa
   `GOOGLE_APPLICATION_CREDENTIALS=/ruta/a/clau.json npm run seed`.
   Això crea les col·leccions `perfils` (11 documents) i `missatges` (documents `ca` i `es`) a partir dels JSON de `src/data/`. **La clau de compte de servei és secreta: no la pugis al repositori.**
7. Publica la web: `npm run deploy:firebase` (fa el build i publica la web i les regles de Firestore). Per publicar només la web: `npm run build && firebase deploy --only hosting`.

El `.env` ha d'existir **abans** del build: sense aquests valors la web es publica igualment, però sense Firestore ni TMDB. Si canvies els perfils o els missatges de `src/data/`, torna a executar `npm run seed`: quan Firestore respon, la web fa servir les seves dades i no les del JSON.

`firestore.rules` només permet **llegir**; la web mai escriu res a la base de dades. Si Firestore no respon o les dades no són vàlides, l'obra continua amb el JSON local.

**Privacitat:** el nom que escriu la persona no surt mai del navegador i no es desa enlloc. Tot desapareix en reiniciar.

## GitHub Pages

1. Puja el projecte a un repositori de GitHub (branca `main`).
2. A *Settings → Pages*, tria **Source: GitHub Actions**.
3. A *Settings → Secrets and variables → Actions → Variables* afegeix les variables `VITE_FIREBASE_*` i `VITE_TMDB_API_KEY` (la clau de TMDB per a web queda visible dins del JavaScript publicat; és normal en aquest tipus de clau, però no la reutilitzis en altres projectes).
4. Cada `push` a `main` publica la web. El router usa `#/` perquè funcioni sense configuració al servidor.

## Estructura

```
src/
├── main.js                 entrada (Vue, Pinia, Router, PaperCSS, tipografies)
├── App.vue                 component arrel: barra superior, finestres globals, transicions de ruta (GSAP)
├── router/index.js         4 rutes (hash) + guarda per al buit
├── views/                  ChatView · VoidView · AboutView · NotFoundView
├── components/             BaseDialog · ChatBubble · ChatComposer · InfoDialog · SettingsDialog
├── composables/            useAudio · useSpeech · useLive · useTimers
├── stores/                 prefs (idioma, mida, so…) · session (estat de la visita) · content (perfils i missatges)
├── services/               movies.js (API TMDB) · firebase.js (Firestore)
├── data/                   JSON propi (missatges, respostes, contactes, textos, configuració)
└── assets/main.css         estil quadern sobre PaperCSS
scripts/seed-firestore.mjs  puja els JSON a Firestore
index.html                  punt de muntatge de Vite (<div id="app">); tota la interfície és als components .vue
```

## Crèdits

- [PaperCSS](https://www.getpapercss.com) (MIT).
- Tipografies **Kalam** i **Patrick Hand** (SIL Open Font License) via `@fontsource`.
- Dades de pel·lícules: [TMDB](https://www.themoviedb.org). Aquest producte fa servir l'API de TMDB, però no està avalat ni certificat per TMDB.
- L'obra no utilitza imatges: tot és CSS i SVG.
