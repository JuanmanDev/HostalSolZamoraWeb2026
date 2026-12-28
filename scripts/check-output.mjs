// Fails the build when the generated site is incomplete. Nitro runs with
// failOnError: false, so a broken page would otherwise be published in silence.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = process.argv[2] ?? '.output/public'
const withFaqDetails = !process.argv.includes('--no-faq-details')
const site = 'https://hostalsolzamora.com'
const locales = readdirSync('i18n/locales').map(f => f.replace('.json', ''))
const everywhere = ['', 'faq', 'galeria', 'reserva', 'parking', 'checkin', 'sobre-nosotros', 'contacto',
  'terminos-y-condiciones', 'politica-de-cookies-ue']
const spanishAndEnglish = ['seguridad', 'semana-santa-zamora', 'peregrinos-via-de-la-plata-zamora']

const errors = []
const file = path => join(root, decodeURI(path))
const attr = (html, re) => html.match(re)?.[1]

const sitemap = ['es-ES', 'en-GB'].map((l) => {
  const p = file(`__sitemap__/${l}.xml`)
  return existsSync(p) ? readFileSync(p, 'utf8') : ''
}).join('')

let pages = 0
const links = new Map() // internal link -> first page that has it
for (const locale of locales) {
  const paths = ['es', 'en'].includes(locale) ? [...everywhere, ...spanishAndEnglish] : everywhere
  for (const page of paths) {
    const path = [locale === 'es' ? '' : locale, page].filter(Boolean).join('/')
    const fail = message => errors.push(`/${path}: ${message}`)
    const html = existsSync(file(`${path}/index.html`)) ? readFileSync(file(`${path}/index.html`), 'utf8') : ''
    if (!html) { fail('page missing'); continue }
    pages++
    if (!attr(html, /<title>([^<]+)/)) fail('no title')
    if (!attr(html, /<meta name="description" content="([^"]+)/)) fail('no description')
    if (attr(html, /<link rel="canonical" href="([^"]+)/) !== (path ? `${site}/${path}` : `${site}/`)) fail('wrong canonical')
    if ((html.match(/hreflang="/g) ?? []).length !== (spanishAndEnglish.includes(page) ? 3 : locales.length + 1)) fail('wrong hreflang count')

    const image = attr(html, /<meta property="og:image" content="([^"]+)/)
    const imageFile = image?.startsWith(site) && file(image.slice(site.length + 1))
    if (!imageFile || !existsSync(imageFile)) fail(`og:image missing: ${image}`)
    else if (statSync(imageFile).size > 600_000) fail(`og:image too heavy for WhatsApp: ${image}`)

    for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="(\/[^"?#]*)/g)) {
      if (!links.has(href)) links.set(href, path)
    }

    // Untranslated keys would show up as visible text, e.g. >pages.faq.title<
    const visible = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
    const key = visible.match(/>\s*((?:pages|nav|homeSecurity|footer|reserve|map)\.[\w.]+)\s*</)
    if (key) fail(`untranslated key: ${key[1]}`)
  }
}

for (const [href, from] of links) {
  if (!withFaqDetails && /\/faq\/./.test(href)) continue
  const target = file(href.slice(1))
  if (!existsSync(join(target, 'index.html')) && !(existsSync(target) && statSync(target).isFile())) errors.push(`/${from} links to a missing page: ${href}`)
}

for (const page of spanishAndEnglish) {
  for (const prefix of ['', '/en']) {
    if (!sitemap.includes(`${site}${prefix}/${page}<`)) errors.push(`${prefix}/${page}: not in the sitemap`)
  }
}
for (const f of ['404.html', 'robots.txt', 'llms.txt', 'sitemap_index.xml']) {
  if (!existsSync(file(f))) errors.push(`${f} missing`)
}
if (withFaqDetails) {
  for (const locale of locales) {
    const expected = JSON.parse(readFileSync(`i18n/locales/${locale}.json`, 'utf8')).faq.items.length
    const dir = file(`${locale === 'es' ? '' : `${locale}/`}faq`)
    const found = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory()).length : 0
    if (found < expected) errors.push(`${locale}: ${found} of ${expected} FAQ pages`)
  }
}

if (errors.length) {
  console.error(`${errors.length} problems in ${root}:\n- ${errors.slice(0, 40).join('\n- ')}`)
  process.exit(1)
}
console.log(`${pages} main pages and ${links.size} internal links checked, no problems`)
