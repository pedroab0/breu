# Claude Code Theme — Specification

This document covers the Breu theme specification for **Claude Code**, including
its custom JSON theme schema, base preset rationale, OLED surface and diff
blends, token mapping, known syntax-highlighting constraints, and installation
workflow.

---

## Overview

Claude Code loads custom terminal themes as JSON files from
`~/.claude/themes/` (or `$CLAUDE_CONFIG_DIR/themes/`) and hot-reloads file edits
automatically in active sessions. The build script `scripts/build-claude.js`
compiles `src/breu.yml` into `themes/breu-claude.json` using Claude Code's
three-field custom theme schema:

- **`name`**: `"Breu"` — display label shown in `/theme`.
- **`base`**: `"dark"` — preserves 24-bit TrueColor rendering for subtle OLED
  diff tints and uses Claude Code's built-in `Monokai Extended` diff syntax
  theme.
- **`overrides`**: 63 Breu color token overrides covering text/accents, status,
  input box/modes, diffs, fullscreen surfaces, usage meter, shimmer animations,
  subagent colors, and `ultrathink` rainbow gradients.

> **Pure black background:** Claude Code does not override your terminal
> emulator's base canvas color. Pair Breu for Claude Code with a `#000000`
> terminal theme (such as Breu for Warp via `themes/breu-warp.yaml`) for the
> full OLED look.

---

## Deliverables

| # | What | Where |
|---|------|-------|
| 1 | Build script | `scripts/build-claude.js` |
| 2 | Generated output | `themes/breu-claude.json` |
| 3 | npm script | `build:claude` (and wired into `build`) in `package.json` |
| 4 | CLI installer | `claude` target in `bin/breu.js` (auto-detects `$CLAUDE_CONFIG_DIR` / `~/.claude` or `claude` CLI; aliases: `claude-code`, `claudecode`) |

---

## Why `base: "dark"` & Syntax Highlighting Constraints

Claude Code's custom theme JSON (`~/.claude/themes/*.json`) only accepts
`name`, `base`, and `overrides` (unknown keys are silently ignored):

1. **No per-token code syntax overrides:** `overrides` styles UI chrome,
   borders, permission/mode indicators, diffs, fullscreen surfaces, shimmers,
   subagents, and `ultrathink` rainbows — it does **not** expose code token
   keys (`keyword`, `string`, `function`, `type`, `number`, `comment`) and does
   not load custom `.tmTheme` / `BAT_THEME` files.
2. **Engine-controlled `Syntax theme`:** The syntax highlighter is tied to the
   selected `base` preset:
   - `base: "dark"` → **`Monokai Extended`** for diffs/previews (Cyan keywords,
     Green functions, Yellow strings) with full **24-bit TrueColor** overrides.
   - `base: "dark-ansi"` → **`ansi`** (inherits 16 terminal ANSI colors), **but**
     quantizes `#RRGGBB` overrides down to the xterm 256-color palette.
3. **Why `dark-ansi` is not used:** In the xterm 256-color color cube, the
   lowest non-zero chromatic step is `95` (`#5F` → `ansi256(22)` `#005F00` and
   `ansi256(52)` `#5F0000`). Any subtle dark OLED diff background below that
   threshold snaps to the grayscale ramp (`ansi256(233)`/`234`/`236`), while
   pushing above it yields overly bright, harsh diff bands. Keeping
   `base: "dark"` preserves smooth 24-bit TrueColor OLED diff backgrounds
   matching Claude Code's calm default dark diff depth.

> Users who prefer plain unhighlighted code blocks can toggle syntax
> highlighting off inside `/theme` (`Ctrl+T`) or set
> `"syntaxHighlightingDisabled": true` in `~/.claude/settings.json`.

---

## OLED Surfaces & Diff Blends

Every output color is derived from `src/breu.yml` anchors — no hardcoded Breu
hex strings exist in `scripts/build-claude.js`.

- **`mixHex(hexA, hexB, weightB)`** linearly blends anchors against `*BG`
  (`#000000`) for deep OLED fullscreen/message surfaces (and blends `*ORANGE`
  toward `*ANSI_BRIGHT_WHITE` for shimmer highlights).
- **`darkTint(hex, brightness, purity = 0.65)`** scales the anchor's dominant
  RGB channel by `brightness` while dampening secondary channels by
  `brightness * (1 - purity)`, matching Claude Code's default `Dark mode` diff
  luminance over `#000000` without neon glare or gray desaturation.

| Constant | Formula | Output Hex | Claude Code Token(s) |
|----------|---------|------------|----------------------|
| `SURFACE_USER` | `mixHex(*BG, *UI_BG_INPUT, 0.55)` | `#101118` | `userMessageBackground` |
| `SURFACE_USER_HOVER` | `mixHex(*BG, *UI_BG_INPUT, 0.85)` | `#191A25` | `userMessageBackgroundHover` |
| `SURFACE_BASH` | `mixHex(*BG, *PINK, 0.08)` | `#140A10` | `bashMessageBackgroundColor` |
| `SURFACE_MEMORY` | `mixHex(*BG, *PURPLE, 0.10)` | `#130F19` | `memoryBackgroundColor` |
| `SURFACE_SIDEBAR` | `mixHex(*BG, *UI_BORDER, 0.55)` | `#0D0E11` | `composerSidebarBackground` |
| `DIFF_ADDED` | `darkTint(*GREEN, 0.16)` | `#042807` | `diffAdded` |
| `DIFF_ADDED_DIMMED` | `darkTint(*GREEN, 0.09)` | `#031704` | `diffAddedDimmed` |
| `DIFF_ADDED_WORD` | `darkTint(*GREEN, 0.28)` | `#08460C` | `diffAddedWord` |
| `DIFF_REMOVED` | `darkTint(*RED, 0.22)` | `#380707` | `diffRemoved` |
| `DIFF_REMOVED_DIMMED` | `darkTint(*RED, 0.12)` | `#1F0404` | `diffRemovedDimmed` |
| `DIFF_REMOVED_WORD` | `darkTint(*RED, 0.34)` | `#570A0A` | `diffRemovedWord` |
| `ORANGE_SHIMMER` | `mixHex(*ORANGE, *ANSI_BRIGHT_WHITE, 0.35)` | `#FFD19F` | `warningShimmer`, `rainbow_orange_shimmer` |

---

## Token Mapping (`overrides`)

### Text, Accents, Status & Input Modes

| Role | Claude Code Keys | Breu Anchor |
|------|------------------|-------------|
| Primary accent & Claude label | `claude`, `briefLabelClaude` / `claudeShimmer` | `*BLUE` (`#179FFF`) / `*LIGHT_BLUE` (`#5CB8FF`) |
| Foreground & inverse text | `text` / `inverseText` | `*FG` (`#F8F8F2`) / `*BG` (`#000000`) |
| Secondary & subtle UI | `inactive`, `inactiveShimmer` / `subtle` | `*UI_FG_MUTED`, `*UI_FG_LIGHT` / `*UI_FG_DIM` |
| Prompt border & selection | `promptBorder`, `promptBorderShimmer` / `selectionBg` | `*UI_GUIDE`, `*UI_FG_DIM` / `*UI_SELECTION` |
| Suggestions, permissions, IDE, You | `suggestion`, `permission`, `ide`, `briefLabelYou`, `rate_limit_fill` / `permissionShimmer` | `*CYAN` (`#8BE9FD`) / `*ANSI_BRIGHT_CYAN` |
| Usage meter empty track | `rate_limit_empty` | `*UI_BG_BADGE` (`#282C34`) |
| Success & Plan mode | `success`, `planMode` | `*GREEN` (`#50FA7B`) |
| Errors | `error` | `*RED` (`#FF5555`) |
| Warnings & Fast mode | `warning`, `fastMode` / `warningShimmer` / `fastModeShimmer` | `*ORANGE` / `ORANGE_SHIMMER` / `*YELLOW` |
| Accept-edits, Memory, Merged PR | `autoAccept`, `remember`, `merged` | `*PURPLE` (`#BD93F9`) |
| Bash input border & Ultracode | `bashBorder`, `effortUltra` | `*PINK` (`#FF79C6`) |

### Subagents & Ultrathink Rainbow

| Group | Claude Code Keys | Breu Anchors |
|-------|------------------|--------------|
| Subagents (8) | `{red,blue,green,yellow,purple,orange,pink,cyan}_FOR_SUBAGENTS_ONLY` | `*RED`, `*BLUE`, `*GREEN`, `*YELLOW`, `*PURPLE`, `*ORANGE`, `*PINK`, `*CYAN` |
| Rainbow base (7) | `rainbow_{red,orange,yellow,green,blue,indigo,violet}` | `*RED`, `*ORANGE`, `*YELLOW`, `*GREEN`, `*BLUE`, `*PURPLE`, `*PINK` |
| Rainbow shimmer (7) | `rainbow_{red,orange,yellow,green,blue,indigo,violet}_shimmer` | `*ANSI_BRIGHT_RED`, `ORANGE_SHIMMER`, `*ANSI_BRIGHT_YELLOW`, `*ANSI_BRIGHT_GREEN`, `*LIGHT_BLUE`, `*ANSI_BRIGHT_BLUE`, `*ANSI_BRIGHT_MAGENTA` |

---

## Palette Dependencies (Positional Destructuring)

`scripts/build-claude.js` reads `breu.base`, `breu.ansi`, and `breu.ui` from
`src/breu.yml` by index. When adding, removing, or reordering any anchor in
`src/breu.yml`, update the corresponding destructuring statement in
`scripts/build-claude.js`.

---

## Building & Installing

```bash
# Build Claude Code theme only
npm run build:claude
# Output: themes/breu-claude.json

# Install via Breu CLI (respects $CLAUDE_CONFIG_DIR, defaults to ~/.claude)
npx @pedroab0/breu@latest --tool claude

# Or copy manually
mkdir -p ~/.claude/themes
cp themes/breu-claude.json ~/.claude/themes/breu.json
```

Then run `/theme` inside Claude Code and select **Breu**, or set
`"theme": "custom:breu"` in `~/.claude/settings.json`.

> **First-time setup:** If `~/.claude/themes/` did not exist when Claude Code
> started, restart Claude Code once so it starts watching the folder. Subsequent
> theme edits hot-reload automatically.
