# Contributing

## Setup

Requires Node.js 22 or newer.

```sh
git clone https://github.com/chetanyatrehan/scrollfx.git
cd scrollfx
npm ci
```

`npm ci` installs the exact versions in `package-lock.json`. Install scripts are disabled in `.npmrc`.

## Commands

Run from the repository root:

| Command             | What it does                                                          |
| ------------------- | --------------------------------------------------------------------- |
| `npm run build`     | Builds ESM, CommonJS, CDN and CSS files into `packages/scrollfx/dist` |
| `npm test`          | Runs the Vitest suite                                                 |
| `npm run typecheck` | Type-checks without emitting files                                    |
| `npm run lint`      | Checks formatting and lint rules with Biome                           |
| `npm run format`    | Applies Biome formatting and safe fixes                               |
| `npm run size`      | Checks built files against the size budget (run `build` first)        |

## Checking in a browser

`packages/scrollfx/examples/` has pages that load the local build from `../dist`. Run `npm run build`, then open an example in a browser. Rebuild and reload after each change.

## Docs site

`apps/docs` is the demo and documentation site. It imports the library's source directly, so library edits show up without a build:

```sh
npm run docs:dev     # local server with hot reload
npm run docs:build   # production build into apps/docs/dist
```

The site is deployed on Vercel with `apps/docs` as the project's root directory. `apps/docs/vercel.json` runs the install and build from the repository root and sets the output folder and response headers, so the Vercel project needs no settings of its own. Every push to `main` deploys, and pull requests get a preview link.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `test:`, `build:`, `ci:`, `chore:`, `refactor:`, `perf:`. Keep each commit to one logical change.

## Changesets

Any change that affects the published package (new feature, bug fix, behaviour change) needs a changeset:

```sh
npm run changeset
```

Pick the bump type and write one or two sentences for the changelog. Docs, tests and tooling changes do not need one.

## Adding a dependency

The package has zero runtime dependencies and should stay that way. New dev dependencies need a reason in the pull request, an exact version at least 14 days old, and a note of its weekly downloads and maintainers.

## Releasing

Because `ignore-scripts=true` disables lifecycle hooks such as `prepublishOnly`, always build explicitly before packing:

```sh
npm run build
npm pack --dry-run -w packages/scrollfx
```

Check that only `dist/`, `package.json`, `README.md` and `LICENSE` are listed.
