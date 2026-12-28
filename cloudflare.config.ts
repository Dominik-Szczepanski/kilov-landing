import { defineConfig } from 'cf/config';

// Static assets only, no Worker code. Add `domains` once the address is decided.
export default defineConfig({
  worker: {
    name: 'kilov-landing',
    compatibilityDate: '2026-12-16',
    assets: { notFoundHandling: '404-page' },
  },
});
