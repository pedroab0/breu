# Breu Theme Documentation

A dark theme with a pure `#000000` black background and carefully curated color palette. Available for Visual Studio Code, Warp terminal, Zsh (prompt & syntax highlighting), Gemini CLI, OpenCode, T3 Code, Claude Code, and Zed. Can be installed across tools with a single command via NPX (`npx @pedroab0/breu`).

## Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Black | `#000000` | Background |
| White | `#F8F8F2` | Default text, variables, object keys |
| Gray | `#6272A4` | Comments, muted text |
| Cyan | `#8BE9FD` | Keywords, storage, modifiers, JSDoc tags |
| Green | `#50FA7B` | Functions, attributes, inline code |
| Orange | `#FFB86C` | Parameters, warnings, modified files |
| Pink | `#FF79C6` | Tags, types, escape sequences, separators |
| Purple | `#BD93F9` | Constants, `this`/`self`, headings |
| Red | `#FF5555` | Errors, deletions, RegExp assertions |
| Yellow | `#F1FA8C` | Strings, quotes, blockquotes |
| Blue | `#179FFF` | Classes, activity bar badge, info icons |

## Theme File Structure

```text
breu-color-theme.json
├── name: "Breu"
├── semanticClass: "theme.breu"
├── semanticHighlighting: true
├── semanticTokenColors: { ... } # IDE semantic token colors
├── colors: { ... }              # UI colors
└── tokenColors: [ ... ]         # Syntax highlighting
```

---

## UI Colors (`colors`)

### Activity Bar

| Key | Value | Description |
|-----|-------|-------------|
| `activityBar.background` | `*BG` | Sidebar background |
| `activityBar.foreground` | `*UI_FG_LIGHT` | Icon color |
| `activityBarBadge.background` | `*BLUE` | Badge background |
| `activityBarBadge.foreground` | `*UI_FG_BRIGHT` | Badge text |

### Editor

| Key | Value | Description |
|-----|-------|-------------|
| `editor.background` | `*BG` | Editor background |
| `editor.findMatchHighlightBackground` | `*ORANGE_25` | Search match highlight |
| `editor.lineHighlightBackground` | `*BG` | Current line highlight |
| `editor.selectionBackground` | `*UI_SELECTION` | Selected text background |
| `editor.selectionHighlightBackground` | `*UI_SELECTION_50` | Other occurrences |
| `editor.wordHighlightBackground` | `*UI_SELECTION_50` | Word highlight |
| `editor.wordHighlightStrongBackground` | `*UI_FG_MUTED_25` | Strong word highlight |

### Editor Cursor & Indicators

| Key | Value | Description |
|-----|-------|-------------|
| `editorCursor.foreground` | `*CYAN` | Cursor color |
| `editorError.foreground` | `*RED` | Error underline |
| `editorWarning.foreground` | `*WARNING_GOLD` | Warning underline |
| `editorInfo.foreground` | `*BLUE` | Info underline |

### Bracket Highlighting

| Key | Value | Description |
|-----|-------|-------------|
| `editorBracketHighlight.foreground1` | `*BLUE` | Level 1 - Blue |
| `editorBracketHighlight.foreground2` | `*BRACKET_2` | Level 2 - Orchid |
| `editorBracketHighlight.foreground3` | `*BRACKET_3` | Level 3 - Gold |

### Editor Widgets

| Key | Value | Description |
|-----|-------|-------------|
| `editorHoverWidget.background` | `*BG` | Hover popup background |
| `editorHoverWidget.border` | `*UI_BORDER` | Hover popup border |
| `editorSuggestWidget.background` | `*BG` | Autocomplete background |
| `editorSuggestWidget.border` | `*UI_BORDER` | Autocomplete border |
| `editorSuggestWidget.highlightForeground` | `*CYAN` | Match highlight |
| `editorSuggestWidget.selectedBackground` | `*UI_BG_LIGHTER` | Selected item |

### Git Decorations

| Key | Value | Description |
|-----|-------|-------------|
| `gitDecoration.modifiedResourceForeground` | `*ORANGE` | Modified files |
| `editorGutter.modifiedBackground` | `*ORANGE` | Gutter modified indicator |
| `minimapGutter.modifiedBackground` | `*ORANGE` | Minimap modified indicator |

### Lists

| Key | Value | Description |
|-----|-------|-------------|
| `list.activeSelectionBackground` | `*UI_BG_LIGHTER` | Selected item background |
| `list.activeSelectionForeground` | `*UI_FG_LIGHT` | Selected item text |
| `list.focusBackground` | `*UI_LIST_FOCUS` | Focused item background |
| `list.highlightForeground` | `*CYAN` | Match highlight |
| `list.hoverBackground` | `*UI_LIST_HOVER` | Hover background |

### Notifications

| Key | Value | Description |
|-----|-------|-------------|
| `notifications.background` | `*UI_BG_LIGHT` | Notification background |
| `notifications.foreground` | `*UI_FG_LIGHT` | Notification text |
| `notificationsInfoIcon.foreground` | `*BLUE` | Info icon |
| `notificationsWarningIcon.foreground` | `*ORANGE` | Warning icon |
| `notificationsErrorIcon.foreground` | `*RED` | Error icon |

### Sidebar & Status Bar

| Key | Value | Description |
|-----|-------|-------------|
| `sideBar.background` | `*BG` | Sidebar background |
| `sideBarSectionHeader.background` | `*BG` | Section header background |
| `statusBar.background` | `*BG` | Status bar background |
| `statusBar.foreground` | `*UI_FG_MUTED` | Status bar text |
| `statusBarItem.remoteBackground` | `*BG` | Remote indicator background |
| `statusBarItem.remoteForeground` | `*CYAN` | Remote indicator text |

### Tabs & Title Bar

| Key | Value | Description |
|-----|-------|-------------|
| `tab.activeBackground` | `*BG` | Active tab background |
| `tab.inactiveBackground` | `*BG` | Inactive tab background |
| `tab.border` | `*BG` | Tab border |
| `titleBar.activeBackground` | `*BG` | Title bar background |

### Terminal

| Key | Value | Description |
|-----|-------|--------------|
| `terminal.background` | `*BG` | Background |
| `terminal.foreground` | `*FG` | Default text |
| `terminal.ansiBlack` | `*ANSI_BLACK` | Black |
| `terminal.ansiRed` | `*ANSI_RED` | Red |
| `terminal.ansiGreen` | `*ANSI_GREEN` | Green |
| `terminal.ansiYellow` | `*ANSI_YELLOW` | Yellow |
| `terminal.ansiBlue` | `*ANSI_BLUE` | Blue (purple) |
| `terminal.ansiMagenta` | `*ANSI_MAGENTA` | Magenta |
| `terminal.ansiCyan` | `*ANSI_CYAN` | Cyan |
| `terminal.ansiWhite` | `*ANSI_WHITE` | White |

---

## Zsh Theme (`breu.zsh-theme`)

The Zsh theme uses TrueColor (`%F{#RRGGBB}`) to match the palette exactly.

| Element | Color | Description |
|---------|-------|-------------|
| Current Directory | `*CYAN` | `%~` in the prompt |
| Git Branch | `*PINK` | Branch name in brackets |
| Success Indicator | `*GREEN` | `➜` when last command succeeded |
| Error Indicator | `*RED` | `➜` when last command failed |

---

## OpenCode Theme (`breu-opencode.json`)

The OpenCode theme maps the Breu color palette to OpenCode's semantic UI, diff, and syntax tokens:

### Core UI

| OpenCode Key | Breu Anchor | Description |
|---|---|---|
| `primary` | `*BLUE` | Primary accent for commands and active elements |
| `secondary` | `*PINK` | Secondary accent for tags, types, and badges |
| `accent` | `*CYAN` | Interactive highlights and cursor |
| `text` | `*FG` | Primary text |
| `textMuted` | `*UI_FG_MUTED` | Secondary text |
| `selectedListItemText` | `*BG` | High-contrast text on active selections and pills |
| `background` | `none` | Inherits terminal background (true black) |
| `backgroundPanel` | `transparent` | Transparent panel surfaces |
| `backgroundElement` | `#08090B` | Near-black dark surface for prompt bar, `/` autocomplete, and active tab |
| `backgroundMenu` | `*BG` | Pure black (`#000000`) dialogs, popups, and menus |
| `border` | `*UI_GUIDE` | Default visible borders |
| `borderActive` | `*UI_SELECTION` | Active focus borders and scrollbar |
| `borderSubtle` | `*UI_BORDER` | Subtle dividers and guides |

### Diff View

| OpenCode Key | Breu Anchor | Description |
|---|---|---|
| `diffAdded` / `diffHighlightAdded` | `*GREEN` / `*ANSI_BRIGHT_GREEN` | Added text and inline word highlight |
| `diffRemoved` / `diffHighlightRemoved` | `*RED` / `*ANSI_BRIGHT_RED` | Removed text and inline word highlight |
| `diffContext` / `diffHunkHeader` | `*COMMENT` | Context lines and hunk headers |
| `diffContextBg` | `transparent` | Transparent context background |
| `diffAddedBg` / `diffAddedLineNumberBg` | `#001A0D` / `#001208` | Dark green background for added lines and gutter |
| `diffRemovedBg` / `diffRemovedLineNumberBg` | `#1A0000` / `#120000` | Dark red background for removed lines and gutter |
| `diffLineNumber` | `*LINE_NUMBER` | Gutter line numbers |

### Syntax

| OpenCode Key | Breu Anchor | Description |
|---|---|---|
| `syntaxComment` | `*COMMENT` | Comments and documentation |
| `syntaxKeyword` / `syntaxOperator` | `*CYAN` | Keywords, storage, modifiers, and operators |
| `syntaxFunction` | `*GREEN` | Functions and methods |
| `syntaxVariable` / `syntaxPunctuation` | `*FG` | Variables and brackets/punctuation |
| `syntaxString` | `*YELLOW` | Strings and characters |
| `syntaxNumber` | `*PURPLE` | Numbers, booleans, and constants |
| `syntaxType` | `*PINK` | Types, interfaces, and modules |

---

## T3 Code Theme (`breu-t3code.json`)

The T3 Code theme maps the Breu palette across T3 Code's 61 UI color roles, Highlights syntax tokens (`syntax.dark`), and custom CSS with a transparent chrome/conversation background, frosted glass modals/popovers/toasts/composer, pure `#000000` code blocks, and cyan inline chat code:

| T3 Code Role / Layer | Breu Anchor | Description |
|---|---|---|
| `canvas` / `surface` / `surfaceRaised` / `codeBackground` | `*BG` (`#000000`) | Pure black canvas, cards, and code blocks |
| `chrome` / `terminalBackground` | `#00000000` | Transparent base chrome and terminal background |
| `modals` / `composer` / `surfaceOverlay` (popovers & toasts) | `#0000004D` / `#00000073` | Frosted black glass surfaces (`blur(12px)`) with subtle light rim |
| `sidebar` / `toolbar` | `#00000080` / `#00000099` | Translucent black glass navigation surfaces |
| `text` / `codeForeground` / `terminalForeground` | `*FG` (`#F8F8F2`) | Default text |
| `accent` / `messageAction` | `*BLUE` (`#179FFF`) | Primary actions and active accents |
| `focus` / `update` / `terminalCursor` / inline chat code | `*CYAN` (`#8BE9FD`) | Focus rings, updates, terminal cursor, and inline markdown code |
| `error` / `warning` | `*RED` / `*ORANGE` | Error and warning states |
| `syntax.dark` | Full Breu token map | Matches `src/breu.yml` / `themes/breu-color-theme.json` |

---

## Zed Theme (`breu-zed.json`)

The Zed theme targets Zed's `v0.2.0` Theme Family schema (`https://zed.dev/schema/themes/v0.2.0.json`) with three dark variants — **Breu** (pure `#000000` opaque canvas), **Breu Blurred** (`#000000B3` native OS blur with matching title/status bars, transparent panes, and `#0D0E11E6` popups), and **Breu Transparent** (`#000000CC` without blur) — plus full 16 ANSI + dim terminal colors, Git/diagnostic/Vim tokens, rainbow bracket `accents`, 8 multiplayer `players` entries (local cursor `*CYAN`, selection `*UI_SELECTION_50`), and 53 Tree-sitter `syntax` captures matching `src/breu.yml`. See `docs/ZED.md` for the complete mapping.

---

## Token Colors (`tokenColors`)

### Text & Markup

| Name | Scopes | Color | Style |
|------|--------|-------|-------|
| Source | `source` | `#F8F8F2` | - |
| Emphasis | `emphasis` | - | italic |
| Strong | `strong` | - | bold |
| Header | `header` | `#BD93F9` | - |
| Markup headings | `markup.heading` | `#BD93F9` | bold |
| Markup italic | `markup.italic` | `#F1FA8C` | italic |
| Bold markup | `markup.bold` | `#FFB86C` | bold |
| Blockquotes | `markup.quote` | `#F1FA8C` | italic |
| Inline code | `markup.inline.raw` | `#50FA7B` | - |
| Links | `markup.underline.link` | `#8BE9FD` | - |

### Diff

| Name | Scopes | Color |
|------|--------|-------|
| Inserted | `markup.inserted` | `#50FA7B` |
| Deleted | `markup.deleted` | `#FF5555` |
| Changed | `markup.changed` | `#FFB86C` |
| Diff header | `meta.diff`, `meta.diff.header` | `#6272A4` |

### Classes & Types

| Name | Scopes | Color | Style |
|------|--------|-------|-------|
| Class names | `entity.name.class`, `entity.name.type.class` | `#179FFF` | - |
| Inherited classes | `entity.other.inherited-class` | `#179FFF` | italic |
| Types | `entity.name.type`, `support.type`, etc. | `#FF79C6` | italic |
| Generics | `entity.name.type.type-parameter` | `#FF79C6` | - |

### Functions

| Name | Scopes | Color | Style |
|------|--------|-------|-------|
| Function names | `entity.name.function`, `meta.function-call.*` | `#50FA7B` | - |
| Function parameters | `variable.parameter` | `#FFB86C` | italic |
| Decorators | `meta.decorator variable.*` | `#50FA7B` | italic |

### Keywords & Storage

| Name | Scopes | Color |
|------|--------|-------|
| Keywords | `keyword`, `punctuation.definition.keyword` | `#8BE9FD` |
| Storage | `storage` | `#8BE9FD` |
| Modifiers | `storage.modifier` | `#8BE9FD` |
| Keyword "new" | `keyword.control.new`, `keyword.operator.new` | - (bold) |

### Variables & Constants

| Name | Scopes | Color | Style |
|------|--------|-------|-------|
| Variables | `variable` | `#F8F8F2` | - |
| Constants | `constant`, `variable.other.constant` | `#BD93F9` | - |
| this/super/self | `variable.language`, `keyword.other.this` | `#BD93F9` | italic |
| Shell variables | `source.shell variable.other` | `#BD93F9` | - |

### Strings

| Name | Scopes | Color |
|------|--------|-------|
| Strings | `string` | `#F1FA8C` |
| String quotes | `punctuation.definition.string.*` | `#F1FA8C` |
| Escape sequences | `constant.character.escape` | `#FF79C6` |
| Docstrings | `string.quoted.docstring.multi` | `#6272A4` |
| RegExp strings | `string.regexp` | `#F8F8F2` |

### HTML/CSS

| Name | Scopes | Color | Style |
|------|--------|-------|-------|
| HTML tags | `entity.name.tag` | `#FF79C6` | - |
| Attributes | `entity.other.attribute-name` | `#50FA7B` | italic |
| CSS selectors | `meta.selector` | `#FF79C6` | - |

### Comments & Documentation

| Name | Scopes | Color | Style |
|------|--------|-------|-------|
| Comments | `comment` | `#6272A4` | - |
| JSDoc keywords | `storage.type.class.jsdoc`, `comment.block.documentation keyword` | `#8BE9FD` | - |
| JSDoc types | `comment.block.documentation entity.name.type` | `#8BE9FD` | italic |
| JSDoc parameters | `comment.block.documentation variable` | `#FFB86C` | italic |

### Serializable Languages (JSON, YAML, TOML)

| Name | Scopes | Color |
|------|--------|-------|
| Keys | `support.type.property-name.json`, `entity.name.tag.yaml`, `variable.other.key.toml` | `#8BE9FD` |
| Dates/timestamps | `constant.other.date`, `constant.other.timestamp` | `#FFB86C` |

### Punctuation

| Name | Scopes | Color |
|------|--------|-------|
| Brackets/braces | `meta.brace.round`, `punctuation.definition.*` | `#F8F8F2` |
| Separators | `punctuation.separator.*` | `#FF79C6` |
| Interpolation | `punctuation.definition.template-expression.*` | `#FF79C6` |

---

## Color Philosophy

- **Pure black background** (`#000000`) - Maximum contrast, deep dark canvas
- **Cyan for keywords** - Reserved words stand out clearly
- **Green for functions** - Easy to identify callable code
- **Pink for types** - Distinguishes type information
- **Yellow for strings** - Clearly marks literal values
- **Orange for parameters/warnings** - Draws attention without being alarming
- **Purple for constants** - Indicates immutable values
- **Blue for classes** - Separates class definitions from types

---

## File Structure Summary

```text
semanticTokenColors: 8 semantic token rules
colors: 132 UI color definitions
tokenColors: 84 syntax highlighting rules
```

Total theme definitions: **224 color rules**
