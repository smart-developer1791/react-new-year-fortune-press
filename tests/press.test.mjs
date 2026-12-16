import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDrawBook } from '../src/press/draw.ts'
import { angleDelta, fullTurn, impression, paperOffset, phaseAt } from '../src/press/mechanics.ts'
import { defaultPress, defaultYear, limits, normalize, selections } from '../src/press/model.ts'
import { embedSnippet, testPage } from '../src/studio/export.ts'
import { packProject, unpackProject } from '../src/studio/project.ts'

test('draws each fortune once in a deck and avoids an adjacent repeat at a cycle boundary', () => {
  const pool = selections(defaultPress, 'beginnings')
  const book = createDrawBook(() => 0)
  const print = () => {
    const result = book.prepare('beginnings', pool)
    result.commit()
    return result.selection.card.id
  }
  const firstCycle = [print(), print(), print()]
  assert.equal(new Set(firstCycle).size, pool.length)
  assert.notEqual(print(), firstCycle.at(-1))

  const lastTicket = createDrawBook(() => .99).prepare('beginnings', pool)
  assert.equal(lastTicket.selection.card.id, pool.at(-1).card.id)
})

test('applies draw weights to the available fortunes and leaves cancelled proofs uncounted', () => {
  const pool = selections(defaultPress, 'beginnings')
  const first = createDrawBook(() => .49).prepare('beginnings', pool)
  const second = createDrawBook(() => .5).prepare('beginnings', pool)
  assert.equal(first.selection.card.id, 'fresh-page')
  assert.equal(second.selection.card.id, 'open-window')

  const book = createDrawBook(() => 0)
  const cancelled = book.prepare('beginnings', pool)
  const printed = book.prepare('beginnings', pool)
  assert.equal(printed.selection.card.id, cancelled.selection.card.id)
  printed.commit()
  assert.notEqual(book.prepare('beginnings', pool).selection.card.id, printed.selection.card.id)
  assert.equal(book.prepare('any', pool).selection.card.id, printed.selection.card.id)
  book.clear()
  assert.equal(book.prepare('beginnings', pool).selection.card.id, printed.selection.card.id)
})

test('normalizes malformed configuration and preserves unique stable IDs', () => {
  const fortune = { id: 'same-card', title: '  A  new year  ', message: 'A new beginning.', weight: 99, mark: '__proto__' }
  const settings = normalize({
    year: 2200,
    ink: 'toString',
    initialDeck: 'missing',
    allowSound: false,
    decks: [{ id: 'same-deck', cards: [fortune] }, { id: 'same-deck', cards: [fortune, { title: '' }] }],
  })
  const pool = selections(settings, '')
  assert.equal(settings.year, defaultYear)
  assert.equal(settings.ink, 'garnet')
  assert.equal(settings.initialDeck, '')
  assert.equal(settings.allowSound, false)
  assert.equal(new Set(settings.decks.map(deck => deck.id)).size, 2)
  assert.equal(new Set(pool.map(({ card }) => card.id)).size, 2)
  assert.equal(pool[0].card.title, 'A new year')
  assert.equal(pool[0].card.weight, limits.weight)
  assert.equal(pool[0].card.mark, 'star')
  assert.deepEqual(normalize(settings), settings)
})

test('keeps the paper motion continuous at impression and the crank continuous across the angle seam', () => {
  assert.ok(Math.abs(angleDelta(Math.PI - .04, -Math.PI + .03) - .07) < 1e-10)
  assert.ok(Math.abs(angleDelta(-Math.PI + .03, Math.PI - .04) + .07) < 1e-10)
  assert.equal(angleDelta(0, fullTurn), 0)
  assert.deepEqual([0, .1, .4, impression, 1].map(phaseAt), ['ready', 'inking', 'pressing', 'feeding', 'printed'])
  assert.equal(paperOffset(impression), -72)
  assert.ok(Math.abs(paperOffset(impression - .0001) - paperOffset(impression + .0001)) < .001)
  assert.ok(paperOffset(0) === 0 && paperOffset(1) === 0)
})

test('round-trips an editable project and checks its format on import', () => {
  assert.deepEqual(unpackProject(packProject(defaultPress)), defaultPress)
  assert.throws(() => unpackProject('{}'), /project JSON/)
  const malformed = JSON.parse(packProject(defaultPress))
  malformed.press.decks[0].cards[0].message = ''
  assert.throws(() => unpackProject(JSON.stringify(malformed)), /complete fortune/)
})

test('builds a path-safe embed snippet and an offline test document', () => {
  assert.match(embedSnippet('/assets/new-year-fortune.js?v=1&edition=2027', 'winter-press'),
    /src="\/assets\/new-year-fortune.js\?v=1&amp;edition=2027" data-target="#winter-press"/)
  assert.throws(() => embedSnippet('/assets/widget.js', 'id with spaces'), /element ID/)
  assert.throws(() => embedSnippet('ftp://example.com/press.js', 'widget'), /HTTP/)
  assert.match(testPage('console.log("print")'), /<script data-target="#press-mount">console.log\("print"\)<\/script>/)
})
