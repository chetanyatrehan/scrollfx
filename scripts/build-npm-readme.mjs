// Builds packages/scrollfx/README.md (shown on npm) from the root README,
// dropping links to repository files that npm visitors cannot open.
// Run from the repository root: npm run readme:npm
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
let text = readFileSync(join(root, "README.md"), "utf8");

text = text.replace(/ on the \[roadmap\]\(ROADMAP\.md\)\./, " planned.");
text = text.replace(/\n\nSee \[`examples\/aos-migration\.html`\][^\n]*\n/, "\n");
text = text.replace(/## Contributing\n\n[^\n]*\n\n/, "");
text = text.replace("[MIT](LICENSE)", "MIT");

if (/\]\((?!https?:|#)/.test(text)) throw new Error("a relative link is left in the npm README");
writeFileSync(join(root, "packages/scrollfx/README.md"), text);
console.log("npm README written");
