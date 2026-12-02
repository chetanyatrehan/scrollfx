# @chetanyatrehan/scrollfx

## 0.1.0

### Minor Changes

- Add the scroll engine and the 27 AOS-compatible animations.
  - `init()`, `refresh()` and `destroy()`, with `duration`, `delay`, `easing`, `once` and `offset` options.
  - Per-element `data-scrollfx-*` attributes, including named speeds via `data-scrollfx-speed`.
  - Existing `data-aos` markup and `AOS.init()` calls keep working.
  - Animations respect `prefers-reduced-motion`.

## 0.0.1

- Reserve the package name. Exports the speed presets and `resolveDuration`; no animations yet.
