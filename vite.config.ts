import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { build, defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import { runtimeName, scriptFile, startMarker } from './src/press/integration.ts'

function portablePress(): Plugin {
  let config: ResolvedConfig
  let pending: Promise<string> | undefined

  async function compile() {
    const [license, fontLicense, result] = await Promise.all([
      readFile(resolve(config.root, 'LICENSE'), 'utf8'),
      readFile(resolve(config.root, 'public/fonts/Fraunces-LICENSE'), 'utf8'),
      build({
        root: config.root,
        configFile: false,
        mode: config.mode,
        publicDir: false,
        logLevel: 'error',
        build: {
          write: false,
          copyPublicDir: false,
          reportCompressedSize: false,
          lib: { entry: resolve(config.root, 'src/press/entry.ts'), name: runtimeName, formats: ['iife'] },
        },
      }),
    ])
    const bundle = Array.isArray(result) ? result[0] : result
    const script = 'output' in bundle ? bundle.output.find(asset => asset.type === 'chunk') : undefined
    if (!script) throw new Error('The standalone press could not be built.')
    return '/*!\n' + license.trim() + '\n\n' + fontLicense.trim() + '\n*/\n' + script.code + startMarker + '{});\n'
  }

  return {
    name: 'standalone-fortune-press',
    configResolved(resolved) { config = resolved },
    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (file.startsWith(resolve(config.root, 'src/press') + '/')) pending = undefined
      })
      server.middlewares.use(async (request, response, next) => {
        if (request.url?.split('?')[0] !== config.base + scriptFile) { next(); return }
        try {
          pending ??= compile()
          response.setHeader('Content-Type', 'text/javascript; charset=utf-8')
          response.setHeader('Cache-Control', 'no-cache')
          response.end(await pending)
        } catch (error) {
          pending = undefined
          next(error)
        }
      })
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: scriptFile, source: await compile() })
    },
  }
}

export default defineConfig({ plugins: [react(), portablePress()], build: { license: true } })
