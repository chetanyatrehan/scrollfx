# Roadmap

Each milestone ends with passing CI and a tagged release where it changes the public package.

## M0: Repository and tooling

- [x] npm workspaces, TypeScript (strict), tsup build (ESM, CJS, CDN, CSS)
- [x] Biome, Vitest with jsdom, size-limit budgets, Changesets
- [x] CI on Node 22 and 24, Dependabot with a 14-day cooldown
- [x] README, CONTRIBUTING, SECURITY, issue and pull request templates
- [x] Publish 0.0.1 to reserve the npm name (`@chetanyatrehan/scrollfx`)

## M1: Core engine and AOS-compatible animations

- [x] `init()` with global options: duration, delay, easing, once, offset
- [x] Per-element attributes: `data-scrollfx`, `-duration`, `-delay`, `-easing`, `-once`, `-offset`, `-speed`
- [x] 27 animations matching AOS names: fade (9), zoom (10), slide (4), flip (4)
- [x] `data-aos` attributes read as aliases; the CDN build answers `AOS.init()` and `AOS.refresh()`
- [x] IntersectionObserver trigger, CSS keyframe animations for the motion
- [x] `prefers-reduced-motion` support
- [x] Tests for option parsing, triggering and cleanup
- [x] Publish 0.1.0

## M2: New animations (15)

- [x] blur-in, reveal-up, reveal-down, reveal-left, reveal-right, circle-reveal
- [x] rotate-in, skew-in, tilt-3d, bounce-in
- [x] text-letters, text-words, typewriter, counter, line-draw
- [x] Screen-reader copy for split and typed text; reduced-motion shows final states

## M3: Group effects (3)

- [x] stagger, cascade, grid-wave with a `stagger` option

## M4: Scroll-linked effects (5)

- [x] parallax, progress-bar, scale-on-scroll, sticky-reveal, horizontal-scroll
- [x] CSS `animation-timeline` where supported, JavaScript fallback elsewhere
- [x] Script path for elements inside clipping parents, which capture CSS view timelines

## M5: React component and docs site

- [x] `mirror` option: animations also replay when scrolling back up
- [x] `@chetanyatrehan/scrollfx/react` export with `<Reveal>`, React as an optional peer dependency
- [x] Docs site in `apps/docs`: a page for all 50 animations with speed controls and copyable code, a live demo, full docs and an AOS migration guide
- [x] Deploy the docs site to https://scrollfxjs.vercel.app (Vercel)

## M6: 1.0.0

- [ ] Final size budgets based on measured output
- [ ] Complete README with options table and browser support
- [ ] Release workflow with npm Trusted Publishing and provenance
- [ ] 1.0.0
