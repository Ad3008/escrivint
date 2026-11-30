/* So de les notificacions (WebAudio) i lectura en veu alta (SpeechSynthesis).
   El so només s'activa després d'una interacció de l'usuari (norma dels navegadors). */
import ESC from './data.js';

ESC.sound = {
  ctx: null,
  fade: 1, // 1 = volum ple, 0 = silenci (baixa durant la desaparició dels missatges)

  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) {} }
    return this.ctx;
  },

  // volume: 0..1 (preferència de l'usuari); level: factor propi del so
  blip(volume, f1, f2, level) {
    const v = volume * (level == null ? 1 : level) * this.fade;
    if (v < 0.01) return;
    const a = this.unlock();
    if (!a) return;
    try {
      const now = a.currentTime, g = a.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.2 * v, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      g.connect(a.destination);
      [[f1, 0], [f2, 0.09]].forEach(([f, d]) => {
        const o = a.createOscillator();
        o.type = 'sine'; o.frequency.value = f; o.connect(g);
        o.start(now + d); o.stop(now + d + 0.2);
      });
    } catch (e) {}
  }
};

ESC.speak = function (lang, text, force) {
  if (!('speechSynthesis' in window)) return;
  try {
    if (!force && speechSynthesis.pending) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'es' ? 'es-ES' : 'ca-ES';
    speechSynthesis.speak(u);
  } catch (e) {}
};

ESC.stopSpeaking = function () {
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
};

export default ESC;
