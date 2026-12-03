import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: false,
      env: { VITE_API_BASE_URL: 'http://localhost/api/v1', VITE_USE_MOCKS: 'true' },
      coverage: { provider: 'v8', include: ['src/**'], exclude: ['src/shared/ui/**', 'src/mocks/**'] },
    },
  }),
)
