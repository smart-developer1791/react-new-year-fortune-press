import { scriptFile, startMarker } from '../press/integration.ts'
import { normalize, type Press } from '../press/model.ts'

export const scriptPath = '/assets/' + scriptFile
export const targetId = 'new-year-fortune'

export function embedSnippet(source: string, id: string) {
  const path = source.trim()
  if (!path || /[\s"'<>\\]/.test(path) || /^[#?]/.test(path)) {
    throw new Error('Enter a script path or an HTTP(S) URL.')
  }
  let url: URL
  try { url = new URL(path, 'https://example.invalid/') } catch { throw new Error('The script address is invalid.') }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Use an HTTP(S) URL or a relative path.')
  if (!/^[a-zA-Z][\w-]{0,69}$/.test(id)) throw new Error('Start the element ID with a letter and use only letters, numbers, dashes, or underscores.')
  return '<div id="' + id + '"></div>\n<script defer src="' + path.replace(/&/g, '&amp;') + '" data-target="#' + id + '"></script>'
}

export async function makeScript(press: Press) {
  const response = await fetch(import.meta.env.BASE_URL + scriptFile)
  if (!response.ok) throw new Error('The press runtime could not be loaded.')
  const runtime = (await response.text()).trimEnd()
  const marker = runtime.lastIndexOf(startMarker)
  if (marker === -1 || !runtime.endsWith(');')) throw new Error('The press runtime is incomplete.')
  const settings = JSON.stringify(normalize(press)).replace(/</g, '\\u003c')
  return runtime.slice(0, marker) + startMarker + settings + ');\n'
}

export function download(text: string, mime: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function testPage(script: string) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Fortune Press embed test</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; color: #24292c; background: #e9eee9; font: 16px/1.5 system-ui, sans-serif; }
    main { max-width: 880px; margin: auto; padding: 18px 12px 30px; }
    h1 { margin: 0; font-size: 1.25rem; }
    p { margin: 4px 0 12px; }
    details { margin: 12px 0; }
    summary { cursor: pointer; text-decoration: underline; }
    html[data-layout="narrow"] #press-mount { max-width: 360px; margin-inline: auto; }
  </style>
</head>
<body>
  <main>
    <h1>Fortune Press embed test</h1>
    <label><input id="narrow" type="checkbox"> Use a narrow container</label>
    <details><summary>Test a control on the host page</summary><p>The widget and the page around it can both receive clicks.</p></details>
    <div id="press-mount"></div>
    <p id="host-result" role="status">Waiting for a print.</p>
  </main>
  <script>
    document.getElementById('narrow').addEventListener('change', function () {
      document.documentElement.dataset.layout = this.checked ? 'narrow' : 'wide';
    });
    document.addEventListener('new-year-fortune:printed', function (event) {
      document.getElementById('host-result').textContent = 'The host received “' + event.detail.title + '”.';
    });
  </script>
  <script data-target="#press-mount">${script.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>`
}
