import { createDrawBook } from './draw'
import { angleDelta, clamp, fullTurn, impression, paperOffset, phaseAt, turnDuration, type Phase } from './mechanics'
import { cleanText, inks, limits, normalize, selections, type Selection } from './model'
import photoUrl from './letterpress.webp?inline'
import { createPressSound } from './sound'
import { loadPrintFace, paintTicket, type Print } from './ticket'
import { pressStyles } from './styles'

const phaseText: Record<Phase, string> = {
  ready: 'Ready to print', inking: 'Inking the plate', pressing: 'Making the impression',
  feeding: 'Feeding the paper', printed: 'Print ready',
}

const markup = `
  <section class="press" aria-label="New Year fortune press">
    <header class="press-header">
      <div><h2></h2><p></p></div>
      <div class="edition" aria-hidden="true"><small>EDITION</small><strong></strong></div>
    </header>
    <div class="wishes" role="group" aria-label="Choose a wish"></div>
    <div class="stage">
      <div class="station">
        <img class="station-photo" alt="" width="960" height="640" decoding="async">
        <div class="drive">
          <button type="button" class="crank" aria-label="Turn hand crank" aria-describedby="press-instructions">
            <span class="rotor" aria-hidden="true"></span>
          </button>
          <div class="drive-text"><strong>Hand crank</strong><span id="press-instructions">Drag clockwise or press Enter.</span></div>
          <button type="button" class="sound-toggle" aria-pressed="false">Sound off</button>
        </div>
      </div>
      <div class="tray">
        <div class="machine-status" aria-hidden="true"></div>
        <div class="paper-slot">
          <canvas class="ticket" role="img"></canvas>
        </div>
      </div>
    </div>
    <div class="press-controls">
      <label class="name-field"><span class="name-label">Dedication <span>(optional)</span></span><input type="text" name="dedication" autocomplete="off" placeholder="A name for the print"></label>
      <button class="print-button" type="button">Print fortune</button>
      <button class="save-button" type="button" disabled>Save PNG</button>
    </div>
    <article class="reading" aria-label="Printed fortune" hidden>
      <h3></h3>
      <p></p>
    </article>
    <p class="sr" role="status" aria-live="polite"></p>
  </section>
`

type Job = { print: Print; commit?: () => void }
type Drag = { id: number; x: number; y: number; moved: boolean; angle?: number }

export function mountPress(container: HTMLElement, input?: unknown, nonce?: string) {
  const lifecycle = new AbortController()
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const sound = createPressSound()
  const draws = createDrawBook()
  const root = container.shadowRoot ?? container.attachShadow({ mode: 'open' })
  const stylesheet = document.createElement('style')
  if (nonce) stylesheet.nonce = nonce
  stylesheet.textContent = pressStyles
  const template = document.createElement('template')
  template.innerHTML = markup
  root.replaceChildren(stylesheet, template.content)
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const press = find<HTMLElement>('.press')
  const header = find<HTMLElement>('h2')
  const intro = find<HTMLElement>('.press-header p')
  const edition = find<HTMLElement>('.edition strong')
  const wishes = find<HTMLElement>('.wishes')
  const stage = find<HTMLElement>('.stage')
  const crank = find<HTMLButtonElement>('.crank')
  const soundToggle = find<HTMLButtonElement>('.sound-toggle')
  const phaseLabel = find<HTMLElement>('.machine-status')
  const canvas = find<HTMLCanvasElement>('.ticket')
  const nameField = find<HTMLLabelElement>('.name-field')
  const name = find<HTMLInputElement>('input')
  const printButton = find<HTMLButtonElement>('.print-button')
  const saveButton = find<HTMLButtonElement>('.save-button')
  const reading = find<HTMLElement>('.reading')
  const readingTitle = find<HTMLElement>('.reading h3')
  const readingMessage = find<HTMLElement>('.reading p')
  const announcement = find<HTMLElement>('[role="status"]')
  const listen = { signal: lifecycle.signal }
  find<HTMLImageElement>('.station-photo').src = photoUrl
  name.maxLength = limits.name
  container.dataset.newYearFortune = ''

  let config = normalize(input)
  let chosen = config.initialDeck
  let current: Print | undefined
  let job: Job | undefined
  let progress = 0
  let frame = 0
  let drag: Drag | undefined
  let ignoreClick = false
  let soundOn = false

  function renderPaper(print?: Print) {
    paintTicket(canvas, config, print)
    if (print) {
      canvas.setAttribute('aria-label', print.selection.card.title + (print.name ? ', printed for ' + print.name : ', New Year print'))
    } else {
      canvas.setAttribute('aria-label', 'Blank New Year print for ' + config.year)
    }
  }

  function syncMotion() {
    stage.style.setProperty('--turn', progress * 360 + 'deg')
    stage.style.setProperty('--progress', progress * 360 + 'deg')
    stage.style.setProperty('--paper-offset', paperOffset(progress) + '%')
    stage.style.setProperty('--roller', Math.max(0, 1 - Math.abs(progress - impression) * 7) * 17 + 'px')
    const phase = phaseAt(progress)
    if (stage.dataset.phase !== phase) {
      stage.dataset.phase = phase
      phaseLabel.textContent = phaseText[phase]
    }
  }

  function syncControls() {
    name.readOnly = !!job
    printButton.setAttribute('aria-disabled', String(!!frame))
    printButton.textContent = frame ? 'Printing…' : job ? 'Finish print' : current ? 'Print another' : 'Print fortune'
    saveButton.disabled = !!job || !current
  }

  function syncSound() {
    soundToggle.textContent = soundOn ? 'Sound on' : 'Sound off'
    soundToggle.setAttribute('aria-pressed', String(soundOn))
  }

  function reset() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    progress = 0
    job = undefined
    current = undefined
    drag = undefined
    announcement.textContent = ''
    reading.hidden = true
    renderPaper()
    syncMotion()
    syncControls()
  }

  function renderWishes() {
    const fragment = document.createDocumentFragment()
    for (const deck of [{ id: '', label: 'Any wish' }, ...config.decks]) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'wish'
      button.textContent = deck.label
      button.dataset.deck = deck.id
      button.setAttribute('aria-pressed', String(deck.id === chosen))
      fragment.append(button)
    }
    wishes.replaceChildren(fragment)
  }

  function renderConfig() {
    const palette = inks[config.ink]
    for (const [property, value] of Object.entries({
      '--ink': palette.ink, '--metal': palette.accent, '--paper': palette.paper,
      '--dark': palette.dark, '--light': palette.light,
    })) press.style.setProperty(property, value)
    header.textContent = config.title
    intro.textContent = config.intro
    intro.hidden = !config.intro
    edition.textContent = String(config.year)
    nameField.hidden = !config.allowName
    saveButton.hidden = !config.allowDownload
    soundToggle.hidden = !config.allowSound
    if (!config.allowSound) { soundOn = false; sound.mute() }
    syncSound()
    renderWishes()
    reset()
  }

  function begin(proof?: Selection) {
    if (job) return true
    const draw = proof ? undefined : draws.prepare(chosen, selections(config, chosen))
    const selection = proof ?? draw?.selection
    if (!selection) return false
    progress = 0
    current = undefined
    reading.hidden = true
    job = {
      print: {
        selection, year: config.year, ink: config.ink, imprint: config.imprint,
        name: config.allowName ? cleanText(name.value, limits.name) : '',
      },
      commit: draw?.commit,
    }
    renderPaper()
    syncMotion()
    syncControls()
    announcement.textContent = proof ? 'Printing a proof.' : 'Printing your fortune.'
    return true
  }

  function advance(value: number) {
    if (!job) return
    const previous = progress
    progress = value >= 1 - 1e-6 ? 1 : clamp(value)
    if (previous < impression && progress >= impression) {
      renderPaper(job.print)
      sound.knock(true)
    } else if (Math.floor(previous * 16) < Math.floor(progress * 16)) {
      sound.knock()
    }
    syncMotion()
    if (progress === 1) {
      const { print, commit } = job
      current = print
      job = undefined
      frame = 0
      commit?.()
      syncControls()
      readingTitle.textContent = print.selection.card.title
      readingMessage.textContent = print.selection.card.message
      reading.hidden = false
      announcement.textContent = 'Print ready. ' + print.selection.card.title + '.'
      if (commit) {
        container.dispatchEvent(new CustomEvent('new-year-fortune:printed', {
          bubbles: true, composed: true,
          detail: {
            year: print.year, deck: print.selection.deckId, fortune: print.selection.card.id,
            title: print.selection.card.title,
          },
        }))
      }
    }
  }

  function automatic(proof?: Selection) {
    if (frame || !begin(proof)) return
    if (motion.matches) { advance(1); return }
    const from = progress
    const started = performance.now()
    const tick = (time: number) => {
      advance(from + (time - started) / turnDuration)
      if (job) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    syncControls()
  }

  function pointAngle(pointer: PointerEvent) {
    const bounds = crank.getBoundingClientRect()
    const x = pointer.clientX - bounds.left - bounds.width / 2
    const y = pointer.clientY - bounds.top - bounds.height / 2
    return Math.hypot(x, y) >= bounds.width * .17 ? Math.atan2(y, x) : undefined
  }

  wishes.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.wish')
    const deck = button?.dataset.deck
    if (deck === undefined || deck === chosen) return
    chosen = deck
    for (const button of wishes.querySelectorAll<HTMLButtonElement>('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.deck === chosen))
    }
    reset()
  }, listen)

  crank.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag || frame) return
    ignoreClick = false
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, angle: pointAngle(event) }
    crank.setPointerCapture(event.pointerId)
  }, listen)

  crank.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return
    drag.moved = true
    const angle = pointAngle(event)
    const previous = drag.angle
    drag.angle = angle
    if (previous === undefined || angle === undefined || (!job && progress === 1 && ignoreClick)) return
    const delta = angleDelta(previous, angle)
    if (delta <= 0 || !begin()) return
    advance(progress + delta / fullTurn)
    if (progress === 1) ignoreClick = true
  }, listen)

  function release(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return
    ignoreClick ||= drag.moved
    drag = undefined
  }
  crank.addEventListener('pointerup', release, listen)
  crank.addEventListener('pointercancel', release, listen)
  crank.addEventListener('lostpointercapture', release, listen)
  crank.addEventListener('click', event => {
    if (!ignoreClick || event.detail === 0) automatic()
    ignoreClick = false
  }, listen)
  crank.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' || frame) return
    event.preventDefault()
    if (begin()) advance(progress + .125)
  }, listen)

  printButton.addEventListener('click', () => automatic(), listen)
  name.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return
    event.preventDefault()
    automatic()
  }, listen)

  soundToggle.addEventListener('click', async () => {
    if (soundOn) { soundOn = false; sound.mute(); syncSound(); return }
    soundToggle.disabled = true
    soundOn = await sound.activate()
    soundToggle.disabled = false
    if (lifecycle.signal.aborted || !config.allowSound) { soundOn = false; sound.mute(); return }
    syncSound()
    if (soundOn) sound.knock()
    else announcement.textContent = 'The sound could not be started.'
  }, listen)

  saveButton.addEventListener('click', () => {
    if (!current || job || !config.allowDownload) return
    const filename = 'new-year-' + current.year + '-' + current.selection.card.id + '.png'
    canvas.toBlob(blob => {
      if (!blob) { announcement.textContent = 'The PNG could not be created.'; return }
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = filename
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
    }, 'image/png')
  }, listen)

  motion.addEventListener('change', () => {
    if (!motion.matches || !frame) return
    cancelAnimationFrame(frame)
    advance(1)
  }, listen)

  renderConfig()
  void loadPrintFace().then(() => {
    if (!lifecycle.signal.aborted) renderPaper(job && progress >= impression ? job.print : current)
  })

  return {
    update(input: unknown) {
      const next = normalize(input)
      if (JSON.stringify(config) === JSON.stringify(next)) return
      const deckChanged = config.initialDeck !== next.initialDeck
      if (JSON.stringify(config.decks) !== JSON.stringify(next.decks)) draws.clear()
      config = next
      if (deckChanged || (chosen && !config.decks.some(deck => deck.id === chosen))) chosen = config.initialDeck
      renderConfig()
    },
    proof(deckId: string, cardId: string) {
      const selection = selections(config, deckId).find(item => item.card.id === cardId)
      if (!selection) return
      reset()
      chosen = deckId
      renderWishes()
      automatic(selection)
    },
    reset() {
      draws.clear()
      chosen = config.initialDeck
      name.value = ''
      renderWishes()
      reset()
    },
    destroy() {
      lifecycle.abort()
      if (frame) cancelAnimationFrame(frame)
      sound.destroy()
      root.replaceChildren()
      delete container.dataset.newYearFortune
    },
  }
}

export type PressWidget = ReturnType<typeof mountPress>
