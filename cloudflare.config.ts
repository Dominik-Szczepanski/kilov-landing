import { defineConfig } from 'cf/config';

// Static assets only, no Worker code.
export default defineConfig({
  worker: {
    name: 'kilov-landing',
    compatibilityDate: '2026-12-16',
    domains: ['kilov.dszczepanski.dev'],
    assets: { notFoundHandling: '404-page' },
  },
});
