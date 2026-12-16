import { mountPress } from './widget'

const instance = Symbol.for('new-year-fortune/instance')
type Target = HTMLElement & { [instance]?: { element: HTMLElement; widget: ReturnType<typeof mountPress> } }

export function start(config?: unknown) {
  const script = document.currentScript
  if (!(script instanceof HTMLScriptElement)) return

  function attach(source: HTMLScriptElement) {
    let target: HTMLElement | null
    if (source.dataset.target) {
      try { target = document.querySelector<HTMLElement>(source.dataset.target) } catch { return }
      if (!(target instanceof HTMLElement)) return
    } else {
      target = document.createElement('div')
      if (document.body.contains(source)) source.before(target)
      else document.body.append(target)
    }

    const host = target as Target
    const prior = host[instance]
    prior?.widget.destroy()
    prior?.element.remove()
    const element = document.createElement('div')
    host.append(element)
    host[instance] = { element, widget: mountPress(element, config, source.nonce) }
  }

  if (document.body) attach(script)
  else window.addEventListener('DOMContentLoaded', () => attach(script), { once: true })
}
