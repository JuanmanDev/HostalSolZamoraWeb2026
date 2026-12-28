<template><span hidden /></template>

<script setup lang="ts">
import type { AgentTool } from '~/utils/modelContext'

// Tools for AI agents that browse the site (WebMCP). They only read public
// content or open a page: booking and paying stay in the visitor's hands.
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { search } = useSearch()
const track = useTrack()

const cfg     = useRuntimeConfig()
const siteUrl = (cfg.public.siteUrl as string).replace(/\/$/, '')
const absolute = (route: string) => /^[a-z]+:/.test(route) ? route : `${siteUrl}${localePath(route)}`

const reply = (data: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data) }] })
const controller = new AbortController()

const tools: AgentTool[] = [
  {
    name: 'search_hostal',
    title: 'Search Hostal Sol Zamora',
    description: 'Search the hostal\'s FAQ, rooms, parking, check-in and contact pages, in the language of the current page. Returns titles, summaries and URLs.',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Keywords, for example "pets" or "late check-in"' } },
      required: ['query'],
    },
    annotations: { readOnlyHint: true },
    async execute(input) {
      return reply(search(String(input?.query ?? '')).map(r => ({
        title: r.title, summary: r.description, category: r.category, url: absolute(r.route),
      })))
    },
  },
  {
    name: 'get_hostal_info',
    title: 'Hostal contact details and basics',
    description: 'Official phone, WhatsApp, email, address, check-in and check-out times, starting price, and the only genuine booking and online check-in domains.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    async execute() {
      return reply({
        name: cfg.public.siteName,
        phone: '+34 980 533 152',
        whatsapp: '+34 639 980 253',
        email: 'hostalsol@outlook.com',
        address: 'Calle Benavente, 2, 3ª planta, 49014 Zamora, España',
        checkIn: '14:00',
        checkOut: '11:00',
        price: t('common.priceFrom'),
        bookingPage: absolute('/reserva'),
        bookingDomains: ['direct-book.com', 'app.thebookingbutton.com'],
        onlineCheckinDomain: 'guest.chekin.com',
        securityAdvice: absolute(['es', 'en'].includes(locale.value) ? '/seguridad' : `${siteUrl}/en/seguridad`),
      })
    },
  },
  {
    name: 'open_booking_page',
    title: 'Open the booking page',
    description: 'Open the hostal\'s booking page in this tab. It does not book or pay: the visitor chooses dates and completes the booking.',
    inputSchema: { type: 'object', properties: {} },
    async execute() {
      await navigateTo(localePath('/reserva'))
      return reply({ opened: absolute('/reserva') })
    },
  },
]

onMounted(async () => {
  const ctx = getModelContext()
  for (const tool of tools) {
    try {
      await ctx?.registerTool({
        ...tool,
        execute: (input) => {
          track('webmcp-tool', { tool: tool.name })
          return tool.execute(input)
        },
      }, { signal: controller.signal })
    } catch (error) {
      console.warn(`[webmcp] ${tool.name} not registered`, error)
    }
  }
})
onUnmounted(() => controller.abort())
</script>
