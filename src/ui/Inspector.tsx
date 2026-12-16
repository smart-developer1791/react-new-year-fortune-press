import { useState } from 'react'
import { Layers3, Palette, Plus, Printer, SlidersHorizontal, Trash2 } from 'lucide-react'
import { inks, limits, marks, projectIssue, type Deck, type Fortune, type Mark, type Press } from '../press/model'
import { newCard, newDeck } from '../studio/project'

type Props = { press: Press; change: (press: Press) => void; proof: (deck: string, card: string) => void }
const sections = [
  { key: 'decks', label: 'Decks', Icon: Layers3 },
  { key: 'design', label: 'Design', Icon: Palette },
  { key: 'settings', label: 'Settings', Icon: SlidersHorizontal },
] as const

function Decks({ press, change, proof }: Props) {
  const [deckId, setDeckId] = useState(press.decks[0].id)
  const [cardId, setCardId] = useState(press.decks[0].cards[0].id)
  const deck = press.decks.find(item => item.id === deckId) ?? press.decks[0]
  const item = deck.cards.find(card => card.id === cardId) ?? deck.cards[0]
  const index = deck.cards.indexOf(item)
  const total = deck.cards.reduce((sum, item) => sum + item.weight, 0)

  function updateDeck(patch: Partial<Deck>) {
    change({ ...press, decks: press.decks.map(item => item.id === deck.id ? { ...item, ...patch } : item) })
  }

  function updateCard(item: Fortune, patch: Partial<Fortune>) {
    updateDeck({ cards: deck.cards.map(card => card.id === item.id ? { ...card, ...patch } : card) })
  }

  function addDeck() {
    const item = newDeck()
    change({ ...press, decks: [...press.decks, item] })
    setDeckId(item.id)
    setCardId(item.cards[0].id)
  }

  function removeDeck() {
    const remaining = press.decks.filter(item => item.id !== deck.id)
    if (!remaining.length) return
    change({ ...press, decks: remaining, initialDeck: press.initialDeck === deck.id ? '' : press.initialDeck })
    setDeckId(remaining[0].id)
    setCardId(remaining[0].cards[0].id)
  }

  function addCard() {
    const item = newCard()
    updateDeck({ cards: [...deck.cards, item] })
    setCardId(item.id)
  }

  return <section className="settings-body">
    <div className="section-title">
      <h2>Fortune decks</h2>
      <button className="button small" onClick={addDeck} disabled={press.decks.length >= limits.decks}>
        <Plus size={16} aria-hidden="true" /> Deck
      </button>
    </div>
    <div className="deck-tools">
      <label className="label">Editing deck
      <select value={deck.id} onChange={event => {
        const next = press.decks.find(item => item.id === event.target.value)!
        setDeckId(next.id)
        setCardId(next.cards[0].id)
      }}>
        {press.decks.map(item => <option key={item.id} value={item.id}>{item.label || 'Untitled deck'}</option>)}
      </select>
      </label>
      <div className="label-with-action">
      <label className="label">Deck name
        <input value={deck.label} maxLength={limits.deckLabel} onChange={event => updateDeck({ label: event.target.value })} />
      </label>
      <button className="icon-button" disabled={press.decks.length <= 1} type="button" onClick={removeDeck} aria-label="Remove deck">
        <Trash2 size={16} aria-hidden="true" />
      </button>
      </div>
    </div>
    <div className="deck-spread">
      <div className="fortunes" aria-label="Fortunes in the selected deck">
        {deck.cards.map((card, position) => <button type="button" className="fortune-toggle" key={card.id}
          aria-pressed={card.id === item.id} onClick={() => setCardId(card.id)}>
          <span>{card.title || 'Untitled fortune ' + (position + 1)}</span>
          <span className="fortune-weight" aria-label={'Draw weight ' + card.weight}>{card.weight}</span>
        </button>)}
        <button className="button add-fortune" type="button" disabled={deck.cards.length >= limits.cards} onClick={addCard}>
          <Plus size={16} aria-hidden="true" /> Add fortune
        </button>
      </div>
      <article className="fortune">
          <div className="fortune-fields">
            <label className="label">Fortune title
              <input value={item.title} maxLength={limits.cardTitle}
                onChange={event => updateCard(item, { title: event.target.value })} />
            </label>
            <label className="label">Message
              <textarea rows={4} value={item.message} maxLength={limits.message}
                onChange={event => updateCard(item, { message: event.target.value })} />
            </label>
            <label className="label">Printed seal
              <select value={item.mark} onChange={event => updateCard(item, { mark: event.target.value as Mark })}>
                {Object.entries(marks).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
              </select>
            </label>
            <label className="weight label">
              <span>Draw weight <output>{item.weight} of {total}</output></span>
              <input type="range" min={1} max={limits.weight} value={item.weight}
                onChange={event => updateCard(item, { weight: Number(event.target.value) })} />
            </label>
            <div className="fortune-actions">
              <button className="button small" type="button" disabled={!!projectIssue(press)} onClick={() => proof(deck.id, item.id)}>
                <Printer size={16} aria-hidden="true" /> Print proof
              </button>
              <button className="icon-button" aria-label="Remove fortune" type="button" disabled={deck.cards.length <= 1}
                onClick={() => {
                  updateDeck({ cards: deck.cards.filter(card => card.id !== item.id) })
                  setCardId(deck.cards[index === 0 ? 1 : index - 1].id)
                }}>
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
      </article>
    </div>
  </section>
}

function Design({ press, change }: Props) {
  return <section className="settings-body">
    <h2>Print design</h2>
    <label className="label">Press title
      <input value={press.title} maxLength={limits.title} onChange={event => change({ ...press, title: event.target.value })} />
    </label>
    <label className="label">Invitation
      <textarea rows={3} value={press.intro} maxLength={limits.intro} onChange={event => change({ ...press, intro: event.target.value })} />
    </label>
    <label className="label">Card imprint
      <input value={press.imprint} maxLength={limits.imprint} onChange={event => change({ ...press, imprint: event.target.value })} />
    </label>
    <fieldset className="palette-list">
      <legend>Ink palette</legend>
      {Object.entries(inks).map(([key, palette]) => <button type="button" key={key} className="palette-button"
        aria-pressed={key === press.ink} onClick={() => change({ ...press, ink: key as Press['ink'] })}>
        <span className="ink-preview" style={{ backgroundColor: palette.ink, borderColor: palette.paper }} aria-hidden="true" />
        {palette.label}
      </button>)}
    </fieldset>
  </section>
}

const visitorOptions = [
  { key: 'allowName', title: 'Dedication field', description: 'Let visitors add a name to their print.' },
  { key: 'allowDownload', title: 'PNG download', description: 'Let visitors keep a 960 × 1200 image.' },
  { key: 'allowSound', title: 'Sound control', description: 'Offer a switch for the mechanical sounds.' },
] as const

function Settings({ press, change }: Props) {
  return <section className="settings-body">
    <h2>Visitor settings</h2>
    <label className="label">New Year edition
      <input type="number" min={2000} max={2199} value={Number.isFinite(press.year) ? press.year : ''}
        onChange={event => change({ ...press, year: event.target.valueAsNumber })} />
    </label>
    <label className="label">Starting deck
      <select value={press.initialDeck} onChange={event => change({ ...press, initialDeck: event.target.value })}>
        <option value="">Any wish</option>
        {press.decks.map(deck => <option key={deck.id} value={deck.id}>{deck.label}</option>)}
      </select>
    </label>
    <div className="visitor-options">
      {visitorOptions.map(({ key, title, description }) => <label key={key} className="check-option">
        <span><strong>{title}</strong><small>{description}</small></span>
        <input type="checkbox" checked={press[key]} onChange={event => change({ ...press, [key]: event.target.checked })} />
      </label>)}
    </div>
  </section>
}

export function Inspector(props: Props) {
  const [section, setSection] = useState<typeof sections[number]['key']>('decks')
  return <aside className="inspector" aria-label="Press editor">
    <nav className="inspector-nav" aria-label="Editor sections">
      {sections.map(({ key, label, Icon }) => <button key={key} type="button" aria-pressed={section === key}
        onClick={() => setSection(key)}>
        <Icon size={16} aria-hidden="true" /> {label}
      </button>)}
    </nav>
    {section === 'decks' && <Decks {...props} />}
    {section === 'design' && <Design {...props} />}
    {section === 'settings' && <Settings {...props} />}
  </aside>
}
