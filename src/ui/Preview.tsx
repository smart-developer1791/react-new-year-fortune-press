import { useEffect, useRef, type RefObject } from 'react'
import { Eye, RotateCcw } from 'lucide-react'
import type { Press } from '../press/model'
import { mountPress, type PressWidget } from '../press/widget'

export function Preview({ press, widget }: { press: Press; widget: RefObject<PressWidget | null> }) {
  const surface = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const instance = mountPress(surface.current!)
    widget.current = instance
    return () => {
      instance.destroy()
      widget.current = null
    }
  }, [widget])

  useEffect(() => { widget.current?.update(press) }, [press, widget])

  return <section className="preview" aria-label="Live preview">
    <div className="preview-bar">
      <span><Eye size={16} aria-hidden="true" /> Live preview</span>
      <button type="button" className="button small quiet" onClick={() => widget.current?.reset()}>
        <RotateCcw size={15} aria-hidden="true" /> Reset preview
      </button>
    </div>
    <div ref={surface} data-preview />
  </section>
}
