<template>
  <nav class="navbar" :class="{ 'navbar--solid': scrolled }">
    <div class="navbar__inner">
      <NuxtLink :to="localePath('index')" class="navbar__logo-btn" @click.prevent="handleLogoClick" aria-label="Hostal Sol Zamora">
        <span class="navbar__logo-desktop">
          <NuxtImg :src="LOGO_ICON_SVG" alt="" class="navbar__logo-icon" width="64" height="64" />
          <NuxtImg :src="LOGO_TEXT_SVG" alt="Hostal Sol Zamora" class="navbar__logo-type" width="200" height="48" />
        </span>
        <NuxtPicture
          :src="LOGO_SVG"
          alt="Hostal Sol Zamora"
          class="navbar__logo-mobile"
          width="160"
          height="36"
        />
      </NuxtLink>

      <div class="navbar__spacer" />

      <div class="navbar__desktop">
        <template v-for="link in desktopLinks" :key="link.key">
          <button
            v-if="link.section"
            :class="['navbar__link', { 'navbar__link--cta': link.cta }]"
            @click="handleSectionNav(link.section!)"
          >
            {{ t(`nav.${link.key}`) }}
          </button>
          <NuxtLink
            v-else
            :to="link.route!"
            :class="['navbar__link', { 'navbar__link--cta': link.cta }]"
          >
            {{ t(`nav.${link.key}`) }}
          </NuxtLink>
        </template>
        <UiGlobalSearch :solid="scrolled" />
        <LayoutLangSwitcher />
      </div>
      
      <div class="navbar__mobile">
        <NuxtLink :to="localePath('reserva')" class="navbar__cta-button">
          {{ t('nav.reserve') }}
        </NuxtLink> 

        <UiGlobalSearch :solid="scrolled" />
        
        <button class="navbar__hamburger" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen" aria-label="Menu">
          <LucideIcon :name="menuOpen ? 'x' : 'menu'" :size="22" :color="scrolled ? 'var(--dark)' : '#fff'" />
        </button>
      </div>
    </div>

    <Transition name="slide-down">
      <div v-if="menuOpen" class="navbar__dropdown">
        <div class="navbar__dropdown-link navbar__dropdown-link--accent">
          <LayoutLangSwitcher />
        </div>
        <template v-for="link in navLinks" :key="link.key">
          <button
            v-if="link.section"
            :class="['navbar__dropdown-link', { 'navbar__dropdown-link--accent': link.cta }]"
            @click="handleMobileSectionNav(link.section!)"
          >
            {{ t(`nav.${link.key}`) }}
          </button>
          <NuxtLink
            v-else
            :to="link.route!"
            :class="['navbar__dropdown-link', { 'navbar__dropdown-link--accent': link.cta }]"
            @click="menuOpen = false"
          >
            {{ t(`nav.${link.key}`) }}
          </NuxtLink>
        </template>
      </div>
    </Transition>
  </nav>
</template>

<script setup lang="ts">
import { LOGO_SVG, LOGO_ICON, LOGO_ICON_SVG, LOGO_TEXT_SVG } from '~/composables/useRooms'

const { t } = useI18n()
const localePath = useLocalePath()
const { scrollTo } = useScrollTo()
const route = useRoute()
const router = useRouter()

const props = defineProps<{ solidFromStart?: boolean }>()

const _scrolled = ref(false)
const scrolled  = computed(() => props.solidFromStart || _scrolled.value)
const menuOpen  = ref(false)

// Note: 'about' and 'contact' show up only inside the mobile drawer
// to keep the desktop bar visually balanced. Both have dedicated pages
// (/sobre-nosotros, /contacto) and footer links.
const navLinks = computed(() => [
  { key: 'home',    section: 'hero', route: null,                          cta: false, mobileOnly: false },
  { key: 'rooms',   section: null,   route: localePath('galeria'),         cta: false, mobileOnly: false },
  { key: 'parking', section: null,   route: localePath('parking'),         cta: false, mobileOnly: false },
  { key: 'faq',     section: null,   route: localePath('faq'),             cta: false, mobileOnly: false },
  { key: 'checkin', section: null,   route: localePath('checkin'),         cta: false, mobileOnly: false },
  { key: 'about',   section: null,   route: localePath('sobre-nosotros'),  cta: false, mobileOnly: true  },
  { key: 'contact', section: null,   route: localePath('contacto'),        cta: false, mobileOnly: true  },
  { key: 'reserve', section: null,   route: localePath('reserva'),         cta: true,  mobileOnly: false },
])
const desktopLinks = computed(() => navLinks.value.filter(l => !l.mobileOnly))

const homePath = computed(() => localePath('index'))

function handleLogoClick() {
  if (route.path === homePath.value) {
    scrollTo('hero')
  } else {
    router.push(homePath.value)
  }
}

function handleSectionNav(id: string) {
  if (route.path === homePath.value) {
    scrollTo(id)
  } else {
    router.push(homePath.value)
  }
}

function handleMobileSectionNav(id: string) {
  menuOpen.value = false
  if (route.path === homePath.value) {
    scrollTo(id)
  } else {
    router.push(homePath.value)
  }
}

onMounted(() => {
  const handler = () => { _scrolled.value = window.scrollY > 20 }
  window.addEventListener('scroll', handler, { passive: true })
  onUnmounted(() => window.removeEventListener('scroll', handler))
})
</script>

<style scoped>
.navbar {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 900;
  padding: 0 max(24px, 3vw);
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border-bottom: 1px solid transparent;
  transition: background 0.35s, border-color 0.35s, backdrop-filter 0.35s;
}

.navbar--solid {
  background: rgba(250, 248, 243, 0.82);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom-color: var(--border);
}

.navbar__inner {
  max-width: 1600px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  height: 64px;
  gap: 12px;
}

.navbar__logo-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  display: flex;
  align-items: center;
}
.navbar__logo-desktop {
  display: none;
  align-items: center;
  gap: 10px;
}

.navbar__logo-mobile {
  height: 36px;
  display: block;
  filter: brightness(10);
  transition: filter 0.35s;
}
.navbar--solid .navbar__logo-mobile { filter: none; }

.navbar__logo-icon {
  height: 4rem;
  display: block;
  filter: brightness(10);
  transition: filter 0.35s;
}
.navbar--solid .navbar__logo-icon { filter: none; }

.navbar__logo-type {
  margin-top: 8px;
  height: 3rem;
  display: block;
  filter: brightness(10);
  transition: filter 0.35s;
}
.navbar--solid .navbar__logo-type { filter: none; }
@media (max-width: 1000px) {
  .navbar__logo-type {
    height: 2rem;
  }
}

.navbar__spacer { flex: 1; }

.navbar__desktop {
  display: flex;
  gap: 2px;
  align-items: center;
}

.navbar__link {
  background: none;
  border: none;
  padding: 6px 12px;
  min-height: 40px;
  cursor: pointer;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  color: rgba(255,255,255,0.9);
  transition: color 0.2s, background 0.2s, opacity 0.2s;
  border-radius: 6px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
}
.navbar--solid .navbar__link { color: var(--dark); }
.navbar__link:hover { color: var(--green); }
.navbar--solid .navbar__link:hover { color: var(--green); }

.navbar__link--cta {
  background: var(--green);
  color: #fff !important;
  border-radius: 8px;
  padding: 8px 18px;
  font-weight: 700;
}
.navbar__link--cta:hover { opacity: 0.85; color: #fff !important; }

.navbar__mobile {
  display: none;
  align-items: center;
  gap: 10px;
}
.navbar__hamburger {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
}

.navbar__dropdown {
  background: var(--cream);
  border-top: 1px solid var(--border);
  padding: 8px 0 16px;
}
.navbar__dropdown-link {
  display: block;
  width: 100%;
  text-align: left;
  padding: 12px 24px;
  background: none;
  border: none;
  font-family: inherit;
  font-size: 15px;
  cursor: pointer;
  color: var(--dark);
  text-decoration: none;
  transition: background 0.15s;
}
.navbar__dropdown-link:hover { background: var(--green-light); }
.navbar__dropdown-link--accent { color: var(--green); font-weight: 700; }

@media (max-width: 850px) {
  .navbar__desktop  { display: none; }
  .navbar__mobile   { display: flex; flex-shrink: 0; }
  /* The logo gives way first: otherwise the menu button is pushed off screen */
  .navbar__logo-btn { flex-shrink: 1; min-width: 0; }
}

/* 320px phones: logo, booking, search and menu buttons did not fit in one row */
@media (max-width: 360px) {
  .navbar           { padding: 0 12px; }
  .navbar__inner    { gap: 6px; }
  .navbar__mobile   { gap: 6px; }
}

@media (min-width: 850px) {
  .navbar__logo-desktop { display: flex; }
  .navbar__logo-mobile  { display: none; }
}

.slide-down-enter-active, .slide-down-leave-active { transition: opacity 0.2s, transform 0.2s; }
.slide-down-enter-from, .slide-down-leave-to { opacity: 0; transform: translateY(-8px); }

.navbar__cta-button {
  background: var(--green);
  color: #fff !important;
  border-radius: 8px;
  padding: 8px 18px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  font-weight: 700;
  border: none;
  cursor: pointer;
  font-family: inherit;
  font-size: 13.5px;
  transition: opacity 0.2s, color 0.2s;
}

</style>

<style>

/* The nav prefix outweighs LangSwitcher's scoped rule whatever order the CSS loads in */
nav.navbar--solid .lang__trigger,
nav .navbar__dropdown .lang__trigger {
  color: var(--dark) ;
  border: 1px solid var(--border) ;
}
</style>
