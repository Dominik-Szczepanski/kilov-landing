# Kilov landing page

Static landing page for Kilov, an offline-first training log. Polish at `/`, English at `/en/`. Built with Astro and plain CSS. No cookies, trackers, forms or third-party requests.

**Live:** [kilov.dszczepanski.dev](https://kilov.dszczepanski.dev)

The design was approved as `prototypes/opus/proto-v1b-overview.html`. The `prototypes/` folder is an archive and is not part of the build.

## Commands

```bash
npm install
npm run dev      # local server
npm run check    # types
npm run build    # static site in dist/
npm run preview  # serve dist/
npx cf deploy --dry-run   # Cloudflare check, uploads nothing
npx cf deploy    # publish to kilov.dszczepanski.dev
```

## When something changes in the app

| Change | Where |
|---|---|
| A feature moves from planned to code, or to the test build | `src/config/status.ts` |
| A new status is needed, for example "available on TestFlight" | `src/config/status.ts`, its name in `src/i18n/pl.ts` and `en.ts`, its marker in `global.css` (`.st.<name>`) |
| Any text | `src/i18n/pl.ts` and `src/i18n/en.ts` |
| A real screenshot for the first screen | save it as `src/assets/screens/hero.png` (also `.jpg` or `.webp`); the drawn phone screen and its caption switch by themselves |
| The domain | `src/config/site.ts`, and `domains` in `cloudflare.config.ts` |

After a status change, also read the texts that explain it: the note under the app map and the first two answers in the FAQ.

Rules for the copy: every feature shows its status, nothing outside the app's plans is advertised, and load (AU) never appears for gym workouts, because the app has no session RPE there. The app's interface is Polish only, so the English page keeps the phone previews in Polish and says so.

## Contributions and rights

The code is public to read. The repository does not accept outside pull requests, and it has no open-source license: the code, texts and illustrations remain the author's property. The Plus Jakarta Sans font has its own license (SIL OFL 1.1).
