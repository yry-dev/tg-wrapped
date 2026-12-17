import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  // Vitest runs only the unit tests. Playwright runs the browser tests in tests/e2e.
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
})
