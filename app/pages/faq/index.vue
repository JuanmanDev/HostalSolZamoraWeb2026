<template>
  <div class="faq-page">
    <!-- Navbar -->
        <!-- Background decorative elements -->
    <div class="clover-decoration clover-decoration--left">
      <img src="/images/logo-clover.png" alt="" aria-hidden="true" />
    </div>
    <div class="clover-decoration clover-decoration--right">
      <img src="/images/logo-clover.png" alt="" aria-hidden="true" />
    </div>

    <main class="page-content">
      <section id="faq-intro">
        <UiSectionTag>{{ t('nav.faq') }}</UiSectionTag>
        <h1 class="page-heading" style="view-transition-name: page-heading">{{ t('pages.faq.heading') }}</h1>
        <p class="page-lead" style="view-transition-name: page-lead">{{ t('pages.faq.lead') }}</p>
      </section>

      <!-- Info grid -->
      <section id="faq-info" class="faq-info-grid">
        <div v-for="tile in infoTiles" :key="tile.labelKey" class="faq-info-card">
          <LucideIcon :name="tile.icon" :size="22" color="var(--green)" />
          <div class="faq-info-card__label">{{ t(`contact.${tile.labelKey}`) }}</div>
          <div class="faq-info-card__val">{{ t(`contact.${tile.valKey}`) }}</div>
        </div>
      </section>

      <!-- Search -->
      <section id="faq-search" class="faq-search">
        <LucideIcon name="zoom-in" :size="17" color="var(--dark-muted)" class="faq-search__icon" />
        <input
          v-model="query"
          type="search"
          :placeholder="t('pages.faq.searchPlaceholder')"
          class="faq-search__input"
        />
      </section>

      <!-- List (always shows all items) -->
      <section id="faq-list" class="faq-list">
        <div 
          v-for="(item, i) in allItems" 
          :key="i" 
          :id="item.slug"
          class="faq-item"
          :class="{ 'faq-item--highlight': isMatch(item) }"
          :style="`view-transition-name: faq-item-${item.slug}`"
        >
          <h2 class="faq-item__heading">
            <button class="faq-item__q" :aria-expanded="openIndices.includes(i)" @click="toggle(i)">
              <span v-html="highlight(item.q)" :style="`view-transition-name: faq-q-${item.slug}`" />
              <LucideIcon :name="openIndices.includes(i) ? 'minus' : 'plus'" :size="18" color="var(--green)" />
            </button>
          </h2>
          <Transition name="expand">
            <!-- v-show (not v-if): answers stay in the prerendered HTML for crawlers -->
            <div v-show="openIndices.includes(i)" class="faq-item__a">
              <p class="faq-item__a-text">{{ item.a }}</p>
              <div v-if="item.links?.length || item.slug" class="faq-item__links">
                <NuxtLink
                  v-if="item.slug"
                  :to="localePath(`/faq/${item.slug}`)"
                  class="faq-item__link faq-item__link--subpage"
                >
                  <LucideIcon name="link" :size="14" />
                  {{ t('faq.directLink') }}
                </NuxtLink>
                <NuxtLink
                  v-for="(link, li) in item.links"
                  :key="li"
                  :to="link.url.startsWith('/') ? localePath(link.url.substring(1)) : link.url"
                  class="faq-item__link"
                >
                  <LucideIcon v-if="link.icon" :name="link.icon" :size="14" />
                  {{ link.label }}
                </NuxtLink>
              </div>
            </div>
          </Transition>
        </div>
      </section>

      <!-- Contact buttons -->
      <section id="faq-contact" class="faq-contact-btns">
        <a href="tel:+34980533152" class="faq-contact-btn">
          <LucideIcon name="phone" :size="18" color="#fff" />
          <div>
            <div class="faq-contact-btn__label">{{ t('faq.callLabel') }}</div>
            <div class="faq-contact-btn__val">+34 980 533 152</div>
          </div>
        </a>
        <a href="https://wa.me/34639980253" target="_blank" rel="noopener noreferrer" class="faq-contact-btn faq-contact-btn--wa">
          <LucideIcon name="message-circle" :size="18" color="#fff" />
          <div>
            <div class="faq-contact-btn__label">{{ t('faq.waLabel') }}</div>
            <div class="faq-contact-btn__val">+34 639 980 253</div>
          </div>
        </a>
        <a href="mailto:hostalsol@outlook.com" class="faq-contact-btn faq-contact-btn--email">
          <LucideIcon name="mail" :size="18" color="#fff" />
          <div>
            <div class="faq-contact-btn__label">{{ t('faq.emailLabel') }}</div>
            <div class="faq-contact-btn__val">hostalsol@outlook.com</div>
          </div>
        </a>
      </section>
    </main>

      </div>
</template>

<script setup lang="ts">
import type { FaqItem } from '~/types'
import { slugify } from '~/utils/slugify'
const { t, tm, rt } = useI18n()
const route = useRoute()
const router = useRouter()
const localePath = useLocalePath()

useSeo({
  title:       computed(() => t('pages.faq.title')),
  description: computed(() => t('pages.faq.description')),
  type:        'website',
})

defineOgImage('HostalSol', {
  title:    t('ogImage.faq.title'),
  subtitle: t('pages.faq.description'),
  location: t('ogImage.location'),
  area:     t('about.chips.location'),
})

const allItems = computed(() =>
  (tm('faq.items') as any[]).map((item: any) => ({
    q: rt(item.q),
    a: rt(item.a),
    slug: slugify(rt(item.q)),
    tags: item.tags?.map((tag: any) => rt(tag)) as string[] | undefined,
    links: item.links?.map((l: any) => ({
      label: rt(l.label),
      url: rt(l.url),
      icon: rt(l.icon),
    })),
  })) as FaqItem[]
)

const query = ref((route.query.q as string) || '')
const openIndices = ref<number[]>([])
let searchDebounceTimer: any = null

function updateUrlQuery() {
  const newQuery: any = {}
  if (query.value.trim()) {
    newQuery.q = query.value
  }
  if (openIndices.value.length === 1 && !query.value.trim()) {
     // Only save the open question index in URL if no search is active
     newQuery.open = openIndices.value[0]?.toString()
  }
  
  router.replace({ query: newQuery })
}

function scrollToItem(index: number) {
  nextTick(() => {
    // Wait for the Vue transition to finish before scrolling
    setTimeout(() => {
      const el = document.getElementById(allItems.value[index]?.slug ?? '')
      if (el) {
         // Check if element fits in viewport
         const rect = el.getBoundingClientRect()
         const fitsInViewport = rect.top >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight)
         
         if (!fitsInViewport) {
           el.scrollIntoView({ behavior: 'smooth', block: 'center' })
         }
      }
    }, 300) // Match or slightly exceed CSS transition duration
  })
}

function toggle(index: number) {
  const isOpening = !openIndices.value.includes(index)
  if (openIndices.value.includes(index)) {
    openIndices.value = openIndices.value.filter(i => i !== index)
  } else {
    // If we are searching, allow multiple. Otherwise, behave like accordion.
    if (query.value.trim()) {
       openIndices.value.push(index)
    } else {
       openIndices.value = [index]
       scrollToItem(index)
    }
  }
  updateUrlQuery()

  try {
    const umami = { track: typeof umTrackEvent !== 'undefined' ? umTrackEvent : () => {} }
    const item = allItems.value[index]
    if (item) {
      umami.track('faq-toggle', {
        question: item.q,
        index: index,
        action: isOpening ? 'open' : 'close',
        path: window.location.pathname
      })
    }
  } catch (e) {
    console.warn('Umami not initialized:', e)
  }
}

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function isMatch(item: FaqItem): boolean {
  if (!query.value.trim()) return false
  const q = normalize(query.value)
  return (
    normalize(item.q).includes(q) ||
    normalize(item.a).includes(q) ||
    (item.tags?.some(tag => normalize(tag).includes(q)) ?? false)
  )
}

// Watch query to auto-open matches and scroll
watch(query, (newQuery) => {
  if (!newQuery.trim()) {
    openIndices.value = []
    updateUrlQuery()
    return
  }

  const matches = allItems.value
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => isMatch(item))
  
  openIndices.value = matches.map(m => m.index)
  updateUrlQuery()

  if (matches.length > 0) {
    const firstMatchIndex = matches[0]?.index
    nextTick(() => {
      const el = document.getElementById(allItems.value[firstMatchIndex ?? -1]?.slug ?? '')
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    })
  }

  // Debounced Umami tracking
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  const trimmed = newQuery.trim()
  if (trimmed) {
    searchDebounceTimer = setTimeout(() => {
      try {
        const umami = { track: typeof umTrackEvent !== 'undefined' ? umTrackEvent : () => {} }
        umami.track('faq-search', {
          query: trimmed,
          resultsCount: matches.length,
          path: window.location.pathname
        })
      } catch (e) {
        console.warn('Umami not initialized:', e)
      }
    }, 1500)
  }
})

// Initialize state from URL on mount
onMounted(() => {
  // Deep link: /faq#<question-slug>
  const hashSlug = decodeURIComponent(route.hash.replace(/^#/, ''))
  if (hashSlug && !query.value) {
    const idx = allItems.value.findIndex(item => item.slug === hashSlug)
    if (idx >= 0) {
      openIndices.value = [idx]
      scrollToItem(idx)
      return
    }
  }
  if (route.query.open && !query.value) {
    const idx = parseInt(route.query.open as string, 10)
    if (!isNaN(idx) && idx >= 0 && idx < allItems.value.length) {
      openIndices.value = [idx]
      scrollToItem(idx)
    }
  }
})

function highlight(text: string): string {
  if (!query.value.trim()) return text
  const escaped = query.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="hl">$1</mark>')
}

const infoTiles = [
  { icon: 'key',        labelKey: 'checkin',   valKey: 'checkinVal' },
  { icon: 'log-out',    labelKey: 'checkout',  valKey: 'checkoutVal' },
  { icon: 'clock',      labelKey: 'attention', valKey: 'attentionVal' },
  { icon: 'moon',       labelKey: 'sunday',    valKey: 'sundayVal' },
  { icon: 'paw-print',  labelKey: 'pets',      valKey: 'petsVal' },
  { icon: 'building-2', labelKey: 'floor',     valKey: 'floorVal' },
]

// JSON-LD FAQPage. Google retired FAQ rich results for all sites on
// 7 May 2026; kept as structured Q&A only. Strip HTML so text is plain.
function plain(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/\{'@'\}/g, '@')
    .replace(/\s+/g, ' ')
    .trim()
}

// nuxt-schema-org already types this page's WebPage node as FAQPage; attach
// the questions to it instead of emitting a second, separate FAQPage.
useSchemaOrg(allItems.value.map(item => defineQuestion({
  name: plain(item.q),
  acceptedAnswer: plain(item.a),
})))
</script>

<style scoped>
.faq-page {
  position: relative;
  min-height: 100vh;
  overflow-x: hidden;
}

.clover-decoration {
  position: fixed;
  z-index: -1;
  opacity: 0.1;
  /* width: min(600px, 45vw); */
  pointer-events: none;
  filter: grayscale(0.5);
}
.clover-decoration img {
  width: 100%;
  height: auto;
}

.clover-decoration--left {
  left: -75%;
  top: 20%;
  animation: float-slow-up 30s ease-in-out infinite alternate;
}

.clover-decoration--right {
  right: -75%;
  bottom: 10%;
  animation: float-slow-down 35s ease-in-out infinite alternate;
}

@keyframes float-slow-up {
  0% { transform: translateY(10%) rotate(-5deg); }
  100% { transform: translateY(-10%) rotate(5deg); }
}

@keyframes float-slow-down {
  0% { transform: translateY(-10%) rotate(5deg); }
  100% { transform: translateY(10%) rotate(-5deg); }
}

.page-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 100px max(24px, 5vw) 80px;
  position: relative;
}

.page-heading {
  font-size: clamp(2.2rem, 5vw, 4rem);
  font-weight: 500;
  line-height: 1.1;
  margin-bottom: 14px;
  max-width: 1000px;
}

.page-lead {
  color: var(--dark-muted);
  font-size: 16px;
  line-height: 1.75;
  max-width: 700px;
  margin-bottom: 40px;
}

.faq-contact-btns {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 48px;
  margin-bottom: 40px;
  max-width: 1000px;
}

.faq-contact-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--dark);
  color: #fff;
  border-radius: 12px;
  padding: 14px 20px;
  text-decoration: none;
  transition: opacity 0.2s;
  min-width: 200px;
}
.faq-contact-btn:hover { opacity: 0.85; }
.faq-contact-btn--wa { background: var(--whatsapp); }
.faq-contact-btn--email { background: #1565c0; }

.faq-contact-btn__label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  opacity: 0.7;
}
.faq-contact-btn__val {
  font-size: 14px;
  font-weight: 700;
  margin-top: 2px;
}

@media (max-width: 800px) {
  .faq-contact-btn { width: 100%; }
}

.faq-search {
  position: relative;
  max-width: 600px;
  margin-bottom: 40px;
}
.faq-search__icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}
.faq-search__input {
  width: 100%;
  padding: 14px 18px 14px 46px;
  border-radius: 10px;
  border: 1.5px solid var(--border);
  background: #fff;
  font-family: inherit;
  font-size: 15px;
  color: var(--dark);
  outline: none;
  transition: border-color 0.2s;
}
.faq-search__input:focus { border-color: var(--green); }

.faq-list { 
  display: flex; 
  flex-direction: column; 
  gap: 8px; 
  margin-bottom: 48px; 
  max-width: 1000px;
}

.faq-item {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: box-shadow 0.3s, transform 0.3s, border-color 0.3s;
  border: 1px solid transparent;
}
.faq-item--highlight {
  border-color: var(--green);
  box-shadow: 0 4px 12px rgba(104, 126, 86, 0.15);
  transform: translateY(-2px);
}

.faq-item__heading {
  margin: 0;
  font: inherit;
}

.faq-item__q {
  width: 100%;
  text-align: left;
  padding: 18px 20px;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  color: var(--dark);
  transition: background 0.15s;
}
.faq-item__q:hover { background: var(--green-light); }
.faq-item__a {
  padding: 0 20px 18px;
  color: var(--dark-muted);
  font-size: 14.5px;
  line-height: 1.75;
}
.faq-item__a-text { margin: 0 0 12px; }

.faq-item__links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.faq-item__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--green-light);
  color: var(--green);
  font-size: 13px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 8px;
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}
.faq-item__link:hover {
  background: var(--green);
  color: #fff;
}
.faq-item__link--subpage {
  background: #f1f5f9;
  color: var(--dark-muted);
}
.faq-item__link--subpage:hover {
  background: #e2e8f0;
  color: var(--dark);
}

:global(.hl) {
  background: rgba(104,126,86,0.2);
  border-radius: 3px;
  padding: 0 2px;
}

.faq-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  
  gap: 16px;
  margin: 48px 0 64px;
  width: 100%;
  max-width: 1275px;
}

@media (min-width: 1200px) {
  .faq-info-grid {
    width: min(1400px, 100vw - 2 * max(24px, 5vw));
    position: relative;
    left: 50%;
    transform: translateX(-50%);
  }
}

.faq-info-card {
  background: var(--green-light);
  border-radius: 12px;
  padding: 20px 16px;
  text-align: center;
}
.faq-info-card__label {
  color: var(--dark-muted);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 8px 0 4px;
}
.faq-info-card__val { color: var(--dark); font-weight: 700; font-size: 14px; }

/* Expand transition */
.expand-enter-active, .expand-leave-active {
  transition: opacity 0.2s, max-height 0.4s ease;
  max-height: 800px;
  overflow: hidden;
}
.expand-enter-from, .expand-leave-to { opacity: 0; max-height: 0; }
</style>
