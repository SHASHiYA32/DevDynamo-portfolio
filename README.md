# DevDynamo site

Next.js (App Router) + GSAP (ScrollTrigger, SplitText) + Lenis + a three.js shader background.

```bash
npm install
npm run dev
```

## Where to change things

- **Brand colours**: `--blue` and `--purple` at the top of `app/globals.css` (light and dark each have their own pair).
  The shader reads the same variables, so one edit updates the whole site.
- **Copy, links, images**: `lib/content.ts`.
- **Fonts**: `app/layout.tsx` (Bricolage Grotesque for display, Instrument Sans for body).
- **Preloader length**: timeline in `components/Preloader.tsx`.
- **Remote images**: move them into `public/` and delete `images.remotePatterns` in `next.config.mjs`.
