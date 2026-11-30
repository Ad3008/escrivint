---
title: "Escrivint…"
subtitle: "Pràctica 2 · Creació d'una web de net art amb Vue"
author: "Alba Montoya, Adrià Gabaldón i Duna Ibars"
---

**Assignatura:** Web Dinàmica (Disseny Web) · Grau en Disseny Digital i Tecnologies Creatives · Universitat de Lleida

**Data de lliurament:** 22 de desembre de 2026

**URL:** *(afegir URL de GitHub Pages i de Firebase Hosting)*

\newpage

# 1. Idea general i objectiu artístic

## 1.1 Descripció i objectius

Escrivint… és una obra de net art que simula una aplicació de missatgeria. L'objectiu de la pràctica era crear una experiència artística digital amb Vue, que combinés interacció, animació i dades, i que no fos una web funcional convencional.

## 1.2 Concepte i missatge

La persona escriu i les converses responen. A mesura que escriu, la pantalla s'omple de bafarades que reclamen atenció, cada vegada més insistents. Cada cinc missatges, l'obra pregunta si vol continuar. Quan para, tot s'esvaeix i apareix una frase: *tantes vegades has preguntat com estaven els altres… qui t'ho ha preguntat a tu?*

El missatge parla de la necessitat de ser escoltat i de com la connexió permanent pot conviure amb la solitud. L'obra no ho explica: es descobreix escrivint.

## 1.3 Relació amb la Pràctica 1

La Pràctica 1 era una versió en HTML, CSS i JavaScript pur, en una sola pàgina. Aquí es conserva l'esperit, els textos i l'estètica, i s'amplia amb una arquitectura de components, diverses rutes, animació amb GSAP, una API externa (pel·lícules) i una base de dades (Firebase).

## 1.4 Rols de l'equip

| Membre | Aportació |
|--------|-----------|
| Alba Montoya | *(completar)* |
| Adrià Gabaldón | *(completar)* |
| Duna Ibars | *(completar)* |

*Cada membre ha de documentar i explicar la seva contribució (requisit de l'enunciat).*

# 2. Conceptualització i referents

- **Olia Lialina, *My Boyfriend Came Back from the War* (1996).** Una conversa fragmentada en finestres que es multipliquen: la narrativa neix de la forma de la interfície.
- **JODI, *jodi.org* (1995).** La interfície es trenca a propòsit; l'usuari no controla del tot el que veu.
- *(Afegir els exemples de net art de la presentació 2.1 que hagi triat el grup.)*
- **La Pràctica 1 del grup,** punt de partida del concepte i dels textos.

**Estètica.** Un quadern de fulls quadriculats, línia de llapis, tipografies manuscrites, bafarades que giren i es col·loquen a l'atzar. Els colors són suaus i un groc ressaltador indica l'acció principal. Hi ha mode fosc automàtic. El framework CSS és **PaperCSS**, que aporta botons i camps dibuixats a mà, completat amb CSS propi per a les bafarades, les finestres i la pantalla final (decisió presa a l'apartat 4 de la Fase 2).

# 3. Descripció tècnica

## 3.1 Estructura de fitxers

```
index.html        punt de muntatge de Vite (<div id="app">)
src/
├── main.js, App.vue   (App.vue és el component arrel)
├── router/index.js
├── views/        ChatView, VoidView, AboutView, NotFoundView
├── components/   BaseDialog, ChatBubble, ChatComposer, InfoDialog, SettingsDialog
├── composables/  useAudio, useSpeech, useLive, useTimers
├── stores/       prefs, session, content
├── services/     movies.js (API), firebase.js
├── data/         messages, contacts, texts, config (JSON)
└── assets/main.css
scripts/seed-firestore.mjs
```

## 3.2 Rutes (Vue Router)

| Ruta | Pàgina |
|------|--------|
| `/` | Converses |
| `/buit` | Final de l'experiència (guarda: només si s'ha parat) |
| `/sobre` | Sobre el projecte |
| `*` | 404 |

S'usa historial amb hash (`#/`) perquè el mateix build funciona a GitHub Pages i a Firebase Hosting sense configurar el servidor.

## 3.3 Interaccions i animacions

- **Escriure i enviar.** Cada missatge crea una bafarada i, amb retard, 2 o 3 respostes.
- **Col·locació a l'atzar.** Cada bafarada es posiciona on hi ha menys solapament entre 40 intents.
- **Suggeriments de resposta** que apareixen en enfocar el camp.
- **Aparició** de bafarades amb GSAP (`back.out`), escala i opacitat.
- **Desaparició progressiva** amb GSAP: cada bafarada puja, gira i s'esvaeix, i el volum del so baixa fins al silenci.
- **Transicions entre rutes** amb GSAP.
- **Final:** el buit, la frase i el botó apareixen amb fosos lents, escalonats.
- **So** (WebAudio) i **lectura en veu alta** opcional.

## 3.4 Dades

| Tipus | Origen | Ús |
|-------|--------|----|
| **Firebase (Firestore)** | Col·leccions `perfils` i `missatges` (només lectura) | Perfils dels contactes i missatges de les converses en català i castellà |
| **JSON propi** | `src/data/*.json` | Mateixes dades, textos de la interfície, configuració i còpia de reserva si Firebase no respon |
| **API pública** | TMDB (`/movie/now_playing`) | Títol i data d'estrena d'una pel·lícula recent, dins d'alguns missatges (`{peli}` i `{data}`) |

Firestore no admet llistes dins de llistes, per això els quatre nivells de missatges es guarden com a camps `t0`…`t3` i es converteixen en carregar-los. Les regles només permeten llegir. Si Firebase o l'API fallen, l'obra continua amb el JSON local. El nom de la persona no surt mai del navegador.

## 3.5 Components Vue i frameworks

`App` (arrel), `ChatView`, `VoidView`, `AboutView`, `NotFoundView`, `ChatBubble`, `ChatComposer`, `BaseDialog`, `InfoDialog`, `SettingsDialog`. Estat amb Pinia (`prefs`, `session`, `content`) i lògica reutilitzable amb composables. **PaperCSS** com a framework CSS i **GSAP** com a framework d'animació.

## 3.6 Accessibilitat i usabilitat aplicades

- Navegació completa per teclat, focus visible, enllaç per saltar al contingut.
- `<dialog>` natius, anuncis `aria-live`, lectura en veu alta.
- Opció de **reduir el moviment** (i respecte de `prefers-reduced-motion`).
- Mida de text, volum, silenci, contrast, mode fosc, idioma (català/castellà).
- Feedback immediat, control de l'experiència, disseny responsiu.

# 4. Captures de pantalla

## 4.1 Mode PC

![Pantalla inicial: nom](captures/pc-1-nom.png){width=70%}

![Converses saturades i pregunta de continuar](captures/pc-4-converses.png){width=70%}

![El buit i la frase final](captures/pc-5-buit.png){width=70%}

![Pàgina «Sobre el projecte»](captures/pc-6-sobre.png){width=70%}

## 4.2 Mode mòbil

![Inici](captures/mobil-2-inici.png){width=30%}
![Converses](captures/mobil-4-converses.png){width=30%}
![El buit](captures/mobil-5-buit.png){width=30%}

# 5. Dificultats i aprenentatges

*(Completar amb l'experiència real del grup. Dificultats tècniques que es van trobar durant el desenvolupament i que és bo explicar:)*

- Portar la lògica d'un únic `script.js` a components, stores i composables, i decidir què és estat global.
- Col·locar bafarades a l'atzar amb mesura real del DOM sense solapar-les, i que continuïn ben posicionades en redimensionar.
- Coordinar animacions GSAP amb el cicle de vida de Vue (matar animacions en desmuntar).
- Fer que l'obra funcioni sense xarxa, sense API ni Firebase.
- Mantenir l'accessibilitat en una obra pensada per saturar.
- Adaptar PaperCSS: força la seva pròpia tipografia i mida de text, i calia mantenir les tipografies de l'obra i la mida de text configurable.
- Triar l'API de pel·lícules: la majoria demanen una clau, així que l'obra té una llista de reserva en JSON.
- Guardar dades a Firestore, que no admet llistes dins de llistes.

# 6. Reflexió sobre l'ús de la IA

*(Aquest apartat l'ha d'escriure el grup amb la seva experiència. Punts de partida honestos:)*

- S'ha fet servir un assistent d'IA per estructurar el projecte Vue a partir de la Pràctica 1, escriure components, configurar Firebase i la publicació, i redactar una primera versió dels documents.
- La IA ha accelerat la feina repetitiva (configuració, estructura, regles de seguretat), però ha calgut revisar-ne el resultat: per exemple, es va detectar i corregir un error de component en provar l'obra al navegador.
- El concepte, el missatge, els textos i l'estètica provenen de la Pràctica 1 del grup, no de la IA.
- La primera versió que va generar la IA no seguia les decisions de la Fase 2 (feia servir Bootstrap, una API del temps i una pàgina d'ecos que no estaven al disseny). Es va detectar en revisar-la contra l'especificació i es va corregir. La lliçó: la IA treballa bé sobre un document de requisits clar, i cal contrastar-ne sempre el resultat.
- *(Afegir què ha funcionat bé i què no, i què s'ha après.)*

# 7. Conclusió final

Escrivint… passa d'una web estàtica a una experiència amb estructura, dades i animació sense perdre el seu missatge. *(Afegir la valoració del grup.)*

# 8. Referències

- Vue 3: <https://vuejs.org>
- Vue Router: <https://router.vuejs.org>
- Vite: <https://vite.dev>
- Pinia: <https://pinia.vuejs.org>
- PaperCSS: <https://www.getpapercss.com>
- GSAP: <https://gsap.com>
- Firebase (Firestore i Hosting): <https://firebase.google.com/docs>
- TMDB API (The Movie Database): <https://developer.themoviedb.org>. Aquest producte fa servir l'API de TMDB, però no està avalat ni certificat per TMDB.
- Tipografies Kalam i Patrick Hand (SIL OFL) via Fontsource: <https://fontsource.org>
- Olia Lialina, *My Boyfriend Came Back from the War* (1996)
- JODI, *jodi.org* (1995)
- Enunciat de la Pràctica 2, Disseny Web, DDTeC, UdL
