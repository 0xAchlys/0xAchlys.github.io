# r41n | portfolio

Personal portfolio for **r41n** (`0xAchlys`)

## Tech Stack

- **Framework**: Next.js 16 (App Router, static export) & React 19
- **Styling**: Tailwind CSS v4 (`Anton`, `Geist`, `Geist Mono`)
- **Motion & Scroll**: Anime.js v5 & Lenis

## Structure

- `app/` — Root layout, metadata/favicons, global theme tokens, and page entrypoint
- `components/chrome/` — Sticky `Header`, `CustomCursor`, `SmoothScroll`, and `LoadingScreen`
- `components/sections/` — `Hero`, `AboutSection`, `ExperienceSection`, `WorkSection`, `WorkCard`, and `ContactSection`
- `components/ui/` — Shared `Icons` and `MaskedText` primitives
- `lib/` — Site config (`site.ts`), GitHub API repo fetcher (`github.ts`), and bidirectional scroll-cycle observer (`scrollCycle.ts`)

## Local Development

```bash
npm install
npm run dev
```

Build and lint static export (`./out`):

```bash
npm run lint && npm run build
```

## Credits

- **Design Inspiration**: [yeahright.co](https://yeahright.co/)
