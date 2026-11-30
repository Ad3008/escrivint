/* Escrivint… · aplicació Vue 3 (build global, sense compilació).
   Estat reactiu: prefs (preferències), S (estat de la visita) i bubbles (missatges a pantalla).
   La plantilla és a index.html (dins de #root). */
(function () {
  const { createApp, reactive, ref, watch, nextTick } = Vue;
  const { T, PROFILES, FILMS } = ESC;

  /* ---------- Utilitats ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const lsGet = (k, d) => { try { const v = localStorage.getItem('esc_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem('esc_' + k, JSON.stringify(v)); } catch (e) {} };

  createApp({
    setup() {
      /* ---------- Preferències (només comoditat; el nom no es guarda mai) ---------- */
      // La versió anterior guardava el volum entre 0 i 1; el control Vue usa 0–100.
      const savedVolume = lsGet('vol', null);
      const volume = savedVolume === null ? 60 : (savedVolume > 0 && savedVolume <= 1 ? savedVolume * 100 : savedVolume);
      const prefs = reactive({
        lang: lsGet('lang', (navigator.language || '').slice(0, 2) === 'es' ? 'es' : 'ca'),
        scale: lsGet('scale', 1),
        vol: Math.max(0, Math.min(100, volume)), 
        mute: lsGet('mute', false),
        tts: lsGet('tts', false),
        calm: lsGet('calm', !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches))
      });
      watch(prefs, (p) => { Object.keys(p).forEach((k) => lsSet(k, p[k])); }, { deep: true });
      watch(() => prefs.scale, (v) => document.documentElement.style.setProperty('--scale', v), { immediate: true });
      watch(() => prefs.calm, (v) => document.documentElement.classList.toggle('calm', !!v), { immediate: true });

      function t(key, vars) {
        let s = T[prefs.lang][key] != null ? T[prefs.lang][key] : key;
        if (vars) for (const x in vars) s = s.replace('{' + x + '}', vars[x]);
        return s;
      }

      /* ---------- Estat temporal de la visita (desapareix en reiniciar) ---------- */
      // phase: name → chat → fading → empty → final
      const S = reactive({ phase: 'name', name: '', sent: 0, locked: false, film: '' });
      const bubbles = ref([]);
      const draft = ref('');
      const nameInput = ref('');
      const sugs = ref([]);
      const sugsVisible = ref(false);
      const voidOn = ref(false), finalOn = ref(false), againOn = ref(false);
      const liveText = ref('');

      const area = ref(null), msgInput = ref(null), nameIn = ref(null);
      const dName = ref(null), dCont = ref(null), dRef = ref(null), dInfo = ref(null), dSet = ref(null);

      watch(() => prefs.lang, (v) => { document.documentElement.lang = v; if (sugsVisible.value) refreshSugs(); }, { immediate: true });

      let uid = 0, rects = [], timers = [], usedLines = {}, visitId = 0;

      function later(fn, ms) {
        const id = setTimeout(() => { timers = timers.filter((x) => x !== id); fn(); }, ms);
        timers.push(id);
        return id;
      }
      function clearTimers() { timers.forEach(clearTimeout); timers = []; }

      /* ---------- So i veu ---------- */
      function blip(f1, f2, level) { if (!prefs.mute) ESC.sound.blip(prefs.vol / 100, f1, f2, level); }
      function speak(text, force) { if (prefs.tts) ESC.speak(prefs.lang, text, force); }
      function announce(text) {
        if (prefs.tts) return; // si llegeix el navegador en veu alta, no dupliquem amb el lector de pantalla
        liveText.value = '';
        later(() => { liveText.value = text; }, 30);
      }

      /* ---------- Finestres ---------- */
      function open(d) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }

      /* ---------- Bafarades en posicions aleatòries ---------- */
      // Prova 40 posicions i es queda la que menys en tapa d'altres. Es guarda com a fracció de l'espai lliure,
      // així la posició s'adapta si canvia la mida de la finestra i mai surt dels límits.
      function placeBubble(el, b) {
        const A = area.value.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
        const mx = Math.max(0, A.width - w), my = Math.max(0, A.height - h);
        let best = null, bestScore = Infinity;
        for (let i = 0; i < 40; i++) {
          const x = Math.random(), y = Math.random();
          const r = { l: x * mx, t: y * my, r: x * mx + w, b: y * my + h };
          let s = 0;
          for (const q of rects) {
            const ox = Math.min(r.r, q.r) - Math.max(r.l, q.l), oy = Math.min(r.b, q.b) - Math.max(r.t, q.t);
            if (ox > 0 && oy > 0) s += ox * oy;
          }
          if (s < bestScore) { bestScore = s; best = { x, y, r }; }
          if (s === 0) break;
        }
        rects.push(best.r);
        b.left = 'calc((100% - ' + w + 'px) * ' + best.x.toFixed(4) + ')';
        b.top = 'calc((100% - ' + h + 'px) * ' + best.y.toFixed(4) + ')';
        b.placed = true;
      }

      function bubbleStyle(b) {
        return {
          '--rot': b.rot + 'deg', '--h': b.hue, fontSize: b.size + 'rem',
          left: b.left, top: b.top, visibility: b.placed ? 'visible' : 'hidden',
          '--dx': b.dx + 'px', '--dy': b.dy + 'px', '--vt': b.vt + 's'
        };
      }

      function addBubble(text, who, hue, mine) {
        const b = reactive({
          id: ++uid, text, who, hue, mine,
          shape: 'w' + (1 + Math.floor(Math.random() * 3)),
          rot: rand(-3, 3).toFixed(1), size: rand(0.88, 1.3).toFixed(2),
          left: '0px', top: '0px', placed: false, vanish: false, dx: 0, dy: 0, vt: 1.8
        });
        bubbles.value.push(b);
        nextTick(() => {
          const el = area.value && area.value.querySelector('[data-id="' + b.id + '"]');
          if (el) placeBubble(el, b);
        });
        if (!mine) blip(rand(620, 880), rand(900, 1200), 1);
      }

      /* ---------- Suggeriments de resposta ---------- */
      function refreshSugs() { sugs.value = shuffle(T[prefs.lang].sugs).slice(0, 3); }
      function showSugs() {
        if (S.phase !== 'chat' || S.locked) return;
        if (!sugsVisible.value) { refreshSugs(); sugsVisible.value = true; }
      }
      function hideSugs() { sugsVisible.value = false; }
      function onFocusOut(e) { if (!e.currentTarget.contains(e.relatedTarget)) hideSugs(); }
      function pickSug(s) {
        draft.value = s;
        const el = msgInput.value; el.focus();
        nextTick(() => el.setSelectionRange(s.length, s.length));
      }

      /* ---------- Enviament i respostes del sistema ---------- */
      function pickLine(tier) {
        const pool = T[prefs.lang].tiers[tier], key = prefs.lang + tier;
        const used = usedLines[key] || (usedLines[key] = []);
        let free = pool.filter((l) => used.indexOf(l) < 0);
        if (!free.length) { used.length = 0; free = pool; }
        const line = free[Math.floor(Math.random() * free.length)];
        used.push(line);
        return line.replace('{nom}', S.name).replace('{peli}', S.film);
      }
      function reply(tier, delay, profile) {
        later(() => {
          if (S.phase !== 'chat') return;
          const text = pickLine(tier);
          addBubble(text, profile[0], profile[1], false);
          speak(profile[0] + ': ' + text);
          announce(profile[0] + ': ' + text);
        }, delay);
      }

      function send() {
        const text = draft.value.trim();
        if (!text || S.locked || S.phase !== 'chat') return;
        draft.value = '';
        ESC.sound.unlock();
        S.sent++;
        addBubble(text, S.name, 210, true);
        blip(330, 440, 0.7);

        const tier = Math.min(3, Math.floor((S.sent - 1) / 5));
        const who = shuffle(PROFILES).slice(0, 3);
        reply(tier, 700, who[0]);
        reply(tier, 1600, who[1]);
        if (tier >= 2) reply(tier, 2300, who[2]);

        if (S.sent % 5 === 0) {
          // cada 5 missatges: la interacció s'atura i surt el pop-up (a 20, la frase reflexiva)
          S.locked = true; hideSugs();
          later(() => {
            if (S.sent >= 20) { open(dRef.value); speak(t('refText'), true); }
            else { open(dCont.value); speak(t('contTitle'), true); }
          }, tier >= 2 ? 3300 : 2600);
        } else {
          refreshSugs();
        }
      }

      /* ---------- Pantalla 1: nom ---------- */
      async function loadFilm() {
        // Una resposta de xarxa d'una visita anterior no ha de modificar la següent.
        const currentVisit = visitId;
        // Aleatori de la llista local; si hi ha clau de TMDB, es mira la cartellera real.
        S.film = FILMS[Math.floor(Math.random() * FILMS.length)];
        if (!ESC.TMDB_API_KEY) return;
        try {
          const lang = prefs.lang === 'es' ? 'es-ES' : 'ca-ES';
          const r = await fetch('https://api.themoviedb.org/3/movie/now_playing?language=' + lang + '&api_key=' + encodeURIComponent(ESC.TMDB_API_KEY));
          const data = await r.json();
          const titles = (data.results || []).map((m) => m.title).filter(Boolean);
          if (titles.length && currentVisit === visitId) S.film = titles[Math.floor(Math.random() * titles.length)];
        } catch (e) { /* es queda la pel·lícula de la llista local */ }
      }
      function submitName() {
        if (!nameInput.value) return;
        S.name = nameInput.value;
        S.phase = 'chat';
        ESC.sound.unlock();
        loadFilm();
        dName.value.close();
        later(() => msgInput.value && msgInput.value.focus(), 150);
      }

      /* ---------- Pantalla 5: continuar o parar ---------- */
      function continueWriting() {
        dCont.value.close();
        S.locked = false;
        msgInput.value.focus();
      }
      function stopWriting(dlg) { dlg.close(); startFade(); }

      /* ---------- Desaparició progressiva, silenci i frase final ---------- */
      function startFade() {
        S.phase = 'fading'; S.locked = true; hideSugs();
        if (msgInput.value) msgInput.value.blur();
        const list = shuffle(bubbles.value.slice());
        const total = list.length, step = Math.min(300, 14000 / Math.max(total, 1));
        let remaining = total;
        if (!total) return toVoid();
        list.forEach((b, i) => {
          later(() => {
            ESC.sound.fade = Math.max(0, remaining / total); // el so de les notificacions es va apagant
            b.dx = Math.round(rand(-60, 60)); b.dy = Math.round(rand(-90, -20)); b.vt = rand(1.4, 2.4).toFixed(1);
            b.vanish = true;
            blip(rand(300, 420), rand(240, 320), 0.8);
            later(() => {
              bubbles.value = bubbles.value.filter((x) => x.id !== b.id);
              remaining--;
              if (remaining === 0) { ESC.sound.fade = 0; toVoid(); }
            }, prefs.calm ? 750 : 2500);
          }, 400 + i * step + rand(0, step * 0.5));
        });
      }
      function toVoid() {
        S.phase = 'empty';
        later(() => { voidOn.value = true; }, 300);                                  // pantalla buida
        later(() => { S.phase = 'final'; finalOn.value = true; speak(t('final'), true); }, 6500); // frase final
        later(() => { againOn.value = true; }, 15500);                               // opció de reiniciar
      }

      /* ---------- Reiniciar: s'esborren totes les dades temporals ---------- */
      function restart() {
        clearTimers(); ESC.stopSpeaking(); visitId++;
        liveText.value = '';
        [dCont.value, dRef.value].forEach((d) => d.open && d.close());
        bubbles.value = []; rects = []; usedLines = {};
        voidOn.value = false; finalOn.value = false; againOn.value = false;
        Object.assign(S, { phase: 'name', name: '', sent: 0, locked: false, film: '' });
        ESC.sound.fade = 1;
        draft.value = ''; nameInput.value = ''; hideSugs();
        open(dName.value);
        later(() => nameIn.value && nameIn.value.focus(), 100);
      }

      /* ---------- Inici ---------- */
      nextTick(() => { open(dName.value); setTimeout(() => nameIn.value && nameIn.value.focus(), 100); });

      return {
        prefs, S, bubbles, draft, nameInput, sugs, sugsVisible, voidOn, finalOn, againOn, liveText,
        area, msgInput, nameIn, dName, dCont, dRef, dInfo, dSet,
        t, blip, speak, open, bubbleStyle, showSugs, onFocusOut, pickSug, send, submitName,
        continueWriting, stopWriting, restart
      };
    }
  }).mount('#root');
})();
