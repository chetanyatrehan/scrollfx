# Roadmap

Each milestone ends with passing CI and a tagged release where it changes the public package.

## M0: Repository and tooling

- [x] npm workspaces, TypeScript (strict), tsup build (ESM, CJS, CDN, CSS)
- [x] Biome, Vitest with jsdom, size-limit budgets, Changesets
- [x] CI on Node 22 and 24, Dependabot with a 14-day cooldown
- [x] README, CONTRIBUTING, SECURITY, issue and pull request templates
- [ ] Publish 0.0.1 to reserve the npm name

## M1: Core engine and AOS-compatible animations

- [ ] `init()` with global options: duration, easing, once, offset
- [ ] Per-element attributes: `data-scrollfx`, `-duration`, `-delay`, `-easing`, `-once`, `-offset`, `-speed`
- [ ] 27 animations matching AOS names: fade (9), zoom (10), slide (4), flip (4)
- [ ] `data-aos` attributes read as aliases
- [ ] IntersectionObserver trigger, CSS transitions for the motion
- [ ] `prefers-reduced-motion` support
- [ ] Tests for option parsing, triggering and cleanup

## M2: New animations (15)

- [ ] blur-in, reveal-up, reveal-down, reveal-left, reveal-right, circle-reveal
- [ ] rotate-in, skew-in, tilt-3d, bounce-in
- [ ] text-letters, text-words, typewriter, counter, line-draw

## M3: Group effects (3)

- [ ] stagger, cascade, grid-wave with a `stagger` option

## M4: Scroll-linked effects (5)

- [ ] parallax, progress-bar, scale-on-scroll, sticky-reveal, horizontal-scroll
- [ ] CSS `animation-timeline` where supported, JavaScript fallback elsewhere

## M5: React component and docs site

- [ ] `@chetanyatrehan/scrollfx/react` export with `<Reveal>`, React as an optional peer dependency
- [ ] Docs site in `apps/docs`: gallery of all 50 animations, speed controls, copyable code

## M6: 1.0.0

- [ ] Final size budgets based on measured output
- [ ] Complete README with options table and browser support
- [ ] Release workflow with npm Trusted Publishing and provenance
- [ ] 1.0.0
