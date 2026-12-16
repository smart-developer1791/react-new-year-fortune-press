import { useEffect, useRef, useState } from 'react'
import { Code2, FlaskConical, FolderOpen, Layers3, Stamp } from 'lucide-react'
import { projectIssue, type Press } from './press/model'
import type { PressWidget } from './press/widget'
import { readDraft, saveDraft } from './studio/project'
import { ExportDialog, ProjectDialog, TestDialog } from './ui/Dialogs'
import { Inspector } from './ui/Inspector'
import { Preview } from './ui/Preview'

type Panel = 'project' | 'test' | 'export'
type Room = 'press' | 'workshop'

export default function App() {
  const [press, setPress] = useState<Press>(readDraft)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(0)
  const [room, setRoom] = useState<Room>('press')
  const widget = useRef<PressWidget>(null)
  const preview = useRef<HTMLDivElement>(null)
  const pendingProof = useRef<{ deck: string; card: string }>(null)
  const close = () => setPanel(null)

  useEffect(() => {
    if (!projectIssue(press)) saveDraft(press)
  }, [press])

  useEffect(() => {
    if (room !== 'press' || !pendingProof.current) return
    const { deck, card } = pendingProof.current
    pendingProof.current = null
    widget.current?.proof(deck, card)
    preview.current?.focus({ preventScroll: true })
  }, [room])

  function change(next: Press) {
    setPress(next)
    setError('')
  }

  function open(next: Panel) {
    const issue = next === 'project' ? '' : projectIssue(press)
    if (issue) { setError(issue); return }
    setError('')
    setPanel(next)
  }

  function proof(deck: string, card: string) {
    pendingProof.current = { deck, card }
    goTo('press')
  }

  function goTo(next: Room) {
    setRoom(next)
    window.scrollTo({ top: 0 })
  }

  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <span className="brand-mark"><Stamp size={21} aria-hidden="true" /></span>
          <h1>Fortune Press <span>Studio</span></h1>
        </div>
        <nav className="room-switch" aria-label="Studio rooms">
          <button type="button" aria-controls="press-room" aria-pressed={room === 'press'} onClick={() => goTo('press')}>
            <Stamp size={16} aria-hidden="true" /> Press room
          </button>
          <button type="button" aria-controls="workshop" aria-pressed={room === 'workshop'} onClick={() => goTo('workshop')}>
            <Layers3 size={16} aria-hidden="true" /> Workshop
          </button>
        </nav>
        <div className="top-actions">
          <button type="button" className="button" onClick={() => open('project')}>
            <FolderOpen size={17} aria-hidden="true" /> Project
          </button>
          <button type="button" className="button" onClick={() => open('test')}>
            <FlaskConical size={17} aria-hidden="true" /> Test embed
          </button>
          <button type="button" className="button primary" onClick={() => open('export')}>
            <Code2 size={17} aria-hidden="true" /> Export code
          </button>
        </div>
      </div>
    </header>
    <main className="workspace">
      {error && <p className="workspace-error error" role="alert">{error}</p>}
      <div id="press-room" className="press-room" ref={preview} tabIndex={-1} hidden={room !== 'press'}>
        <Preview press={press} widget={widget} />
      </div>
      <div id="workshop" className="workshop" hidden={room !== 'workshop'}>
        <Inspector key={loaded} press={press} change={change} proof={proof} />
      </div>
    </main>
    {panel === 'project' && <ProjectDialog press={press} close={close} load={next => {
      change(next)
      setLoaded(counter => counter + 1)
    }} />}
    {panel === 'test' && <TestDialog press={press} close={close} />}
    {panel === 'export' && <ExportDialog press={press} close={close} />}
  </>
}
