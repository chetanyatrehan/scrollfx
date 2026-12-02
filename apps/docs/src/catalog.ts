import {
  type AnimationName,
  AOS_ANIMATIONS,
  GROUP_ANIMATIONS,
  MODERN_ANIMATIONS,
  SCROLL_ANIMATIONS,
} from "@chetanyatrehan/scrollfx";

export interface Category {
  title: string;
  note: string;
  names: readonly AnimationName[];
}

const aos = (prefix: string) => AOS_ANIMATIONS.filter((name) => name.startsWith(prefix));

export const CATEGORIES: Category[] = [
  { title: "Fade", note: "AOS-compatible", names: aos("fade") },
  { title: "Zoom", note: "AOS-compatible", names: aos("zoom") },
  { title: "Slide", note: "AOS-compatible", names: aos("slide") },
  { title: "Flip", note: "AOS-compatible", names: aos("flip") },
  { title: "New", note: "Not in AOS", names: MODERN_ANIMATIONS },
  { title: "Group", note: "On a container", names: GROUP_ANIMATIONS },
  { title: "Scroll-linked", note: "Follow the scroll", names: SCROLL_ANIMATIONS },
];

export const ALL_ANIMATIONS: AnimationName[] = CATEGORIES.flatMap((category) => [
  ...category.names,
]);

/** What kind of sample the playground shows for an animation. */
export type SampleKind = "card" | "text" | "counter" | "line" | "list" | "grid" | "scroll";

export function sampleKind(name: AnimationName): SampleKind {
  if (name === "text-letters" || name === "text-words" || name === "typewriter") return "text";
  if (name === "counter") return "counter";
  if (name === "line-draw") return "line";
  if (name === "grid-wave") return "grid";
  if (name === "stagger" || name === "cascade") return "list";
  if ((SCROLL_ANIMATIONS as readonly string[]).includes(name)) return "scroll";
  return "card";
}
