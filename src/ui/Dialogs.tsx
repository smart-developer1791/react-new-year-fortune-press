import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Copy, FileDown, Upload, X } from 'lucide-react'
import { projectIssue, type Press } from '../press/model'
import { download, embedSnippet, makeScript, scriptPath, targetId, testPage } from '../studio/export'
import { packProject, unpackProject } from '../studio/project'
import { scriptFile } from '../press/integration'

type Props = { press: Press; close: () => void }

function Dialog({ title, children, close, wide }: {
  title: string; children: ReactNode; close: () => void; wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" className={wide ? 'dialog wide' : 'dialog'} onCancel={close}>
    <header className="dialog-header">
      <h2 id="dialog-title">{title}</h2>
      <button className="icon-button" type="button" onClick={close} aria-label="Close dialog">
        <X size={20} aria-hidden="true" />
      </button>
    </header>
    {children}
  </dialog>
}

export function ProjectDialog({ press, close, load }: Props & { load: (press: Press) => void }) {
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const issue = projectIssue(press)
  return <Dialog title="Project files" close={close}>
    <div className="dialog-body">
      <p>Save an editable copy of your decks and press settings, or open a project you saved earlier.</p>
      <div className="dialog-actions">
        <button className="button primary" disabled={!!issue} onClick={() =>
          download(packProject(press), 'application/json', 'fortune-press.project.json')}>
          <FileDown size={17} aria-hidden="true" /> Download project JSON
        </button>
        <button className="button" onClick={() => input.current?.click()}><Upload size={17} aria-hidden="true" /> Open JSON</button>
        <input ref={input} type="file" accept=".json,application/json" hidden aria-label="Open project JSON"
          onChange={async event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            try {
              if (file.size > 512_000) throw new Error('Choose a project JSON file under 512 KB.')
              load(unpackProject(await file.text()))
              close()
            } catch (problem) {
              setError(problem instanceof SyntaxError ? 'The file could not be read as JSON.' :
                problem instanceof Error ? problem.message : 'The project could not be opened.')
            }
          }} />
      </div>
      {(error || issue) && <p className="error" role="alert">{error || issue}</p>}
    </div>
  </Dialog>
}

export function ExportDialog({ press, close }: Props) {
  const [path, setPath] = useState(scriptPath)
  const [id, setId] = useState(targetId)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const code = useRef<HTMLTextAreaElement>(null)
  let snippet = ''
  let issue = ''
  try { snippet = embedSnippet(path, id) } catch (problem) { issue = (problem as Error).message }

  return <Dialog title="Export website widget" close={close}>
    <div className="dialog-body">
      <ol className="embed-steps">
        <li>Download the JavaScript file with your decks and design.</li>
        <li>Upload it to your site and paste the embed code where the press should appear.</li>
      </ol>
      <div className="export-fields">
        <label className="label">Script path or URL
          <input value={path} onChange={event => { setPath(event.target.value); setStatus('') }} />
        </label>
        <label className="label">Element ID
          <input value={id} onChange={event => { setId(event.target.value); setStatus('') }} />
        </label>
      </div>
      <label className="label">Embed code
        <textarea readOnly ref={code} rows={4} className="code" value={snippet} />
      </label>
      <div className="dialog-actions">
        <button className="button primary" disabled={busy} onClick={async () => {
          setBusy(true)
          setError('')
          try { download(await makeScript(press), 'text/javascript', scriptFile) }
          catch (problem) { setError((problem as Error).message) }
          finally { setBusy(false) }
        }}><FileDown size={17} aria-hidden="true" /> {busy ? 'Preparing…' : 'Download JS'}</button>
        <button className="button" disabled={!snippet} onClick={async () => {
          try {
            await navigator.clipboard.writeText(snippet)
            setStatus('Embed code copied.')
          } catch {
            code.current?.focus()
            code.current?.select()
            setStatus('Embed code selected for copying.')
          }
        }}><Copy size={17} aria-hidden="true" /> Copy embed code</button>
      </div>
      {(issue || error) && <p className="error" role="alert">{issue || error}</p>}
      {status && <p className="feedback" role="status">{status}</p>}
    </div>
  </Dialog>
}

export function TestDialog({ press, close }: Props) {
  const [page, setPage] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    void makeScript(press).then(script => {
      if (active) setPage(testPage(script))
    }).catch(problem => {
      if (active) setError(problem.message)
    })
    return () => { active = false }
  }, [press])

  return <Dialog title="Test on a plain HTML page" close={close} wide>
    <div className="dialog-body test-body">
      <div className="test-toolbar">
        <p>Print a fortune, try the host controls, or download this page to test offline.</p>
        <button className="button" disabled={!page}
          onClick={() => download(page, 'text/html', 'fortune-press-test.html')}>
          <FileDown size={17} aria-hidden="true" /> Download test HTML
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!error && !page && <p role="status">Preparing the test page…</p>}
      {page && <iframe className="test-frame" title="Standalone fortune press test" srcDoc={page} sandbox="allow-scripts allow-downloads" />}
    </div>
  </Dialog>
}
