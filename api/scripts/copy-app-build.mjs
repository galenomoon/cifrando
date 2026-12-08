import { cpSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const appBuildDirectory = fileURLToPath(new URL('../../app/dist', import.meta.url))
const publicDirectory = fileURLToPath(new URL('../public', import.meta.url))

if (!existsSync(appBuildDirectory)) {
  console.error('app/dist não existe. Rode npm run build:app na raiz antes.')
  process.exit(1)
}

rmSync(publicDirectory, { recursive: true, force: true })
cpSync(appBuildDirectory, publicDirectory, { recursive: true })
