/**
 * Puja els perfils i els missatges de src/data/*.json a Firestore (col·leccions "perfils" i "missatges").
 *
 * Ús:
 *   1. Descarrega una clau de compte de servei: Firebase Console > Configuració del projecte > Comptes de servei.
 *   2. GOOGLE_APPLICATION_CREDENTIALS=/ruta/a/clau.json npm run seed
 *
 * El projecte s'agafa de .firebaserc (o de la variable FIREBASE_PROJECT_ID).
 * La clau de compte de servei és secreta: no la pugis mai al repositori.
 */
import { readFileSync } from 'node:fs'
import { initializeApp, applicationDefault } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const contacts = read('../src/data/contacts.json')
const messages = read('../src/data/messages.json')

const projectId = process.env.FIREBASE_PROJECT_ID || read('../.firebaserc').projects.default
if (!projectId || projectId.startsWith('REPLACE')) {
  console.error('Falta l\'identificador del projecte: edita .firebaserc o defineix FIREBASE_PROJECT_ID.')
  process.exit(1)
}

initializeApp({ credential: applicationDefault(), projectId })
const db = getFirestore()
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const batch = db.batch()
contacts.profiles.forEach((p, i) => {
  batch.set(db.collection('perfils').doc(slug(p.name)), { name: p.name, hue: p.hue, order: i })
})
for (const lang of Object.keys(messages)) {
  const { sugs, tiers } = messages[lang]
  // Firestore no admet llistes de llistes: cada nivell és un camp (t0..t3).
  batch.set(db.collection('missatges').doc(lang), { sugs, ...Object.fromEntries(tiers.map((t, i) => [`t${i}`, t])) })
}
await batch.commit()
console.log(`Fet: ${contacts.profiles.length} perfils i ${Object.keys(messages).length} idiomes pujats a ${projectId}.`)
