import { defaultPress, limits, normalize, record, validYear, type Deck, type Fortune, type Press } from '../press/model.ts'

const kind = 'new-year-fortune-press'
const storage = kind + '/draft/v1'

export function packProject(press: Press) {
  return JSON.stringify({ kind, version: 1, press: normalize(press) }, null, 2) + '\n'
}

export function unpackProject(source: string) {
  const envelope = record(JSON.parse(source))
  const input = record(envelope.press)
  if (envelope.kind !== kind || envelope.version !== 1 || !validYear(input.year) ||
      typeof input.title !== 'string' || !input.title.trim() ||
      !Array.isArray(input.decks) || !input.decks.length || input.decks.length > limits.decks) {
    throw new Error('Choose a Fortune Press project JSON file.')
  }
  for (const deck of input.decks.map(record)) {
    if (typeof deck.label !== 'string' || !deck.label.trim() || !Array.isArray(deck.cards) ||
        !deck.cards.length || deck.cards.length > limits.cards ||
        deck.cards.map(record).some(card => typeof card.title !== 'string' || !card.title.trim() ||
          typeof card.message !== 'string' || !card.message.trim())) {
      throw new Error('Each deck needs a name and at least one complete fortune.')
    }
  }
  return normalize(input)
}

export function readDraft() {
  try {
    const saved = localStorage.getItem(storage)
    if (saved) return unpackProject(saved)
  } catch {
    return defaultPress
  }
  return defaultPress
}

export function saveDraft(press: Press) {
  try { localStorage.setItem(storage, packProject(press)) } catch { /* The editor can work without browser storage. */ }
}

function id() {
  return Array.from(crypto.getRandomValues(new Uint32Array(2)), part => part.toString(36)).join('-')
}

export function newCard(): Fortune {
  return { id: 'fortune-' + id(), title: '', message: '', weight: 1, mark: 'star' }
}

export function newDeck(): Deck {
  return { id: 'deck-' + id(), label: 'New deck', cards: [newCard()] }
}
