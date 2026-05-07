# Component Prop Updater

Tools for tracking SDC component API changes between CivicTheme uikit releases
and reconciling sub-theme overrides against them.

There are two scripts:

- **`component-api-diff.js`** — clones (or updates) `civictheme/uikit` locally
  and produces a Markdown + YAML report describing every change to component
  props and slots between two refs (tags or commits).
- **`check-subtheme-overrides.js`** — reads a sub-theme that overrides
  `civictheme:*` components and cross-checks each override against a generated
  diff report and the current upstream components directory. With `--update`
  it rewrites the override files in place to match upstream.

## Install

Requires Node.js 22+ and `git` on `PATH`.

```
cd component-prop-updater
npm install
```

The first run of `component-api-diff.js` will clone `civictheme/uikit` into
`./.cache/uikit` (this directory is gitignored). Subsequent runs fetch tags
into the existing clone.

The default remote is `git@github.com:civictheme/uikit.git`. If you need to
clone over HTTPS, override it:

```
CIVICTHEME_UIKIT_REPO=https://github.com/civictheme/uikit.git \
  node component-api-diff.js v1.12.3 v1.13.0
```

…or pass `--repo <url>`.

## Generating an API diff report

```
node component-api-diff.js <old-ref> <new-ref>
```

Examples:

```
node component-api-diff.js v1.10.0 v1.11.0
node component-api-diff.js v1.10.0 v1.12.3
node component-api-diff.js v1.12.3 v1.13.0
```

Outputs are written to `./reports/`:

- `component-api-diff-<old>-<new>.md`  — human-readable summary
- `component-api-diff-<old>-<new>.yml` — machine-readable; consumed by the
  override checker

Per component the report records:

- props added, removed, type-changed, enum-changed, default-changed
- slots added, removed
- whole components added or removed

### Options

| Flag | Default | Purpose |
| ---- | ------- | ------- |
| `--clone-dir <path>`   | `./.cache/uikit` | Location of the local uikit clone. |
| `--reports-dir <path>` | `./reports`      | Output directory for reports. |
| `--repo <url>`         | `git@github.com:civictheme/uikit.git` | Repo URL used on first clone. |
| `--no-fetch`           | (off)            | Skip `git fetch --tags` when the clone already exists. |

## Pre-generated reports

`reports/` is checked in and contains diffs between commonly compared
releases:

- `component-api-diff-v1.10.0-v1.11.0.{md,yml}`
- `component-api-diff-v1.10.0-v1.12.3.{md,yml}`
- `component-api-diff-v1.12.3-v1.13.0.{md,yml}`

To regenerate any of them, just rerun the diff script with the same refs.

## Checking sub-theme overrides

```
node check-subtheme-overrides.js \
  <sub-theme-path> \
  <civictheme-components-dir> \
  <api-diff.yml>
```

`<civictheme-components-dir>` is the path to a CivicTheme components tree
(typically `<uikit-clone>/packages/sdc/components`). It is **required** so
the checker can read the current upstream definition for each affected
component.

The script walks the sub-theme for `*.component.yml` files declaring
`replaces: civictheme:<id>`. For each one, it reports:

- props added upstream but missing from the override
- props removed upstream but still present in the override
- props whose upstream type changed and the override's type no longer matches
- slots added upstream but missing from the override
- slots removed upstream but still present in the override

Exit codes:

- `0` — no drift found
- `2` — drift reported (or, in `--update`, edits required manual review)
- `1` — invalid arguments / I/O failure

### Example

```
node check-subtheme-overrides.js \
  ../../my-subtheme \
  ./.cache/uikit/packages/sdc/components \
  ./reports/component-api-diff-v1.12.3-v1.13.0.yml
```

### `--update` mode

```
node check-subtheme-overrides.js --update \
  <sub-theme-path> \
  <civictheme-components-dir> \
  <api-diff.yml>
```

Rewrites override files in place to:

- delete props/slots upstream removed
- update prop types to match upstream
- insert props/slots upstream added, copying their full definition (title,
  description, default, enum, …) from `<civictheme-components-dir>`

If a change can't be applied automatically — e.g. the upstream component is
not present in the components dir, or the override yml lacks a `props.properties`
or `slots:` block to insert into — the script lists it under "Manual review
needed" so you can resolve it by hand. Always inspect the diff and run your
sub-theme's tests after `--update`.

## Typical workflow

```
# 1. Generate a diff for the upgrade you're planning.
node component-api-diff.js v1.12.3 v1.13.0

# 2. Dry-run a check against your sub-theme.
node check-subtheme-overrides.js \
  ../my-subtheme \
  ./.cache/uikit/packages/sdc/components \
  ./reports/component-api-diff-v1.12.3-v1.13.0.yml

# 3. If the report looks right, apply the safe edits.
node check-subtheme-overrides.js --update \
  ../my-subtheme \
  ./.cache/uikit/packages/sdc/components \
  ./reports/component-api-diff-v1.12.3-v1.13.0.yml

# 4. Review the diff in the sub-theme, hand-finish anything flagged for review.
git -C ../my-subtheme diff
```
