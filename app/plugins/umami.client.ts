export default defineNuxtPlugin(() => {
  // Use try-catch or check if useUmami is available to avoid errors if module not loaded
  const umami = { track: typeof umTrackEvent !== 'undefined' ? umTrackEvent : () => {} }

  if (process.client) {
    // 1. Global click tracking
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement
      const element = target.closest<HTMLElement>('button, a, [role="button"], summary, img')
      if (element) {
        // Skip tracking for elements that already have data-umami-event
        // as the module might track them automatically
        if (element.hasAttribute('data-umami-event')) return

        const text = element.innerText?.trim().slice(0, 50)
        const aria = element.getAttribute('aria-label') || element.getAttribute('title')
        
        let label = text || aria || 'unnamed-element'
        if (element.tagName.toLowerCase() === 'img') {
          label = (element as HTMLImageElement).alt || (element as HTMLImageElement).src || 'image'
        }
        
        const id = element.id
        const href = (element as HTMLAnchorElement).href || (element as HTMLImageElement).src
        
        // Elements that name their own event: data-track="event", data-track-label="stable id"
        const customEvent = element.getAttribute('data-track')
        if (customEvent) {
          const details = element.tagName === 'SUMMARY' ? element.closest('details') : null
          umami.track(customEvent, {
            label: element.getAttribute('data-track-label') || label,
            // The click arrives before the browser toggles <details>
            action: details ? (details.open ? 'close' : 'open') : undefined,
            path: window.location.pathname
          })
          return
        }

        if (href) {
          if (/\/seguridad\/?$/.test((element as HTMLAnchorElement).pathname || '')) {
            const area = element.closest('[data-umami-section], section[id], footer, nav')
            umami.track('security-link-click', {
              source: area?.getAttribute('data-umami-section') || area?.id || area?.tagName.toLowerCase() || 'page',
              label,
              path: window.location.pathname
            })
            return
          }
          if (href.startsWith('tel:')) {
            umami.track('contact-phone-click', {
              phone: href.replace('tel:', ''),
              label,
              path: window.location.pathname
            })
            return
          }
          if (href.startsWith('mailto:')) {
            umami.track('contact-email-click', {
              // Address only: links may carry a prefilled subject and body
              email: href.replace('mailto:', '').split('?')[0],
              label,
              path: window.location.pathname
            })
            return
          }
          if (href.includes('wa.me') || href.includes('whatsapp.com')) {
            const match = href.match(/(?:wa\.me|api\.whatsapp\.com\/send\?phone=)(\d+)/)
            const phone = match ? '+' + match[1] : href
            umami.track('contact-whatsapp-click', {
              phone,
              label,
              path: window.location.pathname
            })
            return
          }
          if (
            href.includes('google.com/maps') ||
            href.includes('maps.google.com') ||
            href.includes('goo.gl/maps') ||
            href.includes('maps.apple.com') ||
            href.includes('maps.apple/') ||
            href.includes('waze.com') ||
            href.includes('bing.com/maps')
          ) {
            let appName = 'Google Maps'
            if (href.includes('apple.com') || href.includes('maps.apple/')) appName = 'Apple Maps'
            else if (href.includes('waze.com')) appName = 'Waze'
            else if (href.includes('bing.com')) appName = 'Bing Maps'

            umami.track('navigation-app-click', {
              app: appName,
              url: href,
              label,
              path: window.location.pathname
            })
            return
          }
          if (href.includes('direct-book.com') || href.includes('thebookingbutton.com')) {
            umami.track('booking-click', {
              url: href,
              label,
              path: window.location.pathname
            })
            return
          }
          if (href.includes('guest.chekin.com') || href.includes('chekin.com')) {
            umami.track('checkin-portal-click', {
              url: href,
              label,
              path: window.location.pathname
            })
            return
          }
          if (href.includes('boe.es')) {
            umami.track('legal-boe-click', {
              url: href,
              label,
              path: window.location.pathname
            })
            return
          }
          
          try {
            const url = new URL(href, window.location.origin)
            if (url.hostname && url.hostname !== window.location.hostname) {
              umami.track('external-link-click', {
                url: href,
                domain: url.hostname,
                label,
                path: window.location.pathname
              })
              return
            }
          } catch (e) {}
        }

        umami.track('click', {
          label,
          id: id || undefined,
          href: href || undefined,
          path: window.location.pathname,
          tag: element.tagName.toLowerCase()
        })
      }
    }, { capture: true, passive: true })

    // 2. Section visibility tracking
    const sectionTimers = new Map<string, number>()
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const sectionName = entry.target.getAttribute('data-umami-section') || entry.target.id
        if (!sectionName) return

        if (entry.isIntersecting) {
          // Section entered viewport
          sectionTimers.set(sectionName, Date.now())
        } else {
          // Section left viewport
          const startTime = sectionTimers.get(sectionName)
          if (startTime) {
            const duration = Math.round((Date.now() - startTime) / 1000)
            if (duration >= 2) { // Only track if spent at least 2 seconds
              umami.track('section-view', {
                section: sectionName,
                duration: duration,
                path: window.location.pathname
              })
            }
            sectionTimers.delete(sectionName)
          }
        }
      })
    }, { 
      threshold: 0.3 // Trigger when 30% of the section is visible
    })

    const observeSections = () => {
      // Find all sections with ID or specific attribute
      document.querySelectorAll('section[id], [data-umami-section]').forEach(section => {
        observer.observe(section)
      })
    }

    // Initial observation
    observeSections()
    
    // 3. Page/URL view duration tracking
    let pageStartTime = Date.now()
    
    const sendPageDuration = () => {
      const duration = Math.round((Date.now() - pageStartTime) / 1000)
      if (duration >= 2) {
        umami.track('page-view-duration', {
          duration,
          path: window.location.pathname
        })
      }
    }

    // 4. Scroll depth tracking
    const scrollDepths = new Set<number>()
    
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
      const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0

      const milestones = [25, 50, 75, 90, 100]
      for (const milestone of milestones) {
        if (scrollPercent >= milestone && !scrollDepths.has(milestone)) {
          scrollDepths.add(milestone)
          umami.track('scroll-depth', {
            percentage: milestone,
            path: window.location.pathname
          })
        }
      }
    }

    let scrollTimeout: any = null
    const onScroll = () => {
      if (scrollTimeout) clearTimeout(scrollTimeout)
      scrollTimeout = setTimeout(handleScroll, 150)
    }

    document.addEventListener('scroll', onScroll, { passive: true })

    // Re-observe on page changes
    const router = useRouter()
    router.afterEach(() => {
      sendPageDuration()
      pageStartTime = Date.now()
      scrollDepths.clear()
      
      // Use a small delay to ensure the DOM has updated
      setTimeout(observeSections, 1000)
    })
    
    // Also handle visibility change (user leaves tab)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        sendPageDuration()
        
        // Send all active section timers
        sectionTimers.forEach((startTime, sectionName) => {
          const duration = Math.round((Date.now() - startTime) / 1000)
          if (duration >= 2) {
            umami.track('section-view', {
              section: sectionName,
              duration: duration,
              path: window.location.pathname
            })
          }
        })
        sectionTimers.clear()
      } else {
        pageStartTime = Date.now()
      }
    })
  }
})
