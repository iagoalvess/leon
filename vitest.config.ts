import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: ['bot'],
    passWithNoTests: true,
  },
})
