<template>
  <div>
        <main class="page-content">
      <!-- Header -->
      <section id="parking-header" class="page-section">
        <UiSectionTag>Parking</UiSectionTag>
        <h1 class="page-heading" style="view-transition-name: page-heading">{{ t('pages.parking.heading') }}</h1>
        <p class="page-lead" style="view-transition-name: page-lead">{{ t('pages.parking.lead') }}</p>

        <div class="addr-card">
          <LucideIcon name="building-2" :size="24" color="var(--green)" />
          <div>
            <strong>{{ t('pages.parking.addressCard.title') }}</strong>
            <p class="addr-card__text">{{ t('pages.parking.addressCard.address') }}</p>
            <p class="addr-card__tip">{{ t('pages.parking.addressCard.tip') }}</p>
          </div>
        </div>
        <NuxtLink :to="localePath('checkin')" class="checkin-link">
          <LucideIcon name="key" :size="15" color="var(--green)" />
          {{ t('pages.parking.checkinLink') }}
        </NuxtLink>
      </section>

      <!-- Car/moto access -->
      <section id="car-access" class="page-section">
        <h2 class="section-heading">{{ t('pages.parking.carAccess') }}</h2>
        <p class="section-body">{{ t('pages.parking.carAccessDesc') }}</p>
        <div class="nav-apps">
          <a
            v-for="app in hostalNavApps"
            :key="app.name"
            :href="app.href"
            target="_blank"
            rel="noopener noreferrer"
            class="nav-app-btn"
            :style="{ background: app.color }"
          >
            <span v-if="app.svgPath" class="nav-app-btn__svg" v-html="app.svgPath" />
            <LucideIcon v-else :name="app.icon ?? 'navigation'" :size="14" color="#fff" />
            {{ app.name }}
          </a>
        </div>
      </section>

      <!-- Street parking -->
      <section id="street-parking" class="page-section">
        <h2 class="section-heading">{{ t('pages.parking.streetParking') }}</h2>
        <p class="section-body">{{ t('pages.parking.streetParkingDesc') }}</p>
        <div class="parking-grid">
          <div v-for="spot in streetSpots" :key="spot.name" class="parking-card">
            <div class="parking-card__top">
              <LucideIcon name="parking-square" :size="22" color="var(--green)" />
              <span :class="['parking-card__price', { 'parking-card__price--free': spot.free }]">{{ spot.price }}</span>
            </div>
            <div class="parking-card__name">{{ spot.name }}</div>
            <div class="parking-card__dist">
              <LucideIcon name="footprints" :size="12" color="var(--green)" /> {{ spot.walk }}
            </div>
            <p v-if="spot.note" class="parking-card__tip">{{ spot.note }}</p>
            <a :href="spot.mapsUrl" target="_blank" rel="noopener noreferrer" class="parking-card__nav">
              <LucideIcon name="navigation" :size="13" color="var(--green)" /> {{ t('pages.parking.navigate') }}
            </a>
          </div>
        </div>
      </section>

      <!-- Underground parking -->
      <section id="underground-parking" class="page-section">
        <h2 class="section-heading">{{ t('pages.parking.undergroundParking') }}</h2>
        <p class="section-body">{{ t('pages.parking.undergroundParkingDesc') }}</p>
        <div class="parking-grid">
          <div v-for="spot in undergroundSpots" :key="spot.name" class="parking-card parking-card--underground">
            <div class="parking-card__top">
              <LucideIcon name="warehouse" :size="22" color="var(--green)" />
              <span class="parking-card__price">{{ spot.price }}</span>
            </div>
            <div class="parking-card__name">{{ spot.name }}</div>
            <div class="parking-card__dist">
              <LucideIcon name="footprints" :size="12" color="var(--green)" /> {{ spot.walk }}
            </div>
            <p class="parking-card__tip">{{ spot.details }}</p>
            <div class="parking-card__actions">
              <a :href="spot.mapsUrl" target="_blank" rel="noopener noreferrer" class="parking-card__nav">
                <LucideIcon name="navigation" :size="13" color="var(--green)" /> {{ t('pages.parking.navigate') }}
              </a>
              <a v-if="spot.webUrl" :href="spot.webUrl" target="_blank" rel="noopener noreferrer" class="parking-card__nav">
                <LucideIcon name="external-link" :size="13" color="var(--green)" /> {{ t('pages.parking.web') }}
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- Map embed -->
      <section id="parking-map" class="page-section">
        <h2 class="section-heading">{{ t('map.title') }}</h2>
        <iframe
          src="https://maps.google.com/maps?q=Hostal+Sol,+Calle+Benavente,+2,+49014+Zamora+Espa%C3%B1a&output=embed&z=16"
          :title="`Hostal Sol Zamora — ${t('nav.parking')} — Google Maps`"
          class="page-map"
          loading="lazy"
        />
      </section>
    </main>

      </div>
</template>

<script setup lang="ts">
const { t, tm, rt } = useI18n()
const localePath = useLocalePath()

useSeo({
  title:       computed(() => t('pages.parking.title')),
  description: computed(() => t('pages.parking.description')),
  type:        'article',
})

defineOgImage('HostalSol', {
  title:    t('ogImage.parking.title'),
  subtitle: t('pages.parking.description'),
  location: t('ogImage.location'),
  area:     t('about.chips.location'),
})

const cfg     = useRuntimeConfig()
const siteUrl = (cfg.public.siteUrl as string).replace(/\/$/, '')
useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: t('nav.home'),    item: `${siteUrl}${localePath('index')}` },
    { '@type': 'ListItem', position: 2, name: t('nav.parking'), item: `${siteUrl}${localePath('parking')}` },
  ],
})

interface ParkingNavApp {
  name: string
  color: string
  href: string
  svgPath?: string
  icon?: string
}

const hostalNavApps: ParkingNavApp[] = [
  {
    name: 'Google Maps', color: '#4285f4',
    href: 'https://www.google.com/maps/dir//Calle+San+Miguel,+Zamora',
    svgPath: '<svg width="15" height="15" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>',
  },
  {
    name: 'Apple Maps', color: '#1c1c1e',
    href: 'https://maps.apple.com/?q=Calle+San+Miguel+Zamora&ll=41.5065,-5.7450',
    svgPath: '<svg width="15" height="15" viewBox="0 0 24 24" fill="white"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>',
  },
  {
    name: 'Waze', color: '#33ccff',
    href: 'https://waze.com/ul?ll=41.5065,-5.7450&navigate=yes&q=Calle+San+Miguel+Zamora',
    icon: 'navigation',
  },
  {
    name: 'Bing Maps', color: '#008373',
    href: 'https://www.bing.com/maps?q=Calle+San+Miguel+Zamora&lvl=17',
    icon: 'map-pin',
  },
]

const streetSpots = computed(() =>
  (tm('pages.parking.streetSpots') as any[]).map((s: any) => ({
    name:    rt(s.name),
    price:   rt(s.price),
    walk:    rt(s.walk),
    note:    s.note ? rt(s.note) : undefined,
    mapsUrl: rt(s.mapsUrl),
    free:    s.free ?? false,
  }))
)

const undergroundSpots = computed(() =>
  (tm('pages.parking.undergroundSpots') as any[]).map((s: any) => ({
    name:    rt(s.name),
    price:   rt(s.price),
    walk:    rt(s.walk),
    details: s.details ? rt(s.details) : undefined,
    mapsUrl: rt(s.mapsUrl),
    webUrl:  s.webUrl ? rt(s.webUrl) : undefined,
  }))
)
</script>

<style scoped>
.page-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 100px max(24px, 5vw) 80px;
}

.page-section { margin-bottom: 56px; }

.page-heading {
  font-size: clamp(2.2rem, 5vw, 3.5rem);
  font-weight: 500;
  line-height: 1.1;
  margin-bottom: 14px;
}
.page-lead {
  color: var(--dark-muted);
  font-size: 16px;
  line-height: 1.75;
  max-width: 680px;
  margin-bottom: 28px;
}
.section-heading {
  font-size: clamp(1.4rem, 2.5vw, 2rem);
  font-weight: 500;
  color: var(--dark);
  margin-bottom: 8px;
}
.section-body {
  color: var(--dark-muted);
  font-size: 15px;
  line-height: 1.75;
  margin-bottom: 20px;
  max-width: 680px;
}

.addr-card {
  background: var(--green-light);
  border-radius: 12px;
  padding: 20px 22px;
  display: flex;
  gap: 16px;
  align-items: flex-start;
  max-width: 680px;
}
.addr-card__text { color: var(--dark-muted); font-size: 14px; margin-top: 4px; }
.addr-card__tip  { color: var(--dark-muted); font-size: 13.5px; margin-top: 6px; line-height: 1.6; }

.checkin-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--green);
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  margin-top: 14px;
}
.checkin-link:hover { text-decoration: underline; }

.nav-apps { display: flex; gap: 10px; flex-wrap: wrap; }
.nav-app-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border-radius: 8px;
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  transition: opacity 0.2s;
}
.nav-app-btn:hover { opacity: 0.85; }
.nav-app-btn__svg { display: flex; align-items: center; }

.parking-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.parking-card {
  background: #fff;
  border-radius: 14px;
  padding: 20px 18px;
  box-shadow: 0 2px 14px rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  gap: 6px;
  border: 1.5px solid transparent;
}
.parking-card--underground { border-color: var(--green-light); }

.parking-card__top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px; }
.parking-card__price {
  background: var(--green);
  color: #fff;
  border-radius: 20px;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 700;
}
.parking-card__price--free { background: #2e7d32; }

.parking-card__name { font-weight: 700; font-size: 15px; color: var(--dark); }
.parking-card__dist { color: var(--green); font-size: 13px; font-weight: 600; display: flex; gap: 5px; align-items: center; }
.parking-card__tip { color: var(--dark-muted); font-size: 13.5px; line-height: 1.6; flex: 1; }

.parking-card__actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
.parking-card__nav {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  background: var(--green-light);
  color: var(--green);
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s;
}
.parking-card__nav:hover { background: #d8e0d0; }

.page-map { width: 100%; height: 400px; border: none; border-radius: 12px; display: block; }

@media (max-width: 560px) {
  .parking-grid { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .nav-app-btn { flex: 1 1 calc(50% - 5px); justify-content: center; }
}
</style>
