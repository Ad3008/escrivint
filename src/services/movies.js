import config from '../data/config.json'

/**
 * API pública: TMDB (The Movie Database), llista de pel·lícules actualment en cartellera.
 * Necessita una clau gratuïta (VITE_TMDB_API_KEY). Sense clau, o si la xarxa falla, retorna null
 * i l'obra fa servir la llista de pel·lícules del JSON propi.
 *
 * Retorna { title, date } amb la data d'estrena en format AAAA-MM-DD.
 */
const KEY = import.meta.env.VITE_TMDB_API_KEY

export const moviesConfigured = Boolean(KEY)

export async function fetchRecentMovie(lang) {
  if (!KEY) return null
  const { region, pick } = config.tmdb
  const language = lang === 'es' ? 'es-ES' : 'ca-ES'
  const url =
    'https://api.themoviedb.org/3/movie/now_playing' +
    `?api_key=${encodeURIComponent(KEY)}&language=${language}&region=${region}&page=1`

  const ctrl = new AbortController()
  const timeout = setTimeout(() => ctrl.abort(), 4000)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const list = (json?.results ?? []).filter((m) => m.title && m.release_date).slice(0, pick)
    if (!list.length) return null
    const m = list[Math.floor(Math.random() * list.length)]
    return { title: String(m.title), date: String(m.release_date) }
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}
