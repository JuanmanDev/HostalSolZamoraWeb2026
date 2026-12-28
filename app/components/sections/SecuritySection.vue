<template>
  <!-- The security page only exists in Spanish and English (defineI18nRoute) -->
  <section v-if="available" id="security" class="security section-padding">
    <div class="container">
      <UiSectionTag>{{ t('homeSecurity.tag') }}</UiSectionTag>
      <h2 class="security__heading">{{ t('homeSecurity.title') }}</h2>
      <p class="security__lead">{{ t('homeSecurity.lead') }}</p>

      <ul class="security__grid">
        <li v-for="(p, i) in points" :key="i" class="security__item">
          <LucideIcon :name="icons[i] ?? 'shield-check'" :size="24" color="var(--green)" />
          <h3>{{ p.title }}</h3>
          <p>{{ p.text }}</p>
        </li>
      </ul>

      <NuxtLink :to="localePath('seguridad')" class="btn btn-primary security__btn">
        <LucideIcon name="shield-check" :size="16" color="#fff" />
        {{ t('homeSecurity.cta') }}
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
const { t, tm, rt, locale } = useI18n()
const localePath = useLocalePath()

const available = computed(() => ['es', 'en'].includes(locale.value))
const icons = ['link', 'lock', 'mail']
const points = computed(() =>
  (tm('homeSecurity.points') as any[]).map((p: any) => ({ title: rt(p.title), text: rt(p.text) }))
)
</script>

<style scoped>
.security { background: var(--green-light); }
.security__heading { color: var(--dark); font-size: clamp(1.8rem, 3vw, 2.8rem); margin: 0 0 12px; }
.security__lead { color: var(--dark-muted); font-size: 16px; line-height: 1.7; margin: 0; max-width: 65ch; }
.security__grid {
  display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  list-style: none; margin: 32px 0; padding: 0;
}
.security__item { background: #fff; border-radius: 14px; padding: 24px; }
.security__item h3 { color: var(--dark); font-size: 1.3rem; margin: 12px 0 6px; }
.security__item p { color: var(--dark-muted); font-size: 15px; line-height: 1.65; margin: 0; overflow-wrap: anywhere; }
.security__btn { min-height: 48px; }
</style>
