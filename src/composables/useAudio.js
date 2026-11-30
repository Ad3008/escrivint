import { usePrefs } from '../stores/prefs'
import { useSession } from '../stores/session'

let ac = null

/** So de notificació amb WebAudio. Només s'inicia després d'una interacció de la persona. */
export function useAudio() {
  const prefs = usePrefs()
  const session = useSession()

  function ctx() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)()
      } catch {
        ac = null
      }
    }
    if (ac && ac.state === 'suspended') {
      try {
        ac.resume()
      } catch {
        /* res */
      }
    }
    return ac
  }

  function blip(f1, f2, level = 1, withFade = true) {
    if (prefs.mute) return
    const v = prefs.vol * level * (withFade ? session.fadeLevel : 1)
    if (v < 0.01) return
    const a = ctx()
    if (!a) return
    try {
      const now = a.currentTime
      const g = a.createGain()
      g.gain.setValueAtTime(0.0001, now)
      g.gain.linearRampToValueAtTime(0.2 * v, now + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3)
      g.connect(a.destination)
      ;[[f1, 0], [f2, 0.09]].forEach(([f, delay]) => {
        const o = a.createOscillator()
        o.type = 'sine'
        o.frequency.value = f
        o.connect(g)
        o.start(now + delay)
        o.stop(now + delay + 0.2)
      })
    } catch {
      /* res */
    }
  }

  return { blip, resume: ctx }
}
