# @chetanyatrehan/scrollfx

## 1.0.0

### Major Changes

- First stable release. The attributes, `init()` options, the `refresh()` and `destroy()` functions, the CSS custom properties and the React `<Reveal>` props now follow semantic versioning: breaking changes will only come in a new major version. There are no breaking changes from 0.x.

### Minor Changes

- 34f403c: Add three group effects, `stagger`, `cascade` and `grid-wave`, which animate a container's children one after another, and a `stagger` option (`init({ stagger })` or `data-scrollfx-stagger`) for the gap between items.
- 22f75e0: Add a `mirror` option (`init({ mirror: true })`, `data-scrollfx-mirror` or AOS's `data-aos-mirror`) so animations also play again when scrolling back up. An element resets once it is a full screen above the viewport, so the reset is never seen.
- 9512957: Add 15 animations that AOS does not have: `blur-in`, `reveal-up`, `reveal-down`, `reveal-left`, `reveal-right`, `circle-reveal`, `rotate-in`, `skew-in`, `tilt-3d`, `bounce-in`, `text-letters`, `text-words`, `typewriter`, `counter` and `line-draw`.

  After a reveal animation ends, the element now returns to its own styles, so a `transform` set by the page is no longer overwritten.
- d6ae773: Add a React component, `<Reveal>`, at `@chetanyatrehan/scrollfx/react`. React 18 or newer is an optional peer dependency.

  Engine state now lives in data attributes (`data-sfx-ready`, `data-sfx-in`, `data-sfx-js`, `data-sfx-typed`) instead of classes, so frameworks that manage the `class` attribute no longer erase it on re-render.
- 9cb4828: Add five scroll-linked effects: `parallax`, `progress-bar`, `scale-on-scroll`, `sticky-reveal` and `horizontal-scroll`. They use CSS scroll-driven animations where the browser supports them, and a single passive scroll listener elsewhere.

## 0.1.0

### Minor Changes

- Add the scroll engine and the 27 AOS-compatible animations.
  - `init()`, `refresh()` and `destroy()`, with `duration`, `delay`, `easing`, `once` and `offset` options.
  - Per-element `data-scrollfx-*` attributes, including named speeds via `data-scrollfx-speed`.
  - Existing `data-aos` markup and `AOS.init()` calls keep working.
  - Animations respect `prefers-reduced-motion`.

## 0.0.1

- Reserve the package name. Exports the speed presets and `resolveDuration`; no animations yet.
