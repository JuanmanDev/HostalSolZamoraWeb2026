/** Send a custom Umami event. Safe to call during SSR (does nothing there). */
export function useTrack() {
  return (name: string, data: Record<string, string | number | boolean | undefined> = {}) => {
    if (!import.meta.client) return
    umTrackEvent(name, { path: window.location.pathname, ...data })
  }
}
