# scrollfx

Animate elements as they scroll into view, with the work done by CSS instead of a scroll listener. Accepts existing `data-aos` attributes.

> **Status: early development.** Version 0.0.1 reserves the package name and contains no animations yet. See [ROADMAP.md](ROADMAP.md) for progress. Do not use it in production.

## Planned usage

Plain HTML:

```html
<script src="https://unpkg.com/@chetanyatrehan/scrollfx"></script>
<link rel="stylesheet" href="https://unpkg.com/@chetanyatrehan/scrollfx/dist/style.css" />

<h1 data-scrollfx="fade-up">Hello</h1>
```

npm:

```js
import { init } from "@chetanyatrehan/scrollfx";
import "@chetanyatrehan/scrollfx/style.css";

init({ duration: 600, once: true });
```

React:

```jsx
import { Reveal } from "@chetanyatrehan/scrollfx/react";

<Reveal effect="fade-up" delay={200}>
  Hello
</Reveal>;
```

## Goals for 1.0

- 50 animations, including all 27 AOS animation names
- Per-element options: duration (100–3000 ms), named speeds, delay, easing, offset, once
- CSS scroll-driven animations where supported, IntersectionObserver fallback elsewhere
- Respects `prefers-reduced-motion`
- Zero runtime dependencies and a size budget checked in CI

## Repository layout

| Path                | Contents                                       |
| ------------------- | ---------------------------------------------- |
| `packages/scrollfx` | The published npm package                      |
| `apps/docs`         | Demo and documentation site (from Milestone 5) |
| `.changeset`        | Pending release notes                          |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security issues: see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
