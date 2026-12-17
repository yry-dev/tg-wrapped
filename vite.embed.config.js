/*
 * Embed build: one IIFE bundle and one stylesheet, for a host page that shows
 * the app inside its own layout.
 *
 * Vue is external. The bundle reads it from `window.Vue`, and the host page
 * loads Vue from a CDN. A page with several Vue tools then loads Vue one time.
 *
 * The standalone build uses vite.config.js.
 */

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'
import scopeSelectors from './build/scope-selectors.js'

// Lib mode puts each font file into the stylesheet as a data URI. Each
// @fontsource rule names a woff2 file and a woff file. Every browser that runs
// this app reads woff2, so remove the woff file and make the stylesheet smaller.
const woff2Only = {
  postcssPlugin: 'tgwrapped-woff2-only',
  AtRule: {
    'font-face'(rule) {
      rule.walkDecls('src', (decl) => {
        decl.value = decl.value.replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g, '')
      })
    },
  },
}

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  css: {
    postcss: {
      // Runs after Tailwind. It puts every selector under `.tgwrapped` and
      // moves the theme variables from `:root` to the app root.
      // See build/scope-selectors.js.
      plugins: [scopeSelectors('.tgwrapped'), woff2Only],
    },
  },
  build: {
    outDir: 'dist-embed',
    emptyOutDir: true,
    // Another repo keeps a copy of the bundle and diffs it on each update.
    // Minified output would hide the real change.
    minify: false,
    lib: {
      entry: resolve(import.meta.dirname, 'src/embed.js'),
      name: 'TgWrapped',
      formats: ['iife'],
      fileName: () => 'tgwrapped.iife.js',
      cssFileName: 'tgwrapped',
    },
    rolldownOptions: {
      external: ['vue'],
      output: {
        globals: { vue: 'Vue' },
      },
    },
  },
})
