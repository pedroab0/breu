# Zed Theme — Specification

This document covers the Breu theme specification for **Zed**, including its
`v0.2.0` Theme Family JSON schema, pure-black surface hierarchy, Tree-sitter
syntax capture mapping, terminal/git/vim tokens, rainbow bracket accents,
multiplayer cursor colors, and installation workflow.

---

## Overview

Zed loads custom local themes as JSON files from `~/.config/zed/themes/`
(respecting `$XDG_CONFIG_HOME/zed/themes/` on macOS/Linux and
`%APPDATA%\Zed\themes\` on Windows). The build script `scripts/build-zed.js`
compiles `src/breu.yml` into `themes/breu-zed.json` conforming to Zed's
`https://zed.dev/schema/themes/v0.2.0.json` schema:

- **Theme family**: `"name": "Breu"`, `"author": "Pedro Barbosa"`
- **Theme variants** (all `"appearance": "dark"`):
  - **Breu** — `"background.appearance": "opaque"`, pure `#000000` black across editor, gutter, panels, tabs, title bar, status bar, toolbar, and integrated terminal, with `#0D0E11` elevated popups.
  - **Breu Blurred** — `"background.appearance": "blurred"`, `#000000B3` (70%) tinted window canvas (including `title_bar` and `status_bar`, which paint directly over the OS window outside `background`) over native OS blur, transparent child panes (`#00000000`) to prevent double-darkening, subtle `#00000040` active tab highlight, translucent dividers (`#3B404B66`), and `#0D0E11E6` (90%) elevated popups for crisp legibility.
  - **Breu Transparent** — `"background.appearance": "transparent"`, `#000000CC` (80%) translucent window canvas (including `title_bar` and `status_bar`) without OS blur, sharing the same transparent child panes and opaque-enough popups.
- **Full palette coverage**: UI chrome, borders, search/scrollbar/minimap,
  debugger, inline diff hunks, 16 ANSI + dim terminal colors, Git version
  control, diagnostics/status tokens, Vim/Helix mode badges, rainbow bracket
  `accents`, 8 `players` cursors/selections, and 53 Tree-sitter `syntax`
  captures.

---

## Deliverables

| # | What | Where |
|---|------|-------|
| 1 | Build script | `scripts/build-zed.js` |
| 2 | Generated output (CLI / manual) | `themes/breu-zed.json` |
| 3 | Zed extension package | `zed/` (`extension.toml`, `LICENSE`, `README.md`, generated `zed/themes/breu.json`) |
| 4 | npm script | `build:zed` (and wired into `build`) in `package.json` |
| 5 | CLI installer | `zed` target in `bin/breu.js` (auto-detects `$XDG_CONFIG_HOME/zed` / `~/.config/zed`, `%APPDATA%\Zed`, or `zed` CLI; alias: `zed-editor`) |
| 6 | Extension publishing guide | `docs/PUBLISHING_ZED.md` |

---

## Derived Tokens (No Hardcoded Breu Hex Values)

Every output color in `scripts/build-zed.js` is derived directly from
`src/breu.yml` anchors using two pure helper functions:

- **`withAlpha(hex, alphaHex)`** appends an uppercase 2-digit alpha channel
  (e.g., `00` for transparent borders/tracks, `1A` for diagnostic/status
  backgrounds, `1F`/`12` for inline diff hunks, `3D` for collaborator
  selections).
- **`mixHex(hexA, hexB, weightB)`** linearly blends two `#RRGGBB` anchors:
  - `SURFACE_ELEVATED = mixHex(*BG, *UI_BORDER, 0.55)` (`#0D0E11`) for
    command palette, menus, autocomplete popups, and multibuffer subheaders.
  - `statusBorder(color) = mixHex(*BG, color, 0.45)` for diagnostic/status
    borders.
  - `dimAnsi(color) = mixHex(*BG, color, 0.65)` for `terminal.ansi.dim_*`.

---

## UI, Editor, Git & Mode Mapping

### Surfaces & Borders

| Role | Zed Keys | Breu Source |
|------|----------|-------------|
| Pure black chrome & editor | `background`, `surface.background`, `editor.background`, `editor.gutter.background`, `editor.active_line.background`, `panel.background`, `tab_bar.background`, `tab.active_background`, `tab.inactive_background`, `title_bar.background`, `title_bar.inactive_background`, `toolbar.background`, `status_bar.background`, `terminal.background` | `*BG` (`#000000`) |
| Elevated popups & subheaders | `elevated_surface.background`, `panel.overlay_background`, `editor.subheader.background` | `SURFACE_ELEVATED` (`#0D0E11`) |
| Primary & subtle borders | `border` / `border.variant`, `pane_group.border`, `scrollbar.track.border` | `*UI_GUIDE` (`#3B404B`) / `*UI_BORDER` (`#181A1F`) |
| Focus & selection borders | `border.focused`, `drop_target.border` / `border.selected` | `*CYAN` (`#8BE9FD`) / `*BLUE` (`#179FFF`) |
| Interactive controls | `element.background` / `hover` / `active` / `selected` | `*UI_BG_INPUT` / `*UI_LIST_HOVER` / `*UI_LIST_FOCUS` / `*UI_BG_LIGHTER` |
| Text & accents | `text` / `text.muted` / `text.disabled` / `text.accent` | `*FG` / `*UI_FG_MUTED` / `*UI_FG_DIM` / `*CYAN` |
| Search matches | `search.match_background` / `search.active_match_background` | `*ORANGE_25` / `withAlpha(*CYAN, '40')` |
| Scrollbar & minimap thumbs | `scrollbar.thumb.*`, `minimap.thumb.*` | `*UI_SCROLL_50`, `*UI_SCROLL_HOVER_50`, `*UI_SCROLL_ACTIVE_50` |

### Editor, Debugger, Version Control & Vim/Helix

| Role | Zed Keys | Breu Source |
|------|----------|-------------|
| Line numbers | `editor.line_number` / `active_line_number` / `hover_line_number` | `*LINE_NUMBER` / `*UI_FG_LIGHT` / `*UI_FG_MUTED` |
| Guides & invisibles | `editor.indent_guide`, `editor.invisible` / `editor.wrap_guide` | `*UI_GUIDE` / `*UI_FG_MUTED_15` |
| Symbol & bracket highlights | `editor.document_highlight.read_background`, `bracket_background` / `write_background` | `*UI_SELECTION_50` / `*UI_FG_MUTED_25` |
| Debugger | `debugger.accent` / `editor.debugger_active_line.background` | `*RED` / `*GREEN_20` |
| Git status | `version_control.added` / `modified` / `deleted` / `renamed` / `conflict` | `*GREEN` / `*ORANGE` / `*RED` / `*CYAN` / `*PINK` |
| Diagnostics | `error` / `warning` / `info` / `hint` / `success` | `*RED` / `*WARNING_GOLD` / `*BLUE` / `*COMMENT` / `*GREEN` |
| Vim / Helix badges | `vim.normal.*` / `insert.*` / `replace.*` / `visual.*` / `visual_block.*` / `yank` | `*BLUE` / `*GREEN` / `*RED` / `*PURPLE` / `*PINK` (on `*BG` text) / `*ORANGE_25` |

### Accents & Players

- **`accents`**: `[*BLUE, *BRACKET_2, *BRACKET_3, *CYAN, *GREEN, *ORANGE, *PINK, *PURPLE]` — the first three levels match VS Code's `editorBracketHighlight.foreground1–3`.
- **`players[0]` (local user)**: `cursor: *CYAN`, `background: *CYAN`, `selection: *UI_SELECTION_50` (`#484E5B80`).
- **`players[1..7]` (collaborators)**: `*BLUE`, `*PINK`, `*GREEN`, `*PURPLE`, `*ORANGE`, `*YELLOW`, `*RED` with `3D` alpha selections.

---

## Tree-sitter Syntax Mapping (`syntax`)

| Capture(s) | Color | Style | Matches in `src/breu.yml` |
|------------|-------|-------|---------------------------|
| `comment`, `comment.doc`, `hint` | `*COMMENT` | normal | Comments, docstrings |
| `predictive` | `*COMMENT` | italic | Inline ghost completions |
| `keyword`, `operator`, `preproc`, `label`, `property` | `*CYAN` | normal | Keywords, operators, JSON/YAML/object properties |
| `function`, `function.builtin`, `function.method`, `text.literal`, `diff.plus` | `*GREEN` | normal | Functions, methods, Markdown inline code, diff additions |
| `attribute`, `selector.pseudo` | `*GREEN` | italic | HTML/CSS attributes, decorators, pseudo-selectors |
| `variable.parameter` | `*ORANGE` | italic | Function parameters |
| `emphasis.strong` | `*ORANGE` | bold (`700`) | Markdown bold |
| `string.special` | `*ORANGE` | normal | Dates, timestamps, special literals |
| `type`, `type.builtin`, `type.interface`, `enum` | `*PINK` | italic | Types, interfaces, primitives, enums |
| `tag`, `tag.doctype`, `selector`, `link_text`, `string.escape`, `punctuation.delimiter`, `punctuation.special` | `*PINK` | normal | Tags, CSS selectors, link text, escapes, separators, interpolation |
| `constructor`, `type.class`, `namespace` | `*BLUE` | normal | Classes, constructors, JSX components, namespaces |
| `constant`, `constant.builtin`, `boolean`, `number`, `string.special.symbol`, `variant`, `punctuation.markup` | `*PURPLE` | normal | Constants, booleans, numbers, symbols, enum variants |
| `variable.special` | `*PURPLE` | italic | `this`, `self`, `super` |
| `title` | `*PURPLE` | bold (`700`) | Markdown headings |
| `string` | `*YELLOW` | normal | Strings |
| `emphasis` | `*YELLOW` | italic | Markdown italics |
| `diff.minus` | `*RED` | normal | Diff deletions |
| `variable`, `primary`, `embedded`, `punctuation`, `punctuation.bracket`, `string.regex` | `*FG` | normal | Variables, brackets, RegExp strings |
| `link_uri`, `punctuation.list_marker` | `*CYAN` | normal | Markdown links and list bullets |

---

## Palette Dependencies (Positional Destructuring)

`scripts/build-zed.js` reads `breu.base`, `breu.ansi`, `breu.ui`, and
`breu.alpha` from `src/breu.yml` by index. When adding, removing, or reordering
any anchor in `src/breu.yml`, update the corresponding destructuring statement
in `scripts/build-zed.js`.

---

## Building & Installing

```bash
# Build Zed theme only (outputs themes/breu-zed.json and zed/themes/breu.json)
npm run build:zed

# Install via Breu CLI (respects $XDG_CONFIG_HOME/zed on macOS/Linux and %APPDATA%\Zed on Windows)
npx @pedroab0/breu@latest --tool zed

# Or copy manually (macOS / Linux)
mkdir -p ~/.config/zed/themes
cp themes/breu-zed.json ~/.config/zed/themes/breu.json
```

Then open Zed's Theme Selector (`Cmd+K Cmd+T` on macOS / `Ctrl+K Ctrl+T` on
Linux & Windows) and select **Breu**, **Breu Blurred**, or **Breu Transparent**,
or configure `~/.config/zed/settings.json`:

```json
{
  "theme": {
    "mode": "dark",
    "dark": "Breu",
    "light": "One Light"
  }
}
```

> **macOS / Linux note:** Switching between `Breu` (`opaque`) and `Breu Blurred` / `Breu Transparent` may require a full Zed restart (`Cmd+Q`) so the window compositor updates its vibrancy material.
