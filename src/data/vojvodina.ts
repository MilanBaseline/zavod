/**
 * Small base of towns in Vojvodina (every municipality seat plus a few larger
 * places) with field blood-donation actions in the coming weeks.
 * PLACEHOLDER data: every action is at the local "Dom zdravlja", times are
 * round working hours and dates are spread over the next three weeks.
 */

export type DonationEvent = { city: string; place: string; time: string; date: Date }

const HOURS = ['08:00 – 12:00', '09:00 – 13:00', '08:00 – 11:00', '09:00 – 12:00', '10:00 – 13:00', '08:00 – 13:00', '10:00 – 14:00']

const CITIES = [
  'Ada', 'Alibunar', 'Apatin', 'Bač', 'Bačka Palanka', 'Bačka Topola', 'Bački Petrovac', 'Bečej', 'Bela Crkva', 'Beočin',
  'Čoka', 'Futog', 'Inđija', 'Irig', 'Kanjiža', 'Kikinda', 'Kovačica', 'Kovin', 'Kula', 'Mali Iđoš',
  'Novi Bečej', 'Novi Kneževac', 'Novi Sad', 'Nova Crnja', 'Odžaci', 'Opovo', 'Pančevo', 'Pećinci', 'Petrovaradin', 'Plandište',
  'Ruma', 'Sečanj', 'Senta', 'Šid', 'Sombor', 'Sremska Mitrovica', 'Sremski Karlovci', 'Srbobran', 'Stara Pazova', 'Subotica',
  'Temerin', 'Titel', 'Vrbas', 'Vršac', 'Žabalj', 'Žitište', 'Zrenjanin',
]

export const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAJ', 'JUN', 'JUL', 'AVG', 'SEP', 'OKT', 'NOV', 'DEC']

const hash = (s: string) => {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

/** lower-case and strip diacritics, so "sid" finds Šid and "indjija" finds Inđija */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()

const today = new Date()
today.setHours(0, 0, 0, 0)

/** one action per town, with a stable "random" date (next 3 weeks) and time, sorted by date */
export const EVENTS: DonationEvent[] = CITIES.map((city) => {
  const h = hash(city)
  const date = new Date(today)
  date.setDate(today.getDate() + 1 + (h % 21))
  return { city, place: 'Dom zdravlja', time: HOURS[(h >>> 5) % HOURS.length], date }
}).sort((a, b) => a.date.getTime() - b.date.getTime() || a.city.localeCompare(b.city, 'sr'))

/** towns whose name starts with the query come first, then towns that contain it */
export function searchEvents(query: string): DonationEvent[] {
  const q = fold(query)
  if (!q) return EVENTS
  const starts = EVENTS.filter((e) => fold(e.city).startsWith(q))
  const contains = EVENTS.filter((e) => !fold(e.city).startsWith(q) && fold(e.city).includes(q))
  return [...starts, ...contains]
}
