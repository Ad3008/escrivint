# Escrivint… — Vue 3 i Vite

Obra de net art que simula una aplicació de missatgeria. Les respostes són fictícies; no s'envien missatges reals.

## Iniciar el projecte

Cal tenir instal·lat Node.js (20.19+ o 22.12+). Obre la carpeta del projecte a VS Code i, al terminal:

```sh
npm install
npm run dev
```

Obre al navegador l'adreça local que apareix al terminal. Per generar la versió de producció, executa `npm run build`; per provar-la localment, `npm run preview`. El nou `index.html` necessita Vite; no s'obre directament amb doble clic.

## Fitxers

- `src/App.vue`: component principal amb la plantilla i la lògica del xat.
- `src/main.js`: punt d'entrada de Vue.
- `src/data.js` i `src/audio.js`: textos, perfils i sons.
- `css/style.css`: disseny original.
- `index-anterior.html`, `js/` i `css/`: versió anterior funcional, que es pot obrir directament al navegador sense Vite.

La interfície comença en català, però també es pot canviar al castellà des d'accessibilitat. Les preferències es conserven al navegador; el nom i els missatges només duren la visita. Cada cinc missatges pots continuar o parar, i després de vint apareix una pregunta final. Les fonts de Google tenen una alternativa local si no hi ha connexió.

## API de pel·lícules (opcional)

A `src/data.js`, pots afegir una clau de TMDB a `ESC.TMDB_API_KEY` per fer servir títols en cartellera. Sense clau, s'utilitza la llista local. Una clau afegida al codi del client és visible per qualsevol persona que visiti la web.
