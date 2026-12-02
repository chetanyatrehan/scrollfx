# scrollfx

Animate elements as they scroll into view. The browser's IntersectionObserver decides when, and CSS animations do the motion, so nothing runs on every scroll event. Existing `data-aos` markup works unchanged.

> **Status: early development.** The core engine and the 27 AOS-compatible animations are done. More animations, a React component and a docs site are on the [roadmap](ROADMAP.md). Not ready for production yet.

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

## Migrating from AOS

1. Replace the AOS `<link>` and `<script>` tags with the two scrollfx tags above.
2. Keep your HTML. `data-aos`, `data-aos-duration`, `-delay`, `-easing`, `-once` and `-offset` are all read.
3. Keep your `AOS.init({...})` call. The CDN build answers `AOS.init()` and `AOS.refresh()`.

With npm, replace `AOS.init(options)` with `init(options)` from scrollfx. The option names are the same.

See [`packages/scrollfx/examples/aos-migration.html`](packages/scrollfx/examples/aos-migration.html) for a page that runs unchanged AOS markup.

## Options

Set them for the whole page with `init()`, or per element with an attribute. Attributes win.

| Option     | Attribute                | Default  | Values                                                                  |
| ---------- | ------------------------ | -------- | ----------------------------------------------------------------------- |
| `duration` | `data-scrollfx-duration` | `900`    | 100–3000 ms, or a named speed                                           |
| (none)     | `data-scrollfx-speed`    |          | `very-fast`, `fast`, `normal`, `slow`, `very-slow`                      |
| `delay`    | `data-scrollfx-delay`    | `0`      | 0–3000 ms                                                               |
| `easing`   | `data-scrollfx-easing`   | `smooth` | Any [named easing](#easings) or a CSS `cubic-bezier()`                  |
| `once`     | `data-scrollfx-once`     | `false`  | `true`: animate only the first time. `false`: replay when scrolled back |
| `offset`   | `data-scrollfx-offset`   | `120`    | Pixels above the bottom of the screen where the animation starts        |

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

27 animations, using the same names as AOS:

| Group | Names                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fade  | `fade`, `fade-up`, `fade-down`, `fade-left`, `fade-right`, `fade-up-right`, `fade-up-left`, `fade-down-right`, `fade-down-left`                         |
| Zoom  | `zoom-in`, `zoom-in-up`, `zoom-in-down`, `zoom-in-left`, `zoom-in-right`, `zoom-out`, `zoom-out-up`, `zoom-out-down`, `zoom-out-left`, `zoom-out-right` |
| Slide | `slide-up`, `slide-down`, `slide-left`, `slide-right`                                                                                                   |
| Flip  | `flip-up`, `flip-down`, `flip-left`, `flip-right`                                                                                                       |

Slide animations move by the element's own size. Put the element inside a parent with `overflow: hidden` to keep it from showing outside its area, as with AOS.

## API

| Function         | What it does                                                              |
| ---------------- | ------------------------------------------------------------------------- |
| `init(options?)` | Starts watching the page. Calling it again restarts with new options.     |
| `refresh()`      | Looks for new elements. Only needed in browsers without MutationObserver. |
| `destroy()`      | Stops watching and restores every element to how it was before `init()`.  |

## How it works

- `init()` adds the class `sfx-ready` to `<html>`. Only then does the stylesheet hide elements, so the content stays visible if JavaScript fails.
- An IntersectionObserver per offset value reports when an element crosses the trigger line. The engine adds `sfx-in`, and a CSS keyframe animation moves it into place.
- Only `opacity` and `transform` are animated. Browsers run both on the compositor, without layout or paint work.
- Hidden elements use `opacity: 0` only, never a transform, so the observer sees their real position.

## Accessibility

When the operating system's "reduce motion" setting is on, every animation becomes a 200 ms fade with no movement.

## Size

Measured with [size-limit](https://github.com/ai/size-limit) (minified and brotli-compressed), and checked in CI:

| File            | Size    | Budget |
| --------------- | ------- | ------ |
| npm build (ESM) | 1.83 kB | 2.5 kB |
| CDN build       | 2.14 kB | 3 kB   |
| Styles          | 450 B   | 4 kB   |

Zero runtime dependencies.

## Browser support

The build targets ES2022: Chrome and Edge 93+, Firefox 92+, Safari 15.4+ (all released in 2021–2022). In older browsers the script does not run, `sfx-ready` is never added, and the content is simply shown without animation.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security issues: see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
