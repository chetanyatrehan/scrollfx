---
"@chetanyatrehan/scrollfx": minor
---

Add a React component, `<Reveal>`, at `@chetanyatrehan/scrollfx/react`. React 18 or newer is an optional peer dependency.

Engine state now lives in data attributes (`data-sfx-ready`, `data-sfx-in`, `data-sfx-js`, `data-sfx-typed`) instead of classes, so frameworks that manage the `class` attribute no longer erase it on re-render.
