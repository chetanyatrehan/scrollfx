# scrollfx

[![npm version](https://img.shields.io/npm/v/@chetanyatrehan/scrollfx)](https://www.npmjs.com/package/@chetanyatrehan/scrollfx)
[![CI](https://github.com/chetanyatrehan/scrollfx/actions/workflows/ci.yml/badge.svg)](https://github.com/chetanyatrehan/scrollfx/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/chetanyatrehan/scrollfx/blob/main/LICENSE)

Animate elements as they scroll into view. The browser's IntersectionObserver decides when, and CSS animations do the motion, so nothing runs on every scroll event. Existing `data-aos` markup works unchanged.

**[Docs and live demos →](https://scrollfxjs.vercel.app)**

- 50 animations: the 27 AOS ones, 15 new ones, 3 group effects and 5 scroll-linked effects
- One attribute per element, or a React `<Reveal>` component
- Respects the reduced-motion setting, and content stays visible if JavaScript fails
- 6.4 kB with styles, zero dependencies, TypeScript types included

## Install

```sh
npm install @chetanyatrehan/scrollfx
```

Or load it from a CDN, with no build step:

```html
<link rel="stylesheet" href="https://unpkg.com/@chetanyatrehan/scrollfx/dist/style.css" />
<script src="https://unpkg.com/@chetanyatrehan/scrollfx"></script>
```

The CDN script starts by itself.

## Usage

Add `data-scrollfx` with an animation name:

```html
<h1 data-scrollfx="fade-up">Hello</h1>
<p data-scrollfx="zoom-in" data-scrollfx-delay="200">Arrives 200 ms later</p>
<img data-scrollfx="flip-left" data-scrollfx-speed="slow" src="photo.jpg" alt="" />
```

With npm, import the styles and call `init()` once:

```js
import { init } from "@chetanyatrehan/scrollfx";
import "@chetanyatrehan/scrollfx/style.css";

init({ duration: 600, once: true });
```

Elements added to the page later (for example by a framework) are picked up automatically.

### React

```jsx
import { Reveal } from "@chetanyatrehan/scrollfx/react";
import "@chetanyatrehan/scrollfx/style.css";

<Reveal effect="fade-up" delay={200}>
  Hello
</Reveal>;
<Reveal as="section" effect="stagger" stagger={120}>
  <div>One</div>
  <div>Two</div>
</Reveal>;
```

`<Reveal>` takes every option as a prop (`duration` also accepts a named speed), an `as` prop for the element to render, and any other HTML attribute. It starts the engine on first mount. It works in Next.js App Router pages: the component is marked `"use client"`. React 18 or newer is needed; React is an optional peer dependency, so plain HTML users never install it.

## Migrating from AOS

1. Replace the AOS `<link>` and `<script>` tags with the two scrollfx tags above. Remove the AOS stylesheet completely: it hides `[data-aos]` elements until AOS itself shows them, so with it still on the page those elements stay invisible.
2. Keep your HTML. `data-aos`, `data-aos-duration`, `-delay`, `-easing`, `-once`, `-mirror` and `-offset` are all read.
3. Keep your `AOS.init({...})` call. The CDN build answers `AOS.init()` and `AOS.refresh()`.

With npm, replace `AOS.init(options)` with `init(options)` from scrollfx. The option names are the same.

See [`examples/aos-migration.html`](packages/scrollfx/examples/aos-migration.html) for a page that runs unchanged AOS markup, [`examples/modern.html`](packages/scrollfx/examples/modern.html) for the 15 new animations, [`examples/groups.html`](packages/scrollfx/examples/groups.html) for the group effects, and [`examples/scroll.html`](packages/scrollfx/examples/scroll.html) for the scroll-linked effects.

## Options

Set them for the whole page with `init()`, or per element with an attribute. Attributes win.

| Option     | Attribute                | Default  | Values                                                                  |
| ---------- | ------------------------ | -------- | ----------------------------------------------------------------------- |
| `duration` | `data-scrollfx-duration` | `900`    | 100–3000 ms, or a named speed                                           |
| (none)     | `data-scrollfx-speed`    |          | `very-fast`, `fast`, `normal`, `slow`, `very-slow`                      |
| `delay`    | `data-scrollfx-delay`    | `0`      | 0–3000 ms                                                               |
| `easing`   | `data-scrollfx-easing`   | `smooth` | Any [named easing](#easings) or a CSS `cubic-bezier()`                  |
| `once`     | `data-scrollfx-once`     | `false`  | `true`: animate only the first time. `false`: replay when scrolled back |
| `mirror`   | `data-scrollfx-mirror`   | `false`  | `true`: also replay when scrolling back up                              |
| `offset`   | `data-scrollfx-offset`   | `120`    | Pixels above the bottom of the screen where the animation starts        |
| `stagger`  | `data-scrollfx-stagger`  | auto     | 0–1000 ms between items of a [group effect](#group-effects-3)           |

Invalid values fall back to the default instead of breaking the page.

### Speed presets

| Name        | Duration |
| ----------- | -------- |
| `very-fast` | 300 ms   |
| `fast`      | 500 ms   |
| `normal`    | 900 ms   |
| `slow`      | 1500 ms  |
| `very-slow` | 2500 ms  |

`data-scrollfx-duration` wins over `data-scrollfx-speed` when both are set.

### Easings

`smooth` (default), `bounce`, and every AOS easing: `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, and `ease-in-` / `ease-out-` / `ease-in-out-` combined with `back`, `sine`, `quad`, `cubic` or `quart`.

## Animations

### AOS-compatible (27)

Same names as AOS:

| Group | Names                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fade  | `fade`, `fade-up`, `fade-down`, `fade-left`, `fade-right`, `fade-up-right`, `fade-up-left`, `fade-down-right`, `fade-down-left`                         |
| Zoom  | `zoom-in`, `zoom-in-up`, `zoom-in-down`, `zoom-in-left`, `zoom-in-right`, `zoom-out`, `zoom-out-up`, `zoom-out-down`, `zoom-out-left`, `zoom-out-right` |
| Slide | `slide-up`, `slide-down`, `slide-left`, `slide-right`                                                                                                   |
| Flip  | `flip-up`, `flip-down`, `flip-left`, `flip-right`                                                                                                       |

Slide animations move by the element's own size. Put the element inside a parent with `overflow: hidden` to keep it from showing outside its area, as with AOS.

Animations that come in from the side (`fade-left`, `slide-right`, `zoom-in-left`...) start partly outside their box, which can briefly add a horizontal scrollbar on phones. Add `overflow-x: clip` to your page wrapper (for example `main`) to prevent it. Prefer `clip` to `hidden`: `hidden` creates a scroll container, which breaks `position: sticky` and the scroll-linked effects.

### New (15)

| Name                                                      | Effect                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------- |
| `blur-in`                                                 | Fades in from a blur                                          |
| `reveal-up`, `reveal-down`, `reveal-left`, `reveal-right` | A curtain that uncovers the element in that direction         |
| `circle-reveal`                                           | A circle that grows from the centre                           |
| `rotate-in`, `skew-in`, `tilt-3d`                         | Rotates, skews or tilts into place                            |
| `bounce-in`                                               | Grows past its size, then settles                             |
| `text-letters`, `text-words`                              | Text rises in one letter or one word at a time                |
| `typewriter`                                              | Text is typed one character at a time, with a caret           |
| `counter`                                                 | The first number in the text counts up from 0                 |
| `line-draw`                                               | SVG strokes draw themselves (put it on an `<svg>` or a shape) |

```html
<h2 data-scrollfx="text-letters">Letter by letter</h2>
<p data-scrollfx="counter">Over 1,250 users</p>
<svg data-scrollfx="line-draw" viewBox="0 0 320 160">
  <path d="M10 80 C 60 10, 110 150, 160 80" fill="none" stroke="currentColor" />
</svg>
```

Notes:

- `text-letters`, `text-words`, `typewriter` and `counter` only change elements that contain plain text. Elements with nested tags (links, bold text) fade in instead.
- Screen readers get the full text once, not letter by letter or half typed.
- `blur-in` and the reveal animations change `filter` and `clip-path`, which can make the browser repaint during the animation. The other animations only use `opacity` and `transform`.

### Group effects (3)

Put these on a container. Its direct children animate one after another.

| Name        | Effect                                                                   |
| ----------- | ------------------------------------------------------------------------ |
| `stagger`   | Each item rises in after the previous one                                |
| `cascade`   | Items swing in from the top left, like a staircase                       |
| `grid-wave` | Items pop in diagonally from the top-left corner, row + column at a time |

```html
<ul data-scrollfx="stagger" data-scrollfx-stagger="120">
  <li>Design</li>
  <li>Build</li>
  <li>Ship</li>
</ul>
```

Without `data-scrollfx-stagger`, the gap follows the duration (180 ms for `stagger` at the default 900 ms). `grid-wave` reads the rendered rows and columns, so it works with CSS grid and flex-wrap layouts. Do not put a separate `data-scrollfx` on the children.

### Scroll-linked effects (5)

These follow the scroll position the whole time instead of playing once. The element is never hidden.

| Name                | Use it on                                     | Effect                                                                                                                         |
| ------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `progress-bar`      | An empty element                              | A bar fixed to the top of the page that fills as you scroll                                                                    |
| `parallax`          | Any element                                   | Drifts as it passes through the screen. Set the distance with `--sfx-parallax` (default `80px`, negative drifts the other way) |
| `scale-on-scroll`   | Any element                                   | Grows from 70% to full size as it scrolls to the centre                                                                        |
| `sticky-reveal`     | A container; first child is a heading         | The heading sticks while the other children rise in                                                                            |
| `horizontal-scroll` | A section whose first child is a row of items | Scrolling down moves the row sideways                                                                                          |

```html
<div data-scrollfx="progress-bar" style="color: royalblue"></div>

<img data-scrollfx="parallax" style="--sfx-parallax: 120px" src="hill.png" alt="" />

<section data-scrollfx="horizontal-scroll">
  <div>
    <article>One</article>
    <article>Two</article>
    <article>Three</article>
  </div>
</section>
```

Layout defaults (the bar's height and colour, the sticky heading, the row's layout) have zero specificity, so any class of yours overrides them. The bar uses `currentColor`.

How they run:

- In browsers with [CSS scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations) (Chrome and Edge 115+, Safari 26+), the motion is pure CSS.
- Elsewhere (Firefox at the time of writing), one passive scroll listener updates every element once per frame.
- An element inside a parent with `overflow: hidden`, `auto` or `scroll` also uses the script path, because such a parent would capture the CSS timeline and the element would never move. `overflow: clip` does not have this problem.

## API

| Function         | What it does                                                              |
| ---------------- | ------------------------------------------------------------------------- |
| `init(options?)` | Starts watching the page. Calling it again restarts with new options.     |
| `refresh()`      | Looks for new elements. Only needed in browsers without MutationObserver. |
| `destroy()`      | Stops watching and restores every element to how it was before `init()`.  |

## How it works

- `init()` adds the attribute `data-sfx-ready` to `<html>`. Only then does the stylesheet hide elements, so the content stays visible if JavaScript fails.
- An IntersectionObserver per offset value reports when an element crosses the trigger line. The engine adds `data-sfx-in`, and a CSS keyframe animation moves it into place.
- State is kept in data attributes, not classes, so frameworks that manage `class` (React, Vue) do not erase it on re-render.
- Most animations change only `opacity` and `transform`, which browsers run on the compositor without layout or paint work. Text, typewriter, counter and line-draw prepare the element once (splitting text, marking SVG paths), and the motion is still CSS where possible.
- Hidden elements use `opacity: 0` only, never a transform, so the observer sees their real position.

## Accessibility

When the operating system's "reduce motion" setting is on, every animation becomes a 200 ms fade with no movement. Split text, typed text, counters and line drawings show their final state at once, and group items fade in together. Parallax, scale-on-scroll and sticky-reveal stop moving; the progress bar and the sideways row keep working, since they show position rather than decorate.

## Size

Measured with [size-limit](https://github.com/ai/size-limit) (minified and brotli-compressed), and checked in CI:

| File            | Size    | Budget  |
| --------------- | ------- | ------- |
| npm build (ESM) | 4.31 kB | 4.4 kB  |
| React component | 4.2 kB  | 4.4 kB  |
| CDN build       | 4.63 kB | 4.75 kB |
| Styles          | 1.78 kB | 1.9 kB  |

For comparison, AOS 2.3.4 measured the same way is 4.1 kB of JavaScript and 1.4 kB of CSS (5.5 kB) for 27 animations. The scrollfx CDN build with styles is 6.4 kB for 50 animations. Zero runtime dependencies.

## Browser support

The build targets ES2022: Chrome and Edge 93+, Firefox 92+, Safari 15.4+ (all released in 2021–2022). In older browsers the script does not run, `data-sfx-ready` is never added, and the content is simply shown without animation.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [roadmap](ROADMAP.md). Security issues: see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
