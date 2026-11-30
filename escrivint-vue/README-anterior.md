# Escrivint… (versió Vue)

Obra de net art feta amb **Vue 3** (build global, sense compilació ni `npm`).
Només cal obrir `index.html` en un navegador amb JavaScript activat; no cal instal·lar dependències. També es pot servir la carpeta amb, per exemple, `python -m http.server 8000` i obrir `http://localhost:8000/`.

```
escrivint-vue/
├── index.html            Plantilla de Vue (tota la interfície, amb v-if, v-for, v-model…)
├── css/
│   └── style.css         Estil (paper quadriculat, bafarades, pop-ups, animacions)
└── js/
    ├── vendor/
    │   └── vue.global.prod.js   Vue 3.5.13 (còpia local, funciona sense internet)
    ├── data.js           Textos CA/ES, perfils fictis, pel·lícules
    ├── audio.js          So de notificacions (WebAudio) i lectura en veu alta
    └── app.js            Aplicació Vue: estat, flux de l'experiència, bafarades
```

L'ordre dels `<script>` a `index.html` importa: Vue → data → audio → app.

Les tipografies (Kalam i Patrick Hand) es carreguen de Google Fonts; sense connexió es fa servir una tipografia de reserva.

## Com funciona
Introdueix un nom i escriu un missatge o tria un suggeriment. Les respostes són simulades: no s'envien missatges reals. Cada cinc missatges pots continuar o parar; després de vint apareix una pregunta final. En reiniciar s'esborren les dades temporals de la visita. Les preferències d'accessibilitat es conserven al navegador.

## API de pel·lícules (opcional)
A `js/data.js`, posa la teva clau gratuïta de TMDB a `ESC.TMDB_API_KEY` perquè els missatges automàtics
facin servir una pel·lícula en cartellera real. Si la deixes buida, s'usa la llista local.
