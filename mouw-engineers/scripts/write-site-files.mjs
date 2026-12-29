import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const origin = (process.env.VITE_PUBLIC_SITE_URL || 'https://d2agslf88r42iv.cloudfront.net').replace(/\/$/, '')
const mediaRoot = path.join(root, 'public', 'project-media')
const manifestPath = path.join(root, 'src', 'data', 'projectMediaManifest.json')
const nav = fs.readFileSync(path.join(root, 'src', 'data', 'siteNavigation.js'), 'utf8')
const paths = new Set(['/', '/privacy', '/terms', '/about-us/patrick-mouw'])

function writeProjectMediaManifest() {
  const manifest = {}

  if (fs.existsSync(mediaRoot)) {
    for (const slug of fs.readdirSync(mediaRoot).sort((a, b) => a.localeCompare(b))) {
      const projectDir = path.join(mediaRoot, slug)
      if (!fs.statSync(projectDir).isDirectory()) continue

      manifest[slug] = fs
        .readdirSync(projectDir)
        .filter((name) => /\.jpe?g$/i.test(name))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .map((name) => `${slug}/${name}`)
    }
  }

  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`Wrote projectMediaManifest.json (${Object.keys(manifest).length} projects)`)
}

writeProjectMediaManifest()

for (const match of nav.matchAll(/path:\s*'(\/[^']*)'/g)) {
  paths.add(match[1])
}

const careersVisible = /export const careersVisible = true/.test(nav)

const urls = [...paths]
  .filter((item) => !item.startsWith('/portal'))
  .filter((item) => careersVisible || !item.startsWith('/careers'))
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
