import fontUrl from './fraunces-latin-600.woff2?inline'
import { inks, type Ink, type Mark, type Press, type Selection } from './model'

export const titleFace = 'Fortune Press Serif'
export const ticketWidth = 960
export const ticketHeight = 1200
export type Print = { selection: Selection; name: string; year: number; ink: Ink; imprint: string }

let fontReady: Promise<void> | undefined
export function loadPrintFace() {
  fontReady ??= new FontFace(titleFace, 'url(' + fontUrl + ')', { weight: '600' }).load().then(face => {
    document.fonts.add(face)
  }).catch(() => undefined)
  return fontReady
}

type Pen = CanvasRenderingContext2D
const twoPi = Math.PI * 2
const serif = '"' + titleFace + '", Georgia, serif'
const mono = 'ui-monospace, monospace'

function ray(pen: Pen, x: number, y: number, length: number, angle: number, start = 0) {
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  pen.moveTo(x + start * dx, y + start * dy)
  pen.lineTo(x + length * dx, y + length * dy)
}

function ellipse(pen: Pen, x: number, y: number, rx: number, ry: number, angle = 0) {
  pen.moveTo(x + rx * Math.cos(angle), y + rx * Math.sin(angle))
  pen.ellipse(x, y, rx, ry, angle, 0, twoPi)
}

function sparkle(pen: Pen, x: number, y: number, inner: number, outer: number, rays: number) {
  for (let point = 0; point < rays * 2; point++) {
    const angle = point / (rays * 2) * twoPi - Math.PI / 2
    const radius = point % 2 ? inner : outer
    const px = x + Math.cos(angle) * radius
    const py = y + Math.sin(angle) * radius
    if (point === 0) pen.moveTo(px, py)
    else pen.lineTo(px, py)
  }
  pen.closePath()
}

function stamp(pen: Pen, mark: Mark) {
  pen.lineCap = 'round'
  pen.lineJoin = 'round'
  pen.lineWidth = 3.5
  pen.beginPath()
  switch (mark) {
    case 'sun':
      pen.moveTo(-92, 48)
      pen.lineTo(92, 48)
      pen.moveTo(-58, 46)
      pen.arc(0, 46, 58, Math.PI, twoPi)
      for (let i = 0; i <= 8; i++) ray(pen, 0, 46, 88, Math.PI + Math.PI * i / 8, 71)
      for (let j = 0; j < 3; j++) {
        pen.moveTo(-63 + j * 15, 60 + j * 10)
        pen.lineTo(63 - j * 15, 60 + j * 10)
      }
      break
    case 'star':
      sparkle(pen, 0, 0, 23, 86, 4)
      sparkle(pen, -60, -57, 6, 18, 4)
      sparkle(pen, 66, 42, 6, 17, 4)
      ellipse(pen, 54, -68, 3, 3)
      ellipse(pen, -65, 50, 5, 5)
      break
    case 'fir':
      pen.moveTo(-47, 86)
      pen.quadraticCurveTo(10, -5, 51, -82)
      for (let i = 0; i < 6; i++) {
        const x = -24 + i * 12
        const y = 55 - i * 20
        const size = 43 - i * 5
        pen.moveTo(x, y)
        pen.quadraticCurveTo(x - size, y - 11, x - size - 7, y - size)
        pen.moveTo(x, y)
        pen.quadraticCurveTo(x + size * .8, y + 3, x + size + 8, y - size * .43)
      }
      break
    case 'moon':
      pen.moveTo(29, -70)
      pen.bezierCurveTo(-88, -77, -98, 91, 33, 75)
      pen.bezierCurveTo(51, 72, 65, 61, 76, 47)
      pen.bezierCurveTo(-3, 64, -43, -30, 29, -70)
      pen.closePath()
      sparkle(pen, 47, -38, 6, 22, 4)
      sparkle(pen, 71, -3, 4, 12, 4)
      break
    case 'knot':
      ellipse(pen, 0, 0, 11, 14)
      pen.moveTo(-10, -1)
      pen.bezierCurveTo(-113, -111, -111, 63, -10, 7)
      pen.moveTo(10, -1)
      pen.bezierCurveTo(111, -107, 112, 63, 10, 7)
      pen.moveTo(-6, 14)
      pen.quadraticCurveTo(-18, 53, -56, 76)
      pen.lineTo(-34, 76)
      pen.lineTo(-29, 90)
      pen.quadraticCurveTo(-5, 61, 1, 16)
      pen.moveTo(8, 13)
      pen.quadraticCurveTo(38, 42, 71, 51)
      pen.lineTo(57, 61)
      pen.lineTo(54, 74)
      pen.quadraticCurveTo(14, 52, 4, 16)
      break
  }
  pen.stroke()
}

function medallion(pen: Pen, colors: typeof inks[Ink], mark: Mark) {
  pen.save()
  pen.translate(ticketWidth / 2, 325)
  pen.strokeStyle = colors.accent
  pen.globalAlpha = .67
  pen.lineWidth = 1.2
  for (let ring = 0; ring < 10; ring++) {
    pen.beginPath()
    for (let i = 0; i <= 360; i++) {
      const angle = i * Math.PI / 180
      const distance = 149 + ring * 2.85 + Math.sin(angle * 16 + ring * .62) * 11
      const x = Math.cos(angle) * distance
      const y = Math.sin(angle) * distance
      if (i === 0) pen.moveTo(x, y)
      else pen.lineTo(x, y)
    }
    pen.stroke()
  }
  pen.beginPath()
  ellipse(pen, 0, 0, 124, 124)
  ellipse(pen, 0, 0, 116, 116)
  for (let i = 0; i < 32; i++) ray(pen, 0, 0, 131, i / 32 * twoPi, 127)
  pen.stroke()
  pen.strokeStyle = colors.ink
  pen.globalAlpha = 1
  stamp(pen, mark)
  pen.restore()
}

function stock(pen: Pen, colors: typeof inks[Ink]) {
  pen.fillStyle = colors.paper
  pen.fillRect(0, 0, ticketWidth, ticketHeight)
  const vignette = pen.createRadialGradient(330, 370, 160, 400, 460, 1030)
  vignette.addColorStop(0, '#ffffff47')
  vignette.addColorStop(1, '#70492b34')
  pen.fillStyle = vignette
  pen.fillRect(0, 0, ticketWidth, ticketHeight)

  let seed = 719
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 0x100000000
  }
  pen.fillStyle = colors.accent
  for (let grain = 0; grain < 4300; grain++) {
    pen.globalAlpha = .032 + random() * .11
    pen.fillRect(random() * ticketWidth, random() * ticketHeight, .5 + random() * 3, .5 + random() * 1.5)
  }
  pen.globalAlpha = 1
  pen.strokeStyle = colors.ink
  pen.lineWidth = 2
  pen.strokeRect(38, 36, ticketWidth - 76, ticketHeight - 72)
  pen.strokeStyle = colors.accent
  pen.lineWidth = 1
  pen.strokeRect(49, 47, ticketWidth - 98, ticketHeight - 94)
  pen.beginPath()
  for (const [x, y] of [[68, 66], [892, 66], [68, 1134], [892, 1134]]) sparkle(pen, x, y, 4, 12, 4)
  pen.stroke()
}

function fitLine(pen: Pen, text: string, y: number, size: number, face: string, maxWidth: number, weight = '') {
  pen.font = weight + size + 'px ' + face
  pen.fillText(text, ticketWidth / 2, y, maxWidth)
}

function wrap(pen: Pen, text: string, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/u)) {
    if (pen.measureText(line ? line + ' ' + word : word).width <= width) {
      line = line ? line + ' ' + word : word
      continue
    }
    if (line) lines.push(line)
    line = ''
    for (const letter of word) {
      if (line && pen.measureText(line + letter).width > width) {
        lines.push(line)
        line = ''
      }
      line += letter
    }
  }
  if (line) lines.push(line)
  return lines
}

function block(pen: Pen, text: string, middle: number, height: number, size: number, face: string, weight = '') {
  const width = 746
  let lines: string[]
  do {
    pen.font = weight + size + 'px ' + face
    lines = wrap(pen, text, width)
    if (lines.length * size * 1.23 <= height || size <= 18) break
    size -= 2
  } while (true)
  const lineHeight = size * 1.23
  lines.forEach((line, index) => pen.fillText(line, ticketWidth / 2, middle + (index - (lines.length - 1) / 2) * lineHeight))
}

export function paintTicket(canvas: HTMLCanvasElement, config: Press, print?: Print) {
  if (canvas.width !== ticketWidth || canvas.height !== ticketHeight) {
    canvas.width = ticketWidth
    canvas.height = ticketHeight
  }
  const pen = canvas.getContext('2d', { alpha: false })
  if (!pen) return
  const colors = inks[print?.ink ?? config.ink]
  stock(pen, colors)
  pen.fillStyle = colors.ink
  pen.textBaseline = 'middle'
  pen.textAlign = 'center'
  fitLine(pen, 'N E W   Y E A R   P R I N T', 113, 24, mono, 650, '600 ')
  medallion(pen, colors, print?.selection.card.mark ?? 'sun')
  pen.strokeStyle = colors.accent
  pen.lineWidth = 1.5
  pen.beginPath()
  pen.moveTo(174, 1035)
  pen.lineTo(786, 1035)
  pen.stroke()
  pen.fillStyle = colors.ink
  if (!print) {
    fitLine(pen, 'EDITION', 577, 25, mono, 610)
    fitLine(pen, String(config.year), 718, 180, serif, 720, '600 ')
    fitLine(pen, 'Your fortune awaits', 895, 48, serif, 680, '600 ')
    fitLine(pen, config.imprint, 1096, 27, 'Georgia, serif', 770)
    return
  }
  const { card, deckLabel } = print.selection
  fitLine(pen, (deckLabel + '  ·  ' + print.year).toLocaleUpperCase(), 555, 26, mono, 730, '600 ')
  block(pen, card.title, 660, 144, 82, serif, '600 ')
  block(pen, card.message, 853, 213, 41, 'Georgia, serif')
  if (print.name) fitLine(pen, 'Printed for ' + print.name, 995, 29, serif, 746, '600 ')
  fitLine(pen, print.imprint, 1096, 27, 'Georgia, serif', 770)
}
