import { h } from "./dom";

/**
 * Minimal syntax colouring for the short HTML, JS and JSX snippets on this
 * page: strings, tags, keywords and comments. Each token becomes a span with
 * textContent, so the code is never parsed as HTML.
 */
const TOKEN =
  /("[^"]*"|'[^']*'|\/\/[^\n]*|<\/?[\w.-]+|\/?>|\b(?:import|from|const|export|function|return)\b|\{[^}\n]*\})/g;

function tokenClass(token: string): string {
  if (token.startsWith('"') || token.startsWith("'")) return "tok-string";
  if (token.startsWith("//")) return "tok-comment";
  if (token.startsWith("<") || token.endsWith(">")) return "tok-tag";
  if (token.startsWith("{")) return "tok-expr";
  return "tok-keyword";
}

export function highlight(code: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const start = match.index;
    if (start > last) fragment.append(code.slice(last, start));
    fragment.append(h("span", { class: tokenClass(match[0]) }, match[0]));
    last = start + match[0].length;
  }
  fragment.append(code.slice(last));
  return fragment;
}

/** Fills every <pre data-code> on the page with its highlighted text content. */
export function highlightStaticBlocks(): void {
  for (const block of document.querySelectorAll<HTMLElement>("pre[data-code] code")) {
    block.replaceChildren(highlight(block.textContent ?? ""));
  }
}

async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

/**
 * Wires every [data-copy] button. The button copies the text of the element
 * named by its data-copy attribute (an id), or its own data-copy-text.
 */
export function setUpCopyButtons(root: ParentNode = document): void {
  for (const button of root.querySelectorAll<HTMLButtonElement>("button[data-copy]")) {
    if (button.dataset.copyReady) continue;
    button.dataset.copyReady = "true";
    button.addEventListener("click", async () => {
      const source = button.dataset.copy ? document.getElementById(button.dataset.copy) : null;
      const text = button.dataset.copyText ?? source?.textContent ?? "";
      const label = button.textContent;
      try {
        await copyText(text.trim());
        button.textContent = "Copied";
      } catch {
        button.textContent = "Press Ctrl+C";
      }
      setTimeout(() => {
        button.textContent = label;
      }, 1500);
    });
  }
}
