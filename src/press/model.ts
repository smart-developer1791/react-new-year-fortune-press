export const inks = {
  garnet: { label: 'Garnet & Gold', ink: '#6f2e36', accent: '#a46939', paper: '#fff2db', dark: '#32181d', light: '#eac18a' },
  evergreen: { label: 'Evergreen', ink: '#235649', accent: '#8b6733', paper: '#f5edd6', dark: '#162f28', light: '#e6cb8b' },
  cobalt: { label: 'Midnight Blue', ink: '#2c426e', accent: '#84604b', paper: '#f5eee4', dark: '#1e2740', light: '#e9c2a8' },
} as const

export const marks = {
  sun: 'Rising sun',
  star: 'North star',
  fir: 'Winter sprig',
  moon: 'Crescent moon',
  knot: 'Ribbon bow',
} as const

export type Ink = keyof typeof inks
export type Mark = keyof typeof marks
export type Fortune = { id: string; title: string; message: string; mark: Mark; weight: number }
export type Deck = { id: string; label: string; cards: Fortune[] }
export type Press = {
  title: string
  intro: string
  imprint: string
  year: number
  ink: Ink
  initialDeck: string
  allowName: boolean
  allowSound: boolean
  allowDownload: boolean
  decks: Deck[]
}

export const limits = {
  title: 60, intro: 132, imprint: 54, deckLabel: 22, cardTitle: 50, message: 220, name: 30,
  decks: 8, cards: 12, weight: 10,
} as const

const now = new Date()
export const defaultYear = now.getFullYear() + Number(now.getMonth() >= 6)

const base: Omit<Press, 'decks'> = {
  title: 'The New Year Fortune Press',
  intro: 'Choose a wish, turn the hand crank, and take a little good fortune into the new year.',
  imprint: 'With wishes for a bright new year',
  year: defaultYear,
  ink: 'garnet',
  initialDeck: '',
  allowName: true,
  allowSound: true,
  allowDownload: true,
}

function card(id: string, title: string, message: string, mark: Mark, weight = 1): Fortune {
  return { id, title, message, mark, weight }
}

const decks: Deck[] = [
  { id: 'beginnings', label: 'Beginnings', cards: [
    card('fresh-page', 'A fresh page', 'The first thing you make this year need only be small. Leave a little room around it. The next good idea will find you there.', 'sun', 3),
    card('open-window', 'An open window', 'Fresh air comes from an unexpected direction. When an ordinary day offers you a different turn, take it.', 'star', 2),
    card('seed-of-gold', 'A seed of gold', 'Plant one idea before you know what it will become. The work of beginning is enough for today.', 'fir'),
  ] },
  { id: 'courage', label: 'Courage', cards: [
    card('north-star', 'Your north star', 'One honest yes will carry you further than a dozen careful maybes. Keep it close when the road looks unfamiliar.', 'star', 3),
    card('first-step', 'The first step', 'The door you have walked past will be easier to open than you imagined. Put your hand on the handle.', 'sun', 2),
    card('bright-thread', 'A bright thread', 'Follow the thing you keep thinking about. A small thread of curiosity can lead through an entire winter.', 'knot'),
  ] },
  { id: 'connection', label: 'Connection', cards: [
    card('room-for-one-more', 'Room for one more', 'Make a little more space at the table. The stories you needed to hear may arrive with the last guest.', 'knot', 3),
    card('send-a-note', 'Send the note', 'Someone will be glad to hear you thought of them. A few ordinary words can become the best part of their day.', 'star', 2),
    card('shared-warmth', 'Shared warmth', 'A kindness you once offered has travelled further than you know. This year a little of it finds its way back.', 'fir'),
  ] },
  { id: 'stillness', label: 'Stillness', cards: [
    card('quiet-hours', 'The quiet hours', 'Keep one morning entirely to yourself. In the hush before the day begins, listen for what you actually want.', 'moon', 3),
    card('a-slower-winter', 'A slower winter', 'Let something take its natural time. Rest can be the part of the work that makes the rest possible.', 'fir', 2),
    card('soft-landing', 'A soft landing', 'Give the year a place to land. Let the last quiet evening turn your face gently toward the light.', 'sun'),
  ] },
]

export const defaultPress: Press = { ...base, decks }

export function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

export function cleanText(value: unknown, length: number, fallback = '') {
  if (typeof value !== 'string') return fallback
  return Array.from(value.replace(/\s+/gu, ' ').trim()).slice(0, length).join('') || fallback
}

export function validYear(year: unknown): year is number {
  return typeof year === 'number' && Number.isInteger(year) && year >= 2000 && year <= 2199
}

function isKey<T extends object>(table: T, key: unknown): key is keyof T {
  return typeof key === 'string' && Object.hasOwn(table, key)
}

function uniqueId(value: unknown, fallback: string, used: Set<string>) {
  let id = typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,59}$/i.test(value) ? value : fallback
  if (used.has(id)) id = fallback
  let suffix = 2
  while (used.has(id)) id = fallback + '-' + suffix++
  used.add(id)
  return id
}

function normalizeDecks(value: unknown): Deck[] {
  if (!Array.isArray(value)) return decks
  const deckIds = new Set<string>()
  const cardIds = new Set<string>()
  const result = value.slice(0, limits.decks).flatMap((rawDeck, index): Deck[] => {
    const deck = record(rawDeck)
    if (!Array.isArray(deck.cards)) return []
    const id = uniqueId(deck.id, 'deck-' + (index + 1), deckIds)
    const cards = deck.cards.slice(0, limits.cards).flatMap((rawCard, cardIndex): Fortune[] => {
      const item = record(rawCard)
      const title = cleanText(item.title, limits.cardTitle)
      const message = cleanText(item.message, limits.message)
      if (!title || !message) return []
      return [{
        id: uniqueId(item.id, 'card-' + (index + 1) + '-' + (cardIndex + 1), cardIds),
        title, message,
        mark: isKey(marks, item.mark) ? item.mark : 'star',
        weight: typeof item.weight === 'number' && Number.isFinite(item.weight)
          ? Math.max(1, Math.min(limits.weight, Math.round(item.weight))) : 1,
      }]
    })
    return cards.length ? [{ id, label: cleanText(deck.label, limits.deckLabel, 'Deck ' + (index + 1)), cards }] : []
  })
  return result.length ? result : decks
}

export function normalize(value: unknown): Press {
  const input = record(value)
  const available = normalizeDecks(input.decks)
  return {
    title: cleanText(input.title, limits.title, base.title),
    intro: typeof input.intro === 'string' ? cleanText(input.intro, limits.intro) : base.intro,
    imprint: typeof input.imprint === 'string' ? cleanText(input.imprint, limits.imprint) : base.imprint,
    year: validYear(input.year) ? input.year : base.year,
    ink: isKey(inks, input.ink) ? input.ink : base.ink,
    initialDeck: available.some(deck => deck.id === input.initialDeck) ? input.initialDeck as string : '',
    allowName: input.allowName !== false,
    allowSound: input.allowSound !== false,
    allowDownload: input.allowDownload !== false,
    decks: available,
  }
}

export function projectIssue(press: Press) {
  if (!validYear(press.year)) return 'Enter a year from 2000 to 2199 in Settings.'
  if (!press.title.trim()) return 'Give the press a title in Design.'
  if (press.decks.some(deck => !deck.label.trim())) return 'Name every deck before exporting.'
  if (press.decks.some(deck => deck.cards.some(item => !item.title.trim() || !item.message.trim()))) {
    return 'Give each fortune a title and a message before exporting.'
  }
  return ''
}

export type Selection = { deckId: string; deckLabel: string; card: Fortune }

export function selections(press: Press, deckId: string): Selection[] {
  return press.decks.filter(deck => !deckId || deck.id === deckId).flatMap(deck =>
    deck.cards.map(card => ({ deckId: deck.id, deckLabel: deck.label, card })),
  )
}
