import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'src')
const nav = fs.readFileSync(path.join(src, 'data', 'siteNavigation.js'), 'utf8')
const router = fs.readFileSync(path.join(src, 'router', 'index.js'), 'utf8')
const valid = new Set(['/'])

for (const source of [nav, router]) {
  for (const match of source.matchAll(/path:\s*'(\/[^']*)'/g)) {
    valid.add(match[1])
  }
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const item = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(item, files)
    else if (entry.name.endsWith('.vue') || entry.name.endsWith('.js')) files.push(item)
  }
  return files
}

const missing = []
for (const file of walk(src)) {
  const text = fs.readFileSync(file, 'utf8')
  for (const match of text.matchAll(/to="(\/[^"]*)"/g)) {
    const url = match[1].split('?')[0].replace(/\/$/, '') || '/'
    const dynamic = url.includes('${') || url.includes(':')
    const ok = dynamic || [...valid].some((item) => url === item || url.startsWith(`${item}/`))
    if (!ok) missing.push(`${path.relative(root, file)} -> ${url}`)
  }
}

if (missing.length) {
  console.log(missing.join('\n'))
  process.exitCode = 1
} else {
  console.log('No broken internal links')
}
