import type { Selection } from './model.ts'

type Bag = { seen: Set<string>; last?: string }

export function createDrawBook(random = Math.random) {
  const bags = new Map<string, Bag>()

  return {
    prepare(key: string, pool: Selection[]) {
      if (!pool.length) return undefined
      const bag = bags.get(key) ?? { seen: new Set<string>() }
      const unseen = pool.filter(({ card }) => !bag.seen.has(card.id))
      const fresh = unseen.length === 0
      const eligible = fresh && pool.length > 1 ? pool.filter(({ card }) => card.id !== bag.last) : fresh ? pool : unseen
      let ticket = random() * eligible.reduce((sum, { card }) => sum + card.weight, 0)
      const selection = eligible.find(({ card }) => {
        ticket -= card.weight
        return ticket < 0
      }) ?? eligible[eligible.length - 1]

      return {
        selection,
        commit() {
          if (fresh) bag.seen.clear()
          bag.seen.add(selection.card.id)
          bag.last = selection.card.id
          bags.set(key, bag)
        },
      }
    },
    clear() { bags.clear() },
  }
}
