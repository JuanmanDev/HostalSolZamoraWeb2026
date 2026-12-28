<template>
  <main class="page-content">
    <header>
      <UiSectionTag>{{ t('pages.seguridad.tag') }}</UiSectionTag>
      <h1 class="page-heading">{{ t('pages.seguridad.heading') }}</h1>
      <p class="page-lead">{{ t('pages.seguridad.lead') }}</p>
    </header>

    <section id="seguridad-regla" class="sec-rule">
      <h2 class="sec-rule__title">
        <LucideIcon name="shield-check" :size="24" color="var(--green)" />
        {{ t('pages.seguridad.ruleTitle') }}
      </h2>
      <p>{{ t('pages.seguridad.ruleBody') }}</p>
      <div class="sec-actions">
        <a :href="PHONE.href" class="sec-btn sec-btn--primary">
          <LucideIcon name="phone" :size="16" color="#fff" />
          {{ t('pages.seguridad.call') }}
        </a>
        <a :href="WHATSAPP.href" target="_blank" rel="noopener noreferrer" class="sec-btn">
          <LucideIcon name="message-circle" :size="16" color="var(--green)" />
          {{ t('pages.seguridad.whatsapp') }}
        </a>
      </div>
    </section>

    <section id="seguridad-contactos" class="sec-block">
      <h2 class="sec-title">{{ t('pages.seguridad.officialTitle') }}</h2>
      <dl class="sec-contacts">
        <div v-for="c in contacts" :key="c.label">
          <dt>{{ c.label }}</dt>
          <dd><a :href="c.href">{{ c.text }}</a></dd>
        </div>
      </dl>
      <p class="sec-note">{{ t('pages.seguridad.officialNote') }}</p>
    </section>

    <section id="seguridad-que-esperar" class="sec-block sec-cols">
      <div>
        <h2 class="sec-title">{{ t('pages.seguridad.yesTitle') }}</h2>
        <ul class="sec-list">
          <li v-for="(item, i) in yes" :key="i">
            <LucideIcon name="check" :size="18" color="var(--green)" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>
      <div>
        <h2 class="sec-title">{{ t('pages.seguridad.noTitle') }}</h2>
        <ul class="sec-list">
          <li v-for="(item, i) in no" :key="i">
            <LucideIcon name="x-circle" :size="18" color="#b3261e" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>
      <p class="sec-note sec-cols__note">{{ t('pages.seguridad.payNote') }}</p>
    </section>

    <section id="seguridad-servicios" class="sec-block">
      <h2 class="sec-title">{{ t('pages.seguridad.servicesTitle') }}</h2>
      <p class="sec-body">{{ t('pages.seguridad.servicesIntro') }}</p>
      <ul class="sec-services">
        <li v-for="(s, i) in services" :key="i">
          <h3>{{ s.name }}</h3>
          <div v-if="s.urls.length" class="sec-urls">
            <code v-for="u in s.urls" :key="u">{{ u }}</code>
          </div>
          <p>{{ s.desc }}</p>
        </li>
      </ul>
      <p class="sec-note">{{ t('pages.seguridad.servicesFail') }}</p>
    </section>

    <section id="seguridad-imitaciones" class="sec-block">
      <h2 class="sec-title">{{ t('pages.seguridad.fakeTitle') }}</h2>
      <p class="sec-body">{{ t('pages.seguridad.fakeIntro') }}</p>
      <table class="sec-fakes">
        <caption>{{ t('pages.seguridad.fakeCaption') }}</caption>
        <thead>
          <tr>
            <th scope="col">{{ t('pages.seguridad.fakeReal') }}</th>
            <th scope="col">{{ t('pages.seguridad.fakeFake') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in fakes" :key="f.real">
            <th scope="row">{{ f.real }}</th>
            <td class="sec-fakes__bad">{{ f.fake }}</td>
          </tr>
        </tbody>
      </table>
      <ul class="sec-list">
        <li v-for="(tip, i) in fakeTips" :key="i">
          <LucideIcon name="shield-check" :size="18" color="var(--green)" />
          <span>{{ tip }}</span>
        </li>
      </ul>
    </section>

    <section id="seguridad-datos" class="sec-block">
      <h2 class="sec-title">{{ t('pages.seguridad.dataTitle') }}</h2>
      <p class="sec-body">{{ t('pages.seguridad.dataIntro') }}</p>
      <div v-for="(d, i) in dataUses" :key="i" class="sec-case">
        <h3>{{ d.name }}</h3>
        <p>{{ d.desc }}</p>
      </div>
      <p class="sec-note">{{ t('pages.seguridad.dataRights') }}</p>
    </section>

    <section id="seguridad-casos" class="sec-block">
      <h2 class="sec-title">{{ t('pages.seguridad.casesTitle') }}</h2>
      <div v-for="(c, i) in cases" :key="i" class="sec-case">
        <h3>{{ c.q }}</h3>
        <p>{{ c.a }}</p>
      </div>
      <p class="sec-note">{{ t('pages.seguridad.helpNote') }}</p>
    </section>

    <section id="seguridad-guia" class="sec-block" aria-labelledby="seguridad-guia-title">
      <h2 id="seguridad-guia-title" class="sec-title">{{ t('pages.seguridad.topicsTitle') }}</h2>
      <p class="sec-body sec-topics__intro">{{ t('pages.seguridad.topicsIntro') }}</p>
      <details v-for="topic in topics" :key="topic.id" class="sec-topic">
        <summary data-track="security-topic" :data-track-label="topic.id">{{ topic.q }}</summary>
        <ul>
          <li v-for="(item, i) in topic.items" :key="i">{{ item }}</li>
        </ul>
      </details>
    </section>

    <section id="seguridad-avisar" class="sec-report">
      <h2 class="sec-title">{{ t('pages.seguridad.reportTitle') }}</h2>
      <p class="sec-body">{{ t('pages.seguridad.reportBody') }}</p>
      <ul class="sec-list sec-report__steps">
        <li v-for="(step, i) in reportSteps" :key="i">
          <LucideIcon name="check" :size="18" color="var(--green)" />
          <span>{{ step }}</span>
        </li>
      </ul>
      <p class="sec-note">{{ t('pages.seguridad.reportDoubt') }}</p>
      <a :href="reportHref" class="sec-btn sec-btn--primary" data-track="security-report-click" data-track-label="email">
        <LucideIcon name="mail" :size="16" color="#fff" />
        {{ t('pages.seguridad.reportBtn') }}
      </a>
    </section>
  </main>
</template>

<script setup lang="ts">
// Spanish and English only, like the guides: safety instructions must not be
// machine-translated into the other locales without a review.
defineI18nRoute({ locales: ['es', 'en'] })

const { t, tm, rt } = useI18n()
const localePath = useLocalePath()

const PHONE    = { text: '+34 980 533 152', href: 'tel:+34980533152' }
const WHATSAPP = { text: '+34 639 980 253', href: 'https://wa.me/34639980253' }
const EMAIL    = 'hostalsol@outlook.com'

useSeo({
  title:       computed(() => t('pages.seguridad.title')),
  description: computed(() => t('pages.seguridad.description')),
  type:        'article',
})

defineOgImage('HostalSol', {
  title:    t('pages.seguridad.heading'),
  subtitle: t('pages.seguridad.ruleTitle'),
  location: t('ogImage.location'),
  area:     t('about.chips.location'),
})

const cfg     = useRuntimeConfig()
const siteUrl = (cfg.public.siteUrl as string).replace(/\/$/, '')

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: t('nav.home'), item: `${siteUrl}${localePath('index')}` },
    { '@type': 'ListItem', position: 2, name: t('nav.seguridad'), item: `${siteUrl}${localePath('seguridad')}` },
  ],
})

const contacts = computed(() => [
  { label: t('pages.seguridad.phoneLabel'), ...PHONE },
  { label: t('pages.seguridad.waLabel'),    ...WHATSAPP },
  { label: t('pages.seguridad.emailLabel'), text: EMAIL, href: `mailto:${EMAIL}` },
  { label: t('pages.seguridad.webLabel'),   text: 'hostalsolzamora.com', href: 'https://hostalsolzamora.com' },
])

const strings = (key: string) => (tm(`pages.seguridad.${key}`) as any[]).map((s: any) => rt(s)) as string[]
const yes = computed(() => strings('yes'))
const no  = computed(() => strings('no'))

const services = computed(() =>
  (tm('pages.seguridad.services') as any[]).map((s: any) => ({
    name: rt(s.name), urls: (s.urls as any[]).map((u: any) => rt(u)), desc: rt(s.desc),
  }))
)
const fakes = computed(() =>
  (tm('pages.seguridad.fakes') as any[]).map((f: any) => ({ real: rt(f.real), fake: rt(f.fake) }))
)
const fakeTips = computed(() => strings('fakeTips'))
const dataUses = computed(() =>
  (tm('pages.seguridad.data') as any[]).map((d: any) => ({ name: rt(d.name), desc: rt(d.desc) }))
)
const cases = computed(() =>
  (tm('pages.seguridad.cases') as any[]).map((c: any) => ({ q: rt(c.q), a: rt(c.a) }))
)

const topics = computed(() =>
  (tm('pages.seguridad.topics') as any[]).map((x: any) => ({
    id: rt(x.id), q: rt(x.q), items: (x.items as any[]).map((i: any) => rt(i)),
  }))
)
const reportSteps = computed(() => strings('reportSteps'))
const reportHref = computed(() =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(t('pages.seguridad.reportSubject'))}`
  + `&body=${encodeURIComponent(strings('reportMail').join('\r\n\r\n'))}`
)
</script>

<style scoped>
.page-content { max-width: 900px; margin: 0 auto; padding: 100px max(24px, 5vw) 80px; }
.page-heading { font-size: clamp(2.2rem, 5vw, 3.4rem); font-weight: 500; line-height: 1.1; margin: 8px 0 24px; }
.page-lead { color: var(--dark-muted); font-size: 16px; line-height: 1.8; margin-bottom: 32px; }

.sec-block { padding: 36px 0; border-top: 1px solid var(--border); }
.sec-title { font-size: clamp(1.4rem, 3vw, 1.9rem); margin: 0 0 16px; }
.sec-body, .sec-rule p, .sec-case p, .sec-services p { color: var(--dark-muted); font-size: 15.5px; line-height: 1.75; margin: 0; }
.sec-note { background: var(--green-light); border-radius: 10px; color: var(--dark); font-size: 15px; line-height: 1.7; margin: 20px 0 0; padding: 14px 18px; }

.sec-rule { background: var(--green-light); border-radius: 16px; margin-bottom: 40px; padding: 28px; }
.sec-rule__title { align-items: center; display: flex; font-size: clamp(1.5rem, 3vw, 2rem); gap: 10px; margin: 0 0 10px; }
.sec-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 20px; }
.sec-btn {
  align-items: center; background: #fff; border: 1.5px solid var(--green); border-radius: 8px; color: var(--green);
  display: inline-flex; font-size: 15px; font-weight: 700; gap: 8px; min-height: 48px; padding: 10px 22px; text-decoration: none;
}
.sec-btn--primary { background: var(--green); color: #fff; }

.sec-contacts { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); margin: 0; }
.sec-contacts dt { color: var(--dark-muted); font-size: 14px; }
.sec-contacts dd { font-weight: 700; margin: 2px 0 0; overflow-wrap: anywhere; }
.sec-contacts a { color: var(--green); display: inline-block; padding: 4px 0; }

.sec-cols { display: grid; gap: 32px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); }
.sec-cols__note { grid-column: 1 / -1; margin-top: 0; }
.sec-list { display: grid; gap: 12px; list-style: none; margin: 0; padding: 0; }
.sec-list li { color: var(--dark-muted); display: flex; font-size: 15.5px; gap: 10px; line-height: 1.6; }
.sec-list svg { flex-shrink: 0; margin-top: 3px; }

.sec-services { display: grid; gap: 14px; list-style: none; margin: 20px 0 0; padding: 0; }
.sec-services li { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 18px 20px; }
.sec-services h3, .sec-case h3 { font-size: 1.2rem; margin: 0 0 6px; }
.sec-services code { background: var(--green-light); border-radius: 6px; display: inline-block; font-size: 14px; overflow-wrap: anywhere; padding: 3px 8px; }
.sec-urls { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }

.sec-fakes { border-collapse: collapse; margin: 20px 0; table-layout: fixed; width: 100%; }
.sec-fakes caption { color: var(--dark-muted); font-size: 14px; padding-bottom: 8px; text-align: left; }
.sec-fakes th, .sec-fakes td { border-bottom: 1px solid var(--border); font-size: 15px; overflow-wrap: anywhere; padding: 10px 12px 10px 0; text-align: left; vertical-align: top; }
.sec-fakes tbody th, .sec-fakes td { color: var(--green); font-weight: 600; }
.sec-fakes .sec-fakes__bad { color: #b3261e; }

.sec-body + .sec-case { margin-top: 20px; }
.sec-case + .sec-case { margin-top: 22px; }
.sec-topics__intro { margin-bottom: 16px; }
.sec-topic { border-bottom: 1px solid var(--border); }
.sec-topic summary { align-items: center; color: var(--dark); cursor: pointer; display: flex; font-size: 16px; font-weight: 600; gap: 12px; list-style: none; min-height: 52px; padding: 10px 0; }
.sec-topic summary::-webkit-details-marker { display: none; }
.sec-topic summary::before { border: solid var(--green); border-width: 0 2px 2px 0; content: ""; flex-shrink: 0; height: 8px; margin-left: 2px; rotate: -45deg; width: 8px; }
.sec-topic[open] summary::before { rotate: 45deg; }
.sec-topic summary:hover { color: var(--green); }
.sec-topic ul { color: var(--dark-muted); display: grid; font-size: 15.5px; gap: 8px; line-height: 1.7; margin: 0; padding: 4px 0 20px 40px; }

.page-content section { scroll-margin-top: 90px; }
.sec-report { border-top: 1px solid var(--border); padding-top: 36px; }
.sec-report__steps { margin-top: 20px; }
.sec-report .sec-btn { margin-top: 20px; }
</style>
