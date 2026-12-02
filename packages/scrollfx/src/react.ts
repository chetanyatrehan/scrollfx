// Lets Next.js (App Router) and other React Server Components setups import
// <Reveal> from a server component; it renders on the client.
"use client";

import {
  type ComponentPropsWithoutRef,
  createElement,
  type ReactElement,
  type ReactNode,
  useEffect,
} from "react";
import type { AnimationName } from "./animations";
import type { EasingName } from "./easing";
import { init } from "./engine";
import type { SpeedPreset } from "./speed";

/** Effects that rewrite their text; the element is remounted when that text changes. */
const TEXT_EFFECTS = new Set<AnimationName>([
  "text-letters",
  "text-words",
  "typewriter",
  "counter",
]);

type Tag =
  | "div"
  | "section"
  | "article"
  | "header"
  | "footer"
  | "span"
  | "p"
  | "li"
  | "ul"
  | "ol"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "figure"
  | "img"
  | "a"
  | "button";

export interface RevealProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** Animation name, e.g. `"fade-up"`. */
  effect: AnimationName;
  /** HTML element to render. Default: `"div"`. */
  as?: Tag;
  /** Length in ms (100–3000) or a named speed. */
  duration?: number | SpeedPreset;
  delay?: number;
  easing?: EasingName | (string & {});
  once?: boolean;
  offset?: number;
  /** Gap in ms between children, for `stagger`, `cascade` and `grid-wave`. */
  stagger?: number;
  children?: ReactNode;
}

/** Starts the engine the first time any <Reveal> mounts, unless the app already called init(). */
function ensureStarted(): void {
  if (!document.documentElement.hasAttribute("data-sfx-ready")) init();
}

/** Converts a prop to its data attribute value; undefined leaves the attribute off. */
function attribute(value: number | string | boolean | undefined): string | undefined {
  return value === undefined ? undefined : String(value);
}

/**
 * Animates its children when they scroll into view.
 *
 * @example
 * <Reveal effect="fade-up" delay={200}>Hello</Reveal>
 */
export function Reveal({
  effect,
  as = "div",
  duration,
  delay,
  easing,
  once,
  offset,
  stagger,
  children,
  ...rest
}: RevealProps): ReactElement {
  useEffect(ensureStarted, []);

  const isSpeed = typeof duration === "string";
  const props = {
    ...rest,
    "data-scrollfx": effect,
    "data-scrollfx-duration": isSpeed ? undefined : attribute(duration),
    "data-scrollfx-speed": isSpeed ? duration : undefined,
    "data-scrollfx-delay": attribute(delay),
    "data-scrollfx-easing": easing,
    "data-scrollfx-once": attribute(once),
    "data-scrollfx-offset": attribute(offset),
    "data-scrollfx-stagger": attribute(stagger),
    // Text effects replace the element's text nodes with their own spans. If
    // React later updated those text nodes it would fail, so a text change
    // gives the element a new key and React replaces it whole instead.
    key: TEXT_EFFECTS.has(effect) && typeof children === "string" ? children : undefined,
  };

  return createElement(as, props, children);
}
