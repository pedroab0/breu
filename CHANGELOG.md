# Changelog

All notable changes to the Breu theme will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- T3 Code Usage → Limits modal bars (`scripts/build-t3code.js`): updated fill, refill hatching, and pace marker selectors to match T3 Code's current markup so the tiered Breu colors apply again
- T3 Code frosted glass styling now covers the command dialog backdrop, command overlay popup, and preview card popups
- T3 Code integrated terminal background: `terminalBackground` is now opaque `#000000`, since T3 Code replaces a fully transparent value with its own `#0E1218` (`docs/T3CODE.md`)

## [1.4.0] - 2026-12-21

### Added

- Zed editor theme (`npm run build:zed` → `themes/breu-zed.json` and `zed/themes/breu.json`) conforming to Zed's `v0.2.0` Theme Family schema with three dark variants (**Breu** pure `#000000` opaque, **Breu Blurred** frosted glass, and **Breu Transparent**), elevated overlays, 53 Tree-sitter `syntax` captures, full 16 ANSI + dim terminal colors, Git/diagnostic/debugger/Vim tokens, rainbow bracket `accents`, multiplayer `players` entries, `zed` installer support in `bin/breu.js`, self-contained `zed/` extension manifest (`breu-theme`), and publishing/update guide (`docs/ZED.md`, `docs/PUBLISHING_ZED.md`)
- Tiered Breu styling for T3 Code sidebar usage limit pills and Usage → Limits modal bars (`scripts/build-t3code.js` → `themes/breu-t3code.json`), coloring tracks, fills, borders, refill hatching, pace markers, and percentages across six thresholds (`95–100%` cyan, `70–94%` green, `50–69%` yellow, `25–49%` orange, `1–24%` red, `0%` purple on black) with automatic mirroring for both remaining and consumed usage modes (`docs/T3CODE.md`)
- Tiered Breu styling for T3 Code thread-details context window (`0–9%` cyan, `10–19%` green, `20–29%` yellow, `30–49%` orange, `50–100%` red — calibrated for 1M token windows) and machine load bars for CPU, Memory, and Disk (`0–19%` cyan, `20–39%` green, `40–59%` yellow, `60–79%` orange, `80–100%` red) with glowing bars, tinted tracks, and colored readouts (`docs/T3CODE.md`)

### Changed

- Removed OLED phrasing across documentation, CLI copy, and package metadata in favor of pure `#000000` black dark theme terminology

## [1.3.0] - 2026-12-14

### Added

- Claude Code custom theme (`npm run build:claude` → `themes/breu-claude.json`) with 63 Breu palette overrides, TrueColor dark surface/diff blends (`mixHex()` / `darkTint()`), fullscreen surfaces, shimmer animations, subagent colors, and `claude` installer support in `bin/breu.js` (`docs/CLAUDECODE.md`)
- Tracked developer documentation in the repository (`AGENTS.md`, `docs/DEVELOPMENT.md`, `docs/PUBLISHING.md`, `docs/OPENCODE.md`, `docs/T3CODE.md`, and `docs/CLAUDECODE.md`)
- T3 Code theme specification (`docs/T3CODE.md`) documenting transparent/glass layering, color mapping, and Pierre Dark CSS syntax overrides

### Changed

- Streamlined `AGENTS.md` with on-demand pointers to `docs/` and updated build, test, and publishing guides
- Updated `.gitignore`, `.npmignore`, and `.vscodeignore` to keep `docs/ROADMAP.md`, `stale/`, and `.vercel/` excluded from Git and published packages

## [1.2.0] - 2026-12-13

### Added

- T3 Code theme (`npm run build:t3code` → `themes/breu-t3code.json`) with Breu palette, transparent background/glass surfaces, frosted glass modals/composer/popovers/toasts, pure `#000000` code blocks, and full Highlights syntax token mapping
- Revamped zero-dependency interactive CLI (`bin/breu.js` / `npx @pedroab0/breu@latest`) with Clack-style tree UI, `NO_COLOR` support, vim (`j`/`k`) & number (`1-6`) shortcuts, clean `ESC`/`q` cancellation, non-TTY interactive fallback, environment & activation checks, and new flags (`--list`, `--version`, `--local`/`--global`, `--symlink`, space-separated `--tools`, tool aliases)
- Automated CLI unit test suite (`test/test_cli.js` / `npm test`) and tarball check script (`npm run pack:check`)

### Changed

- Included `build:t3code` in the multi-target `npm run build` pipeline
- Refined T3 Code theme (`scripts/build-t3code.js` → `themes/breu-t3code.json`) with cyan (`#8BE9FD`) inline chat code and translucent frosted glass (`blur(12px)`) across modals, composer bar, popovers, menus, tooltips, and toasts
- Refined OpenCode theme (`scripts/build-opencode.js` → `themes/breu-opencode.json`) with near-black `#08090B` element surfaces, pure `#000000` menus and selected list item text, bright ANSI diff highlights, and transparent diff context background
- Enhanced tool detection in `bin/breu.js` with cross-platform binary checks (`which`/`where`), `$OPENCODE_CONFIG_DIR`, `$XDG_CONFIG_HOME`, `$XDG_DATA_HOME` (Linux Warp), `$ZSH`/`$ZSH_CUSTOM`/`$ZDOTDIR`, `$GEMINI_CLI_HOME`, and `$T3_HOME`
- Updated `README.md` and `THEME.md` with T3 Code installation, upgraded CLI documentation, OpenCode mappings, accurate theme rule counts, and build documentation

### Fixed

- VSCodium (`codium` / `code-insiders`) extension installation in `bin/breu.js` (previously detected but only ran `code`)
- OpenCode theme inverted border hierarchy (`border` / `borderSubtle`), light gray prompt/autocomplete surface in OpenCode v2, and `syntaxOperator` color (`#FF79C6` → `#8BE9FD`) to match the VS Code palette

## [1.1.0] - 2026-10-12

### Added

- Interactive CLI theme installer via NPX (`bin/breu.js` / `npx @pedroab0/breu`) supporting selective tool configuration
- Zsh prompt theme with git status indicators (`npm run build:zsh` → `themes/breu.zsh-theme`)
- Zsh syntax highlighting configuration (`npm run build:zsh-syntax` → `themes/breu-zsh-syntax.zsh`)
- OpenCode theme (`npm run build:opencode` → `themes/breu-opencode.json`)
- Multi-target build pipeline compiling all 6 themes sequentially (`npm run build`)

### Changed

- Updated `README.md` with Quick Install via NPX, OpenCode, and Zsh installation instructions
- Added uniform "Building from source" sections across Warp, Zsh, Gemini CLI, and OpenCode
- Updated `THEME.md` with Zsh and OpenCode palette mappings
- Updated developer, publishing, and contributing documentation

## [1.0.4] - 2026-02-08

### Added

- Warp terminal theme with build script (`npm run build:warp`)
- Gemini CLI theme with build script (`npm run build:gemini`)
- New UI color tokens (`UI_BORDER`, `UI_BG_BADGE`, `UI_BG_BUTTON`, `UI_BG_INPUT`, `UI_BG_LIGHT`, `UI_BG_LIGHTER`, `UI_FG_BRIGHT`, `UI_FG_LIGHT`, `UI_FG_MUTED`, `UI_FG_DIM`, `UI_SELECTION`, `UI_GUIDE`, `UI_LIST_FOCUS`, `UI_LIST_HOVER`, `UI_ERROR_ALT`, `LINE_NUMBER`, `WARNING_GOLD`, `LIGHT_BLUE`, `BRACKET_2`, `BRACKET_3`)
- Alpha transparency tokens (`YELLOW_20`, `GREEN_20`, `ORANGE_25`, `UI_SELECTION_50`, `UI_FG_MUTED_25`, `UI_FG_MUTED_15`, `DIFF_INSERTED_20`, `UI_PEEK_MATCH_50`, `UI_SCROLL_ACTIVE_50`, `UI_SCROLL_50`, `UI_SCROLL_HOVER_50`)

### Changed

- Tokenized all hardcoded hex values in `src/breu.yml` into YAML anchors for consistency and maintainability
- Updated `THEME.md` to reference token names instead of raw hex values
- Updated `README.md` with Warp and Gemini CLI installation instructions

## [1.0.3] - 2026-01-09

### Fixed

- Fix `.vscodeignore` and `.gitignore` files

## [1.0.2] - 2026-01-09

### Added

- Semantic token colors for enhanced IDE highlighting

### Changed

- Updated blue color to #179FFF for better contrast and visual appeal

## [1.0.1] - 2025-11-28

### Changed

- Migrated theme source from JSON to YAML for better maintainability
- Color values now use YAML anchors for DRY (Don't Repeat Yourself) principle
- Improved `package.json` manifest with additional metadata fields

### Added

- Build system with `npm run build` to generate theme from YAML source
- Published to Open VSX Registry
- Download badge in README

## [1.0.0] - 2025-11-27

### Added

- Initial release
- True black (`#000000`) background
- Complete syntax highlighting for JavaScript, TypeScript, JSON, YAML, Markdown, and more
- Full terminal ANSI color palette (16 colors)
- Semantic highlighting support
- Debug panel theming with colored icons
- Git decoration colors (modified, added, deleted, untracked)
- Error/warning/info distinction (red/yellow/blue)
- Comment tag highlighting (TODO, FIXME, NOTE, ERROR)
- Editor widget styling (hover, suggestions, notifications)
- Bracket pair colorization
