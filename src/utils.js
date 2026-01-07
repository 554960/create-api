import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf-8'))
export const version = pkg.version

export function getExt(typescript) {
  return typescript ? 'ts' : 'js'
}

export function indent(str, spaces = 2) {
  const pad = ' '.repeat(spaces)
  return str.split('\n').map(line => pad + line).join('\n')
}
