# Roadmap

What may come after 1.0. Nothing here is promised, and the order can change. What has shipped is in the [changelog](packages/scrollfx/CHANGELOG.md).

Ideas and votes are welcome in [issues](https://github.com/chetanyatrehan/scrollfx/issues).

## Next

- Vue and Svelte components, matching the React `<Reveal>`
- A way to register custom animations from your own CSS keyframes
- A `scrollfx:in` event on each element, for running code when it is revealed

## Later

- More scroll-linked effects, such as a reading-progress ring and pinned image sequences
- A small set of page-transition presets for the View Transitions API
- A Figma-style easing editor on the docs site that outputs a `cubic-bezier()`

## Not planned

- Runtime dependencies. The package stays dependency-free.
- Animating layout properties (`width`, `height`, `top`). Motion stays on `opacity` and `transform` wherever possible, so it runs on the compositor.
