# AGENTS.md

Breu is a pure-black (`#000000`) dark theme generator for VS Code, Warp, Gemini CLI, Zsh (prompt + syntax highlighting), OpenCode, T3 Code, Claude Code, and Zed, shipped with a zero-dependency NPX installer (`@pedroab0/breu`).

## Architecture

- **`src/breu.yml`** — single source of truth for all colors (`breu.base`, `breu.ansi`, `breu.ui`, `breu.alpha`) and VS Code rules.
- **`scripts/build*.js` → `themes/`** — build scripts compile `src/breu.yml` into generated outputs in `themes/`. Edit `src/breu.yml` or `scripts/build*.js` and run `npm run build`; treat `themes/` as generated output.
- **`bin/breu.js` & `test/test_cli.js`** — interactive CLI installer (Node built-ins only) and its test suite.
- **`scripts/publish-npm.js`** — builds and publishes `@pedroab0/breu` by temporarily swapping `package.json` `name` and restoring `"breu"` on exit. Keep `"name": "breu"` in `package.json` for VS Code Marketplace and Open VSX compatibility.

## Commands

```bash
npm run build         # Compile all 9 targets from src/breu.yml into themes/
npm test              # Run CLI unit & subprocess tests (test/test_cli.js)
npm run pack:check    # Dry-run npm tarball contents (npm pack --dry-run)
npm run package       # Build .vsix via @vscode/vsce (runs npm run build first)
npm run publish:npm   # Publish @pedroab0/breu to npm safely
```

See `package.json` for per-target `build:<target>` scripts. There is no linter, formatter, or TypeScript build step.

## Conventions & Gotchas

- **YAML palette (`src/breu.yml`)**: Define every Breu color as an anchor (`&NAME`) under `breu.base`, `breu.ansi`, `breu.ui`, or `breu.alpha`, then reference it with `*NAME` in `colors:` and `tokenColors:`. Follow `COLORNAME_OPACITY` for alphas (`20%` → `33`, `25%` → `40`, `50%` → `80`).
- **Positional destructuring (critical)**: Build scripts read `theme.breu.*` arrays by index. Whenever you add, remove, or reorder an anchor in `src/breu.yml`, inspect and update destructuring in every `scripts/build*.js` that reads that array.
- **No hardcoded Breu hex values**: Derive target colors from `src/breu.yml` (in `scripts/build-t3code.js`, inline hex strings appear only as CSS source selectors matching Pierre Dark tokens; all output colors come from Breu anchors).
- **JavaScript style (`scripts/*.js`, `bin/breu.js`, `test/test_cli.js`)**: CommonJS (`require`/`module.exports`), 2-space indent, single quotes, semicolons, `SCREAMING_SNAKE_CASE` constants/palette vars, `camelCase` functions, short `//` comments. Keep `bin/breu.js` free of runtime dependencies.
- **Build script error handling (`scripts/build*.js`)**: Let errors propagate out of `build()` into a single trailing `build().catch(...)` that logs with `console.error` and exits with code `1`.
- **Verification**: After any theme or build-script edit, run `npm run build`. After any CLI or packaging edit, run `npm test` and `npm run pack:check`.
- **Commits**: Conventional Commits (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`).

## References (read on demand)

- `src/breu.yml` (top section) — authoritative palette anchors and hex values before editing any color.
- `docs/DEVELOPMENT.md` — build-script skeleton, YAML formatting rules, adding a new target, and VS Code manual testing (`F5`).
- `docs/PUBLISHING.md` — releasing to VS Code Marketplace, Open VSX, and npm, plus `.vscodeignore`/`.npmignore` packaging rules.
- `docs/PUBLISHING_ZED.md` — packaging, testing (`zed/`), submitting, and updating `breu-theme` in `zed-industries/extensions`.
- `docs/OPENCODE.md` — OpenCode theme color mapping rationale and schema details.
- `docs/T3CODE.md` — T3 Code transparent/glass layering, color mapping, and Pierre Dark CSS syntax overrides.
- `docs/CLAUDECODE.md` — Claude Code custom theme token mapping, dark surface/diff blends, and installation.
- `docs/ZED.md` — Zed v0.2.0 theme schema, pure-black surfaces, Tree-sitter syntax captures, and installation.
- `THEME.md` — full VS Code UI and TextMate scope token mapping reference.
