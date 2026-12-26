# T3 Code Theme — Specification

This document covers the Breu theme specification for **T3 Code**, including its
transparent/glass surface layering, color token mapping, Pierre Dark chat syntax
overrides, and installation workflow.

---

## Overview

T3 Code loads custom themes as JSON files (`version: 1`) from
`~/.t3/userdata/themes/` (or `$T3_HOME/userdata/themes/`). The build script
`scripts/build-t3code.js` compiles `src/breu.yml` into
`themes/breu-t3code.json`, combining:

1. **`colors`** — semantic UI tokens for chrome, toolbar, sidebar, chat, search,
   and integrated terminal.
2. **`syntax.dark`** — Tree-sitter / Highlights token map aligned with Breu's VS
   Code TextMate scopes.
3. **`css`** — scoped `html.dark` overrides that enable window transparency,
   frosted glass modals/composer/toasts, pure-black code blocks, and Breu syntax
   colors inside chat markdown code blocks.

---

## Deliverables

| # | What | Where |
|---|------|-------|
| 1 | Build script | `scripts/build-t3code.js` |
| 2 | Generated output | `themes/breu-t3code.json` |
| 3 | npm script | `build:t3code` (and wired into `build`) in `package.json` |
| 4 | CLI installer | `t3code` target in `bin/breu.js` (auto-detects `$T3_HOME` / `~/.t3` or `t3` CLI) |

---

## Transparency & Frosted Glass Architecture

Every surface and overlay color is derived from `src/breu.yml` anchors via
`withAlpha(hex, alphaHex)` — no hardcoded Breu hex outputs exist in the script.

### Surface Elevation Scale

| Constant | Formula | Opacity | Blur / Effect | Targets |
|----------|---------|---------|---------------|---------|
| `BG_TRANSPARENT` | `*BG` + `00` | 0% | None | `chrome`, `html.dark`, `body`, `[data-settings-page-scroll]` |
| `BG_GLASS_BACKDROP` | `*BG` + `2E` | ~18% | `blur(4px)` | Dialog, alert-dialog, sheet, and drawer backdrops |
| `BG_GLASS_MODAL` | `*BG` + `4D` | ~30% | `blur(12px) saturate(1.35) brightness(1.08)` + top sheen & rim highlight | Composer host (`[data-slot="composer-host"]`), dialogs, sheets, drawers, command dialog |
| `BG_GLASS_POPUP` | `*BG` + `73` | ~45% | `blur(12px) saturate(1.3) brightness(1.05)` + top sheen & rim highlight | `surfaceOverlay`, popovers, menus, selects, comboboxes, tooltips, toasts (`[data-sonner-toast]`) |
| `BG_GLASS_MEDIUM` | `*BG` + `80` | 50% | `blur(18px) saturate(1.15)` | `sidebar`, `muted`, `[data-slot="sidebar"]`, `[data-slot="sidebar-inner"]` |
| `BG_GLASS_BAR` | `*BG` + `99` | 60% | `blur(16px) saturate(1.15)` | `toolbar`, `secondary`, `sidebarControlSurface`, `[data-chat-header]` |
| `BG_GLASS_HEAVY` | `*BG` + `CC` | 80% | `blur(16px) saturate(1.12)` | `messageSurface`, user message bubbles, thread details card, terminal drawer |
| `BG` | `*BG` | 100% | Solid `#000000` | `canvas`, `surface`, `surfaceRaised`, `codeBackground`, `terminalBackground` (T3 Code replaces a transparent value with its own `#0E1218`), `.chat-markdown-codeblock` |

### Glass Highlights & Borders

- `GLASS_BORDER` (`*UI_FG_BRIGHT` + `1A`), `GLASS_SHEEN_TOP` (`12`),
  `GLASS_SHEEN_BOTTOM` (`05`), and `GLASS_RIM_HIGHLIGHT` (`1F`) provide a subtle
  top-edge specular rim on glass modals, popups, and the composer.
- `[data-workspace-area="conversation"]` uses
  `var(--theme-background-image, transparent) center / cover no-repeat`, so
  optional background images remain supported while defaulting to transparent.

### Code Blocks & Inline Code

- **Fenced code blocks (`.chat-markdown-codeblock`)**: solid `#000000` (`*BG`)
  for maximum dark contrast, `*FG` text, `*UI_SELECTION` selection background,
  and translucent `*UI_BORDER` (`99`) border.
- **Inline code (`.chat-markdown :not(pre) > code`)**: `*CYAN` (`#8BE9FD`) text
  over translucent `*UI_BG_BADGE` (`#282C3499`) with translucent
  `*UI_BG_LIGHTER` (`99`) border.

### Sidebar & Usage Modal Limit Bars (`buildUsageLimitCss`)

T3 Code renders per-provider usage limits both as compact pills inside the
thread details sidebar (`[data-thread-details-block-id="usage"]`) and as full
progress cards inside the **Usage → Limits** modal. In both views, the inner
fill element carries an inline `style="width: N%"` percentage.
`buildUsageLimitCss()` styles both views with a dark Breu track, translucent
horizontal fill gradient, subtle matching border, colored percentage readout,
tinted pace marker, and (in the modal) tinted diagonal refill hatching and reset
time chips across six tiers — automatically mirroring thresholds between
**remaining** (`% left` / `% restante`) and **consumed** (`% used` / `% usado`)
modes:

| Remaining | Used | Accent Anchor | Fill / Border Anchor | Track |
|-----------|------|---------------|----------------------|-------|
| `95–100%` | `0–5%` | `*CYAN` (`#8BE9FD`) | `*CYAN` | `*BG` + `99` |
| `70–94%` | `6–30%` | `*GREEN` (`#50FA7B`) | `*GREEN` | `*BG` + `99` |
| `50–69%` | `31–50%` | `*YELLOW` (`#F1FA8C`) | `*YELLOW` | `*BG` + `99` |
| `25–49%` | `51–75%` | `*ORANGE` (`#FFB86C`) | `*ORANGE` | `*BG` + `99` |
| `1–24%` | `76–99%` | `*ANSI_BRIGHT_RED` (`#FF6E6E`) | `*RED` (`#FF5555`) | `*BG` + `99` |
| `0%` | `100%` | `*PURPLE` (`#BD93F9`) | `*PURPLE` | `*BG` + `CC` |

### Context Window & Machine Load Bars (`buildMeterBarCss`)

Both the thread details context bar (`[data-thread-details-block-id="context"]`)
and machine load bars (`[data-thread-details-block-id="machineLoad"]` — CPU,
Memory, and Disk) expose their usage percentage via inline
`style="width: max(N%, 6px)"`. `buildMeterBarCss()` styles their tracks, glowing
fill bars, ticks, and readouts across five Breu tiers:

| Tier | Context (1M calibration) | Machine Load (CPU / Memory / Disk) | Bar Anchor | Readout Anchor |
|------|--------------------------|------------------------------------|------------|----------------|
| Idle / Low | `0–9%` (`0 – 99k`) | `0–19%` | `*CYAN` (`#8BE9FD`) | `*CYAN` (`#8BE9FD`) |
| Normal | `10–19%` (`100k – 199k`) | `20–39%` | `*GREEN` (`#50FA7B`) | `*GREEN` (`#50FA7B`) |
| Moderate | `20–29%` (`200k – 299k`) | `40–59%` | `*YELLOW` (`#F1FA8C`) | `*YELLOW` (`#F1FA8C`) |
| High | `30–49%` (`300k – 499k`) | `60–79%` | `*ORANGE` (`#FFB86C`) | `*ORANGE` (`#FFB86C`) |
| Critical | `50–100%` (`500k+`) | `80–100%` | `*RED` (`#FF5555`) | `*ANSI_BRIGHT_RED` (`#FF6E6E`) |

---

## Core UI Color Mapping (`colors`)

| Role | T3 Code Keys | Breu Anchor |
|------|--------------|-------------|
| Primary accent & actions | `accent`, `messageAction` | `*BLUE` (`#179FFF`) |
| Action hover | `messageActionHover` | `*LIGHT_BLUE` (`#5CB8FF`) |
| Focus ring, updates & cursor | `focus`, `update`, `updateForeground`, `terminalCursor` | `*CYAN` (`#8BE9FD`) |
| Primary & secondary text | `text`, `codeForeground`, `terminalForeground` / `textMuted`, `sidebarMutedForeground` | `*FG` (`#F8F8F2`) / `*UI_FG_MUTED` (`#9DA5B4`) |
| Error states | `error` / `errorForeground` / `errorSurface` | `*RED` / `*ANSI_BRIGHT_RED` / `*RED` + `26` |
| Warning & search matches | `warning`, `searchMatchActiveBackground` / `searchMatchBackground` | `*ORANGE` / `*ORANGE_25` |
| Terminal selection & scrollbars | `terminalSelection` / `terminalScrollbar` / `terminalScrollbarHover` | `*UI_SELECTION_50` / `*UI_SCROLL_50` / `*UI_SCROLL_HOVER_50` |

---

## Syntax Highlighting

### 1. Native Token Map (`syntax.dark`)

Maps Tree-sitter / Highlights scopes directly to Breu anchors:

- **Comments & hints**: `*COMMENT` (`#6272A4`)
- **Keywords, operators, properties, JSON keys, JSDoc tags, markdown links/lists**: `*CYAN` (`#8BE9FD`)
- **Functions, methods, decorators, HTML/JSX attributes, CSS selectors, inline literals, diff additions**: `*GREEN` (`#50FA7B`)
- **Strings, markdown emphasis**: `*YELLOW` (`#F1FA8C`)
- **Parameters, markdown bold**: `*ORANGE` (`#FFB86C`)
- **Types, enums, namespaces, tags, CSS properties, escapes, link text**: `*PINK` (`#FF79C6`)
- **Classes, constructors, JSX components**: `*BLUE` (`#179FFF`)
- **Numbers, booleans, constants, `this`/`self`, headings**: `*PURPLE` (`#BD93F9`)
- **Diff deletions**: `*RED` (`#FF5555`)

### 2. Chat Markdown Syntax Override (`buildSyntaxOverrideCss`)

T3 Code renders chat markdown code blocks with inline `style="color: #..."`
tokens emitted by its built-in **Pierre Dark** highlighter rather than reading
`syntax.dark`. To keep chat code blocks consistent with Breu,
`buildSyntaxOverrideCss()` generates case-insensitive attribute selectors:

```css
html.dark .chat-markdown-codeblock span[style*="<pierreHex>" i] {
  color: <breuAnchor> !important;
}
```

> **Rule:** The inline hex strings inside `buildSyntaxOverrideCss()` in
> `scripts/build-t3code.js` are strictly **source selectors** matching Pierre
> Dark's rendered colors. All target output colors come from `src/breu.yml`
> anchors.

---

## Palette Dependencies (Positional Destructuring)

`scripts/build-t3code.js` reads all four arrays from `src/breu.yml` by index:
`breu.base`, `breu.ansi`, `breu.ui`, and `breu.alpha`. When adding, removing, or
reordering any anchor in `src/breu.yml`, update the corresponding destructuring
statement in `scripts/build-t3code.js`.

---

## Building & Installing

```bash
# Build T3 Code theme only
npm run build:t3code
# Output: themes/breu-t3code.json

# Install via Breu CLI
npx @pedroab0/breu --tool t3code

# Or copy manually
mkdir -p ~/.t3/userdata/themes
cp themes/breu-t3code.json ~/.t3/userdata/themes/breu.json
```

Then open T3 Code **Settings → Appearance → Theme** and select **Breu**.
