import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const origin = (process.env.VITE_PUBLIC_SITE_URL || 'https://d2agslf88r42iv.cloudfront.net').replace(/\/$/, '')
const mediaRoot = path.join(root, 'public', 'project-media')
const manifestPath = path.join(root, 'src', 'data', 'projectMediaManifest.json')
const dimensionsPath = path.join(root, 'src', 'data', 'projectMediaDimensions.json')
const nav = fs.readFileSync(path.join(root, 'src', 'data', 'siteNavigation.js'), 'utf8')
const paths = new Set(['/', '/privacy', '/terms', '/about-us/patrick-mouw'])

function readJpegSize(filePath) {
  const buffer = fs.readFileSync(filePath)
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null

  let offset = 2
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1
      continue
    }

    const marker = buffer[offset + 1]
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2
      continue
    }
    if (marker === 0xda) break

    const size = buffer.readUInt16BE(offset + 2)
    const isStartOfFrame =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf)

    if (isStartOfFrame) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7),
      }
    }

    offset += 2 + size
  }

  return null
}

function writeProjectMediaManifest() {
  const manifest = {}
  const dimensions = {}

  if (fs.existsSync(mediaRoot)) {
    for (const slug of fs.readdirSync(mediaRoot).sort((a, b) => a.localeCompare(b))) {
      const projectDir = path.join(mediaRoot, slug)
      if (!fs.statSync(projectDir).isDirectory()) continue

      manifest[slug] = fs
        .readdirSync(projectDir)
        .filter((name) => /\.jpe?g$/i.test(name))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .map((name) => {
          const relativePath = `${slug}/${name}`
          const size = readJpegSize(path.join(projectDir, name))
          if (size) dimensions[relativePath] = size
          return relativePath
        })
    }
  }

  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
  fs.writeFileSync(dimensionsPath, `${JSON.stringify(dimensions, null, 2)}\n`)
  console.log(`Wrote projectMediaManifest.json (${Object.keys(manifest).length} projects)`)
  console.log(`Wrote projectMediaDimensions.json (${Object.keys(dimensions).length} images)`)
}

writeProjectMediaManifest()

for (const match of nav.matchAll(/path:\s*'(\/[^']*)'/g)) {
  paths.add(match[1])
}

const careersVisible = /export const careersVisible = true/.test(nav)

const urls = [...paths]
  .filter((item) => !item.startsWith('/portal'))
  .filter((item) => careersVisible || !item.startsWith('/careers'))
  .filter((item) => ![...paths].some((other) => other !== item && other.startsWith(`${item}/`)))
  .sort((a, b) => a.localeCompare(b))

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((item) => `  <url><loc>${origin}${item === '/' ? '/' : item}</loc></url>`).join('\n')}
</urlset>
`

const robots = `User-agent: *
Allow: /
Disallow: /portal
${careersVisible ? '' : 'Disallow: /careers'}

Sitemap: ${origin}/sitemap.xml
`

fs.writeFileSync(path.join(root, 'public', 'sitemap.xml'), sitemap)
fs.writeFileSync(path.join(root, 'public', 'robots.txt'), robots)
console.log(`Wrote sitemap.xml (${urls.length} urls) and robots.txt for ${origin}`)
