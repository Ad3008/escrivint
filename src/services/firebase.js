/**
 * Firebase (Firestore), carregat sota demanda: si no hi ha configuració, l'obra fa servir el JSON local
 * i el SDK de Firebase ni tan sols es descarrega.
 *
 * Col·leccions de només lectura (vegeu firestore.rules i scripts/seed-firestore.mjs):
 *   perfils    { name, hue, order }
 *   missatges  documents "ca" i "es": { sugs: [...], t0: [...], t1: [...], t2: [...], t3: [...] }
 *              (Firestore no admet llistes de llistes, per això els 4 nivells són t0..t3)
 */
const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

export const fbConfigured = Boolean(cfg.apiKey && cfg.projectId && cfg.appId)

let ctxPromise = null
function getCtx() {
  if (!ctxPromise) {
    ctxPromise = (async () => {
      const [{ initializeApp }, fs] = await Promise.all([import('firebase/app'), import('firebase/firestore')])
      const app = initializeApp(cfg)
      return { db: fs.getFirestore(app), fs }
    })()
  }
  return ctxPromise
}

/** Retorna tots els documents d'una col·lecció com [{ id, ...camps }]. */
export async function fetchCollection(name) {
  const { db, fs } = await getCtx()
  const snap = await fs.getDocs(fs.collection(db, name))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}
