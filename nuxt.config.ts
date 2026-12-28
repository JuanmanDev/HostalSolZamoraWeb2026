import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { slugify } from './app/utils/slugify'

// Build-time discovery of room images
const roomsDir = join(process.cwd(), 'public/images/rooms')
const roomImages: Record<string, string[]> = {}

if (existsSync(roomsDir)) {
  const entries = readdirSync(roomsDir)
  for (const entry of entries) {
    const fullPath = join(roomsDir, entry)
    if (statSync(fullPath).isDirectory()) {
      const files = readdirSync(fullPath)
        .filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f))
        .sort()
        .map(f => `/images/rooms/${entry}/${f}`)

      if (files.length > 0) {
        roomImages[entry] = files
      }
    }
  }

  const rootFiles = readdirSync(roomsDir)
    .filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f))
    .map(f => `/images/rooms/${f}`)

  if (rootFiles.length > 0) {
    roomImages['General'] = rootFiles
    if (!roomImages['Entrada']) {
      roomImages['Entrada'] = rootFiles
    }
  }
}

// Build-time FAQ slug map: { [locale]: slug[] }, aligned by item index.
// Each locale slugifies its own question text, so /faq/<slug> differs per
// language; the detail page uses this map for hreflang and the language
// switcher. Indexes must line up across locales (same questions, same order).
const localesDir = join(process.cwd(), 'i18n/locales')
const faqSlugs: Record<string, string[]> = {}
for (const file of readdirSync(localesDir).filter(f => f.endsWith('.json'))) {
  const items = JSON.parse(readFileSync(join(localesDir, file), 'utf8')).faq?.items ?? []
  // vue-i18n literal interpolation ({'@'}) resolves to the bare character
  faqSlugs[file.replace(/\.json$/, '')] = items.map((item: { q: string }) =>
    slugify(item.q.replace(/\{'(.*?)'\}/g, '$1')))
}
const faqCounts = new Set(Object.values(faqSlugs).map(s => s.length))
if (faqCounts.size > 1) {
  console.warn('[faq] locales have different FAQ item counts; hreflang for /faq/<slug> will be wrong:',
    Object.fromEntries(Object.entries(faqSlugs).map(([l, s]) => [l, s.length])))
}
const faqRoutes = Object.entries(faqSlugs).flatMap(([locale, slugs]) =>
  slugs.map(slug => encodeURI(`${locale === 'es' ? '' : `/${locale}`}/faq/${slug}`)))

export default defineNuxtConfig({
  compatibilityDate: '2025-05-01',



  modules: [
    '@nuxtjs/i18n',
    '@nuxt/scripts',
    '@nuxt/image',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
    'nuxt-og-image',
    'nuxt-ai-ready',
    'nuxt-link-checker',
    'nuxt-schema-org',
    'nuxt-seo-utils',
    'nuxt-skew-protection',
    'nuxt-umami',
    '@nuxt/fonts'
  ],

  linkChecker: {
    enabled: true,
    runOnBuild: true,
    // Ignore the base URL case because GitHub Pages requires the repo name case
    excludeLinks: [
      '/HostalSolZamoraWeb2026/**',
      'https://hostalsolzamora.com/**',
    ],
    // Skip checking certain rules that are too noisy or unavoidable
    skipInspections: [
      'no-uppercase-chars',
      'link-text',
      'no-trailing-slash',
    ],
    // Only report real errors (404s) to keep logs clean
    report: {
      html: false,
      markdown: false,
    },
    showLiveInspections: false,
  },

  umami: {
    host: 'https://umami.hostalsolzamora.com',
    id: '9afca95c-0468-4ef2-adb0-5bfc7bf15889',
    ignoreLocalhost: true,
    autoTrack: true,
  },

  // ── Site identity (sitemap, robots, og-image read this) ───────────────────
  site: {
    url: 'https://hostalsolzamora.com',
    name: 'Hostal Sol Zamora',
    description: 'Hostal boutique en el centro histórico de Zamora. Habitaciones nórdicas, baño privado, WiFi y un precio bajo.',
    defaultLocale: 'es',
    trailingSlash: false,
    indexable: true,
  },

  // ── Sitemap ────────────────────────────────────────────────────────────────
  sitemap: {
    xsl: false,
    credits: false,
    // Image discovery emitted ~700 double-escaped /_ipx URLs per locale (404s).
    discoverImages: false,
    discoverVideos: false,
    // Legal pages are noindex — keep them out of the sitemap.
    exclude: [
      '/politica-de-cookies-ue',
      '/terminos-y-condiciones',
      '/*/politica-de-cookies-ue',
      '/*/terminos-y-condiciones',
    ],
  },

  // ── Robots ─────────────────────────────────────────────────────────────────
  robots: {
    sitemap: 'https://hostalsolzamora.com/sitemap_index.xml',
    allow:   ['/llms.txt'],
    // Legal pages are noindex via meta; disallowing them would hide the noindex.
    disallow: [],
    // AI crawlers welcome — llms.txt provides machine-readable site info
    blockAiBots: false,
    // Fix: Nuxt Robots cannot generate robots.txt when using a base URL
    robotsTxt: false,
  },

  // ── OG Image ───────────────────────────────────────────────────────────────
  ogImage: {
    enabled: true,
    // Matches the 1200x630 layout of OgImage/HostalSol (the module defaults to 600)
    defaults: { width: 1200, height: 630 },
  },

  // Public runtime config — overridable with NUXT_PUBLIC_SITE_URL env var
  runtimeConfig: {
    // Server-only (not shipped to the client); read by /api/faq-slugs/:index
    faqSlugs,
    public: {
      siteUrl: 'https://hostalsolzamora.com',
      siteName: 'Hostal Sol Zamora',
      defaultOgImage: '/images/og-default.jpg',
    },
  },

  vite: {
    server: {
      allowedHosts: ['89a4-79-116-52-42.ngrok-free.app'],
    },
  },

  image: {
    dir: join(process.cwd(), 'public'),
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
      '3xl': 1920, // Pantallas Full HD
    },
    densities: [1, 2],
    quality: 75,
    // webp only: every supported browser handles it, and one <source> per
    // <picture> halves the srcset markup in the prerendered HTML.
    format: ['webp'],
    sharp: {
      rotate: true
    },
    ipx: {
      sharpOptions: {
        autoOrient: true,
      },
    },
  },

  css: ['~/assets/css/main.css', 'vue3-carousel/dist/carousel.css'],

  // Self-hosted via @nuxt/fonts (was a render-blocking Google Fonts stylesheet).
  fonts: {
    families: [
      { name: 'Cormorant Garamond', provider: 'google', weights: [400, 500, 600], styles: ['normal', 'italic'] },
      { name: 'Plus Jakarta Sans',  provider: 'google', weights: [400, 500, 600, 700] },
    ],
  },

  appConfig: {
    roomImages,
  },

  i18n: {
    seo: false,
    baseUrl: 'https://hostalsolzamora.com',
    bundle: { optimizeTranslationDirective: false },
    langDir: 'locales',
    locales: [
      { code: 'es', file: 'es.json', name: 'Español',    language: 'es-ES' },
      { code: 'en', file: 'en.json', name: 'English',    language: 'en-GB' },
      { code: 'pt', file: 'pt.json', name: 'Português',  language: 'pt-PT' },
      { code: 'fr', file: 'fr.json', name: 'Français',   language: 'fr-FR' },
      { code: 'de', file: 'de.json', name: 'Deutsch',    language: 'de-DE' },
      { code: 'it', file: 'it.json', name: 'Italiano',   language: 'it-IT' },
      { code: 'nl', file: 'nl.json', name: 'Nederlands', language: 'nl-NL' },
      { code: 'ro', file: 'ro.json', name: 'Română',     language: 'ro-RO' },
      { code: 'ru', file: 'ru.json', name: 'Русский',    language: 'ru-RU' },
      { code: 'uk', file: 'uk.json', name: 'Українська', language: 'uk-UA' },
      { code: 'pl', file: 'pl.json', name: 'Polski',     language: 'pl-PL' },
      { code: 'el', file: 'el.json', name: 'Ελληνικά',   language: 'el-GR' },
      { code: 'gl', file: 'gl.json', name: 'Galego',     language: 'gl-ES' },
      { code: 'ca', file: 'ca.json', name: 'Català',     language: 'ca-ES' },
      { code: 'eu', file: 'eu.json', name: 'Euskara',    language: 'eu-ES' },
      { code: 'ar', file: 'ar.json', name: 'العربية',    language: 'ar-MA', dir: 'rtl' },
      { code: 'zh', file: 'zh.json', name: '中文',        language: 'zh-CN' },
      { code: 'ko', file: 'ko.json', name: '한국어',       language: 'ko-KR' },
      { code: 'ja', file: 'ja.json', name: '日本語',       language: 'ja-JP' },
      { code: 'wo', file: 'wo.json', name: 'Wolof',      language: 'wo-SN' },
      { code: 'zgh', file: 'zgh.json', name: 'Tamaziɣt', language: 'zgh-MA' },
    ],
    defaultLocale: 'es',
    strategy: 'prefix_except_default',
    lazy: true,
    // No automatic redirect on "/": it made crawlers (Bing) index the English
    // title for the Spanish homepage and cost a full reload on mobile.
    // Visitors switch language with the navbar LangSwitcher.
    detectBrowserLanguage: false,
    // Every locale uses the file-based (Spanish) slugs, e.g. /en/galeria.
    // The previous `pages` map was never applied (needs customRoutes: 'config'),
    // so its English slugs only existed in the sitemap as soft 404s.
  },

  // Route rules: 301-redirect old WordPress URLs to new equivalents,
  // pre-render every page at build time, and set aggressive cache
  // headers for static asset paths.
  routeRules: {
    '/**': {
      headers: {
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Content-Security-Policy': "frame-ancestors 'self';"
      }
    },
    // Legacy WordPress URLs → new Nuxt routes (nginx.conf serves real 301s;
    // these only matter for `nuxi preview` / dev)
    '/habitaciones':              { redirect: { to: '/galeria',                statusCode: 301 } },
    '/sobre-nosotros-cercania':   { redirect: { to: '/sobre-nosotros',         statusCode: 301 } },
    '/aviso-legal':               { redirect: { to: '/terminos-y-condiciones', statusCode: 301 } },
    '/ifeza':                     { redirect: { to: '/parking',                statusCode: 301 } },

    // Generated OG images only for Spanish and the main English pages, to keep
    // the build fast. Everything else falls back to runtimeConfig defaultOgImage.
    '/en/faq/**': { ogImage: false },
    '/pt/**': { ogImage: false },
    '/fr/**': { ogImage: false },
    '/de/**': { ogImage: false },
    '/it/**': { ogImage: false },
    '/nl/**': { ogImage: false },
    '/ro/**': { ogImage: false },
    '/ru/**': { ogImage: false },
    '/uk/**': { ogImage: false },
    '/pl/**': { ogImage: false },
    '/el/**': { ogImage: false },
    '/gl/**': { ogImage: false },
    '/ca/**': { ogImage: false },
    '/eu/**': { ogImage: false },
    '/ar/**': { ogImage: false },
    '/zh/**': { ogImage: false },
    '/ko/**': { ogImage: false },
    '/ja/**': { ogImage: false },
    '/wo/**': { ogImage: false },
    '/zgh/**': { ogImage: false },

    // Aggressively cache fingerprinted assets (Nuxt build output + IPX images).
    // The hash in the filename means the URL changes whenever the content changes,
    // so a 1-year immutable cache is safe.
    '/_nuxt/**':                  { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/_ipx/**':                   { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    // Static images in /public — long-cache but not immutable (filenames are stable).
    '/images/**':                 { headers: { 'cache-control': 'public, max-age=2592000, stale-while-revalidate=86400' } },

    // Pre-render every page at build time for max performance.
    '/**':                        { prerender: true },
  },

  // Crawler follows internal links so prerender catches every page
  // declared in i18n.pages. /sitemap.xml and /robots.txt are emitted
  // by their respective modules and don't need explicit listing.
  // Crawler follows internal links so prerender catches every page
  nitro: {
    hooks: {
      'prerender:generate'(route) {
        if (route.route?.startsWith('/_ipx/')) {
          const cachePath = join(process.cwd(), '.ipx-cache', decodeURI(route.route).replace('/_ipx/', ''))
          if (existsSync(cachePath)) {
            route.skip = true
          }
        }
      }
    },
    prerender: {
      crawlLinks: true,
      // FAQ detail pages are linked from /faq, but list them so none depend on the crawler
      // Not in dev: Nuxt turns each route into a client route rule, and ~2,350 of them
      // overflow the browser stack ("Maximum call stack size exceeded"), so nothing hydrates.
      routes: process.env.NODE_ENV === 'development' ? [] : faqRoutes,
      failOnError: false,
      ignoreErrors: true,
      // Aumentado a 4. Renderizará 4 páginas a la vez. 
      // Al haber aumentado la RAM a 6GB en el workflow, aguantará sin problemas.
      concurrency: 2, 
    },
  },

  experimental: {
    viewTransition: true
  },

  app: {
    pageTransition: { name: 'page' },
    head: {
      link: [
        { rel: 'dns-prefetch', href: 'https://www.youtube.com' },
        { rel: 'dns-prefetch', href: 'https://maps.google.com' },
        // Favicons & manifest (files added under /public)
        { rel: 'icon',             href: '/favicon.ico',          sizes: 'any' },
        { rel: 'icon',             href: '/favicon.svg',          type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
        { rel: 'manifest',         href: '/site.webmanifest' },
      ],
      meta: [
        { name: 'theme-color',                content: '#687e56' },
        { name: 'format-detection',           content: 'telephone=no' },
        { name: 'apple-mobile-web-app-title', content: 'Hostal Sol' },
        { name: 'application-name',           content: 'Hostal Sol Zamora' },
      ],
    },
  },
})