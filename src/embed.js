/*
 * Entry point for the embed build. It mounts the same app into an element on a
 * host page.
 *
 * Vue is external here. The bundle reads it from `window.Vue`, so a page with
 * several Vue tools loads Vue one time.
 */

import { createApp } from 'vue'
import '@fontsource/bowlby-one/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import './embed.css'
import App from './App.vue'

const DEFAULT_TARGET = '#tgwrapped'

/**
 * Find the element to mount into. Use the argument first, then the
 * `data-tgwrapped-mount` attribute on the script tag, then the default id.
 */
function resolveTarget(target) {
  if (target) return typeof target === 'string' ? document.querySelector(target) : target

  const script = document.querySelector('script[data-tgwrapped-mount]')
  const selector = script?.getAttribute('data-tgwrapped-mount')

  return document.querySelector(selector || DEFAULT_TARGET)
}

/**
 * Mount the app. Return the Vue app, or null when the host page has no element
 * to mount into. The host markup is wrong in that case, so log an error and do
 * not throw inside the host page.
 */
export function mount(target) {
  const el = resolveTarget(target)

  if (!el) {
    console.error(
      `Wrapped card maker: no element to mount into (looked for "${DEFAULT_TARGET}"). ` +
        'Add the element, or set data-tgwrapped-mount on the script tag to another selector.',
    )
    return null
  }

  const app = createApp(App)
  app.mount(el)
  return app
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => mount())
} else {
  mount()
}
