import { readFile } from 'node:fs/promises'
import path from 'node:path'

export function readAppIndexHtml() {
  return readFile(path.join(process.cwd(), 'public', 'index.html'), 'utf8')
}
