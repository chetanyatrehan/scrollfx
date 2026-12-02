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
| `npm run size`      | Builds, then checks the output against the size budget                |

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

Releases go through the [Release workflow](.github/workflows/release.yml) when a version tag is pushed. It authenticates with npm [Trusted Publishing](https://docs.npmjs.com/trusted-publishers), so there is no npm token to leak, and every version carries a provenance statement linking it to the commit and workflow run that built it. The workflow only stages the version; a maintainer makes it public by approving it with two-factor authentication.

1. Apply the pending changesets. This bumps the version and writes the changelog:

   ```sh
   npx changeset version
   npm run readme:npm
   ```

2. Build and check the package contents. `ignore-scripts=true` disables lifecycle hooks such as `prepublishOnly`, so the build is always explicit:

   ```sh
   npm run build
   npm pack --dry-run -w packages/scrollfx
   ```

   Only `dist/`, `package.json`, `README.md` and `LICENSE` should be listed.

3. Commit as `chore: release x.y.z`, push, and wait for CI to pass.
4. Tag the commit and push the tag. The workflow checks that the tag matches the package version, runs every check again, and stages the version on npm:

   ```sh
   git tag vx.y.z
   git push origin vx.y.z
   ```

5. Approve the staged version on npmjs.com (the package's staged versions page) or with `npm stage approve <stage-id>`. Both ask for two-factor authentication.

The npm package's Trusted Publisher settings name this repository, the `release.yml` workflow and the `npm` environment, and allow staging only. Releasing from anywhere else is rejected.
