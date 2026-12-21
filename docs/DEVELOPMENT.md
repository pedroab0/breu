# Breu Theme - Development Guide

This guide covers the complete development workflow for the Breu VS Code theme, from editing colors to testing locally.

---

## Project Structure

```text
breu/
├── bin/
│   └── breu.js                 # Universal interactive installer CLI (npx @pedroab0/breu)
├── src/
│   └── breu.yml                # Source theme file (edit this)
├── themes/
│   ├── breu-color-theme.json   # Generated VS Code theme
│   ├── breu-warp.yaml          # Generated Warp terminal theme
│   ├── breu-gemini.json        # Generated Gemini CLI theme
│   ├── breu.zsh-theme          # Generated Zsh prompt theme
│   ├── breu-zsh-syntax.zsh     # Generated Zsh syntax highlighting
│   ├── breu-opencode.json      # Generated OpenCode theme
│   ├── breu-t3code.json        # Generated T3 Code theme
│   ├── breu-claude.json        # Generated Claude Code theme
│   └── breu-zed.json           # Generated Zed theme
├── scripts/
│   ├── build.js                # YAML → VS Code JSON
│   ├── build-warp.js           # YAML → Warp YAML
│   ├── build-gemini.js         # YAML → Gemini CLI JSON
│   ├── build-zsh.js            # YAML → Zsh prompt theme
│   ├── build-zsh-syntax.js     # YAML → Zsh syntax config
│   ├── build-opencode.js       # YAML → OpenCode JSON
│   ├── build-t3code.js         # YAML → T3 Code JSON
│   ├── build-claude.js         # YAML → Claude Code JSON
│   ├── build-zed.js            # YAML → Zed JSON
│   └── publish-npm.js          # Automated scoped npm publish pipeline
├── docs/
│   ├── CLAUDECODE.md           # Claude Code theme specification
│   ├── DEVELOPMENT.md          # This file
│   ├── OPENCODE.md             # OpenCode theme specification
│   ├── PUBLISHING.md           # Publishing guide
│   ├── PUBLISHING_ZED.md       # Zed Extension Registry publishing & update guide
│   ├── T3CODE.md               # T3 Code theme specification
│   └── ZED.md                  # Zed theme specification
├── zed/
│   ├── extension.toml          # Zed extension manifest (breu-theme)
│   ├── LICENSE                 # MIT license for Zed extension
│   ├── README.md               # Zed Extension Registry README
│   └── themes/
│       └── breu.json           # Generated Zed extension theme
├── test/
│   └── test_cli.js             # CLI installer unit & subprocess tests
├── assets/
│   └── breu.png                # Marketplace icon
├── .vscode/
│   └── launch.json             # Debug configuration
├── .npmignore                  # npm package whitelist/ignores
├── .vscodeignore               # VS Code extension packaging ignores
├── AGENTS.md                   # Coding assistant guide & pointers
├── package.json                # Extension & CLI manifest
└── ...
```

---

## Development Workflow

### 1. Prerequisites

Install dependencies:

```bash
npm install
```

Required packages:
- `js-yaml` — Parses YAML source file
- `@vscode/vsce` — Packages and publishes the extension

### 2. Theme Source File

All theme customization is done in `src/breu.yml`. This file uses YAML anchors for maintainable color definitions.

#### Color Palette (Anchors)

Colors are defined once using YAML anchors (`&NAME`) and referenced with aliases (`*NAME`). The palette is organized into four sections:

**Base colors** — Core theme palette:

```yaml
breu:
  base:
    - &BG        '#000000'   # Background - Pure black
    - &FG        '#F8F8F2'   # Foreground - White
    - &SELECTION '#44475A'   # Selection
    - &COMMENT   '#6272A4'   # Comments - Muted blue-gray
    - &CYAN      '#8BE9FD'   # Keywords, storage
    - &GREEN     '#50FA7B'   # Functions, attributes
    - &ORANGE    '#FFB86C'   # Parameters, warnings
    - &PINK      '#FF79C6'   # Tags, types
    - &PURPLE    '#BD93F9'   # Constants, this/self
    - &RED       '#FF5555'   # Errors, deletions
    - &YELLOW    '#F1FA8C'   # Strings
    - &BLUE      '#179FFF'   # Classes, info
```

**ANSI colors** — 16 terminal colors (normal + bright variants).

**UI colors** — Named tokens for VS Code interface elements:

```yaml
  ui:
    - &UI_BORDER      '#181A1F'   # Borders, dividers
    - &UI_BG_BADGE    '#282C34'   # Badge background
    - &UI_BG_BUTTON   '#404754'   # Button background
    - &UI_BG_INPUT    '#1D1F2B'   # Input field background
    - &UI_BG_LIGHT    '#21252B'   # Elevated surfaces
    - &UI_FG_MUTED    '#9DA5B4'   # Muted foreground
    - &UI_SELECTION   '#484E5B'   # Editor selection
    # ... and more
```

**Alpha colors** — Transparency variants (hex with alpha channel):

```yaml
  alpha:
    - &YELLOW_20          '#F1FA8C33'   # YELLOW at 20%
    - &UI_SELECTION_50    '#484E5B80'   # UI_SELECTION at 50%
    - &ORANGE_25          '#FFB86C40'   # ORANGE at 25%
    # ... and more
```

> **Rule:** No hardcoded hex values should appear in the `colors:` section — always use anchors.

#### Using Colors

Reference colors anywhere in the file:

```yaml
colors:
  editor.background: *BG
  editorCursor.foreground: *CYAN
  editor.selectionBackground: *UI_SELECTION
  editor.findMatchHighlightBackground: *ORANGE_25

tokenColors:
  - name: Functions
    scope: [entity.name.function]
    settings:
      foreground: *GREEN
```

#### Theme Sections

| Section | Purpose |
|---------|---------|
| `semanticTokenColors` | IDE-aware token highlighting |
| `colors` | UI element colors (editor, sidebar, tabs, etc.) |
| `tokenColors` | Syntax highlighting rules (TextMate scopes) |

### 3. Build Process & CLI Tooling

Nine build scripts convert the YAML source into platform-specific themes, while additional tooling handles CLI installation and npm publishing:

```bash
npm run build            # All themes (VS Code + Warp + Gemini + Zsh + Zsh syntax + OpenCode + T3 Code + Claude Code + Zed)
npm run build:warp       # Warp terminal        → themes/breu-warp.yaml
npm run build:gemini     # Gemini CLI           → themes/breu-gemini.json
npm run build:zsh        # Zsh prompt theme     → themes/breu.zsh-theme
npm run build:zsh-syntax # Zsh syntax config    → themes/breu-zsh-syntax.zsh
npm run build:opencode   # OpenCode theme       → themes/breu-opencode.json
npm run build:t3code     # T3 Code theme        → themes/breu-t3code.json
npm run build:claude     # Claude Code theme    → themes/breu-claude.json
npm run build:zed        # Zed editor theme     → themes/breu-zed.json
npm run install:theme    # Run interactive installer CLI locally (node ./bin/breu.js)
npm test                 # Run CLI installer unit & subprocess tests (test/test_cli.js)
npm run pack:check       # Dry-run npm tarball contents (npm pack --dry-run)
npm run publish:npm      # Build, scope to @pedroab0/breu, and publish to npm
```

#### VS Code Build (`scripts/build.js`)

1. Reads `src/breu.yml`
2. Resolves YAML anchors/aliases to actual values
3. Removes null color values
4. Outputs `themes/breu-color-theme.json`

#### Warp Build (`scripts/build-warp.js`)

1. Reads `src/breu.yml`
2. Extracts `breu.base` and `breu.ansi` arrays via positional destructuring
3. Maps colors to Warp theme format (`accent`, `cursor`, `terminal_colors`)
4. Outputs `themes/breu-warp.yaml`

#### Gemini CLI Build (`scripts/build-gemini.js`)

1. Reads `src/breu.yml`
2. Extracts `breu.base` and `breu.ui` arrays via positional destructuring
3. Maps colors to Gemini CLI theme format (`AccentBlue`, `GradientColors`, etc.)
4. Outputs `themes/breu-gemini.json`

#### Zsh Prompt Build (`scripts/build-zsh.js`)

1. Reads `src/breu.yml`
2. Extracts `breu.base` array via positional destructuring
3. Generates 24-bit TrueColor prompt with git `vcs_info` indicators
4. Outputs `themes/breu.zsh-theme`

#### Zsh Syntax Highlighting Build (`scripts/build-zsh-syntax.js`)

1. Reads `src/breu.yml`
2. Extracts `breu.base` array via positional destructuring
3. Maps palette colors to `ZSH_HIGHLIGHT_STYLES` keys
4. Outputs `themes/breu-zsh-syntax.zsh`

#### OpenCode Build (`scripts/build-opencode.js`)

1. Reads `src/breu.yml`
2. Extracts `breu.base`, `breu.ansi`, and `breu.ui` arrays via positional destructuring
3. Maps colors to OpenCode schema (`$schema`, `defs`, `theme`)
4. Outputs `themes/breu-opencode.json`

#### T3 Code Build (`scripts/build-t3code.js`)

1. Reads `src/breu.yml`
2. Extracts `breu.base`, `breu.ansi`, `breu.ui`, and `breu.alpha` arrays via positional destructuring
3. Maps colors to T3 Code schema (`colors`, `syntax.dark`, and translucent glass `css`)
4. Outputs `themes/breu-t3code.json`

#### Claude Code Build (`scripts/build-claude.js`)

1. Reads `src/breu.yml`
2. Extracts `breu.base`, `breu.ansi`, and `breu.ui` arrays via positional destructuring
3. Computes dark surfaces via `mixHex()` and TrueColor diff tints via `darkTint()`, mapping 63 Breu tokens onto `base: "dark"`
4. Outputs `themes/breu-claude.json`

#### Zed Build (`scripts/build-zed.js`)

1. Reads `src/breu.yml`
2. Extracts `breu.base`, `breu.ansi`, `breu.ui`, and `breu.alpha` arrays via positional destructuring
3. Maps colors onto Zed's `v0.2.0` Theme Family schema (`style`, `accents`, `players`, `syntax`, terminal ANSI + dim variants, Git, diagnostics, Vim/Helix modes)
4. Outputs `themes/breu-zed.json` and `zed/themes/breu.json` (for the `zed/` extension package)

#### Universal CLI Installer (`bin/breu.js`)

Breu ships an interactive terminal installer invoked via `npx @pedroab0/breu`:
- **Zero runtime dependencies**: Pure Node.js using built-in `fs`, `path`, `os`, `child_process`, and `readline`.
- **Cross-platform & env-aware detection**: Detects `code`/`codium`/`code-insiders` CLIs (installing to every detected editor binary), Warp (`~/.warp` or `$XDG_DATA_HOME/warp-terminal` on Linux), Zsh (`$ZSH`, `$ZSH_CUSTOM`, `$ZDOTDIR`), Gemini CLI (`$GEMINI_CLI_HOME` / `~/.gemini`), OpenCode (`$OPENCODE_CONFIG_DIR` / `$XDG_CONFIG_HOME/opencode` / `~/.config/opencode`), T3 Code (`$T3_HOME` / `~/.t3` or `t3` CLI), Claude Code (`$CLAUDE_CONFIG_DIR` / `~/.claude` or `claude` CLI), and Zed (`$XDG_CONFIG_HOME/zed` / `~/.config/zed`, `%APPDATA%\Zed` on Windows, or `zed` CLI).
- **Interactive multi-select**: Clack-style tree UI with keyboard navigation (`↑`/`↓` or `j`/`k`, `Space` or `1–8`, `a`, `Enter`, `ESC`/`q`), plus a numbered non-TTY fallback for piped stdin.
- **Automation flags**: `--all`/`-y`, `--tool`/`--tools` (supports aliases), `--global`/`--local`, `--symlink`, `--dry-run`, `--list`/`-l`, `--version`/`-v`, `--help`/`-h`.
- **Automated tests**: Covered by `npm test` (`test/test_cli.js`).

#### Automated npm Publisher (`scripts/publish-npm.js`)

Bridges the naming divergence between VS Code and npm:
1. Runs `npm run build` to ensure all themes are updated.
2. Temporarily edits `package.json` to set `"name": "@pedroab0/breu"` and public access.
3. Spawns `npm publish --access public` with inherited stdio to support interactive 2FA/OTP prompts.
4. Restores `package.json` to `"name": "breu"` in a `finally` block and signal listeners (`SIGINT`/`SIGTERM`) to maintain `vsce` compatibility.

> **Important:** The transformation build scripts use positional destructuring of the YAML arrays. If you reorder or add anchors in `src/breu.yml`, you must update the destructuring in the corresponding build scripts in `scripts/` to match.

---

### 4. Code Style & Build Script Conventions

There is no linter, formatter, or TypeScript build step; follow these conventions across `scripts/*.js`, `bin/breu.js`, and `test/test_cli.js`:

- **Module system**: CommonJS (`require`/`module.exports`).
- **Formatting**: 2-space indentation, single quotes, semicolons.
- **Comments**: Short imperative `//` comments labeling logical steps.
- **Naming**:
  - `SCREAMING_SNAKE_CASE` for file-level path constants (`SRC_FILE`, `THEME_DIR`, `OUTPUT_FILE`) and destructured palette variables (`BG`, `CYAN`, `ANSI_BLACK`).
  - `camelCase` for functions (`build()`).
  - `kebab-case` for script filenames (`build-warp.js`) and generated outputs (`breu-color-theme.json`).
- **Error handling in `scripts/build*.js`**: Let errors propagate out of `build()` into a single trailing `.catch()` that logs with `console.error` and exits with code `1`.

#### Standard Build Script Skeleton

```js
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const SRC_FILE = path.join(__dirname, '../src/breu.yml');
const THEME_DIR = path.join(__dirname, '../themes');
const OUTPUT_FILE = path.join(THEME_DIR, 'breu-<target>.<ext>');

async function build() {
  console.log('Building Breu <Target> theme...');

  const yamlContent = await fs.promises.readFile(SRC_FILE, 'utf-8');
  const theme = yaml.load(yamlContent);

  if (!fs.existsSync(THEME_DIR)) {
    fs.mkdirSync(THEME_DIR, { recursive: true });
  }

  // Extract palette using positional destructuring matching src/breu.yml order
  const [BG, FG, SELECTION, COMMENT, CYAN, GREEN, ORANGE, PINK, PURPLE, RED, YELLOW, BLUE] =
    theme.breu.base;

  // Transform palette into target format and write output
  await fs.promises.writeFile(OUTPUT_FILE, serializedOutput);
  console.log(`✓ Built: ${OUTPUT_FILE}`);
}

build().catch(err => {
  console.error('<Target> build failed:', err);
  process.exit(1);
});
```

#### YAML Source Conventions (`src/breu.yml`)

- Define every color as an anchor at the top of `src/breu.yml` under `breu.base`, `breu.ansi`, `breu.ui`, or `breu.alpha`, aligned in columns with inline usage comments.
- Use `# ===` rulers for major section dividers and `# ---` rulers for sub-sections.
- Name alpha variants `COLORNAME_OPACITY` (hex alpha suffixes: `20%` → `33`, `25%` → `40`, `50%` → `80`).

### 5. Local Testing

#### Automated CLI Tests

```bash
npm run build
npm test
npm run pack:check
```

Runs all unit and subprocess tests in `test/test_cli.js` and verifies the npm tarball contents.

#### Method 1: Extension Development Host (Recommended for VS Code Theme)

1. Open the project in VS Code
2. Press `F5` or go to **Run → Start Debugging**
3. A new VS Code window opens with your theme loaded
4. Select your theme: `Cmd+K Cmd+T` → Choose "Breu"

The debug configuration is in `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Extension",
      "type": "extensionHost",
      "request": "launch",
      "args": ["--extensionDevelopmentPath=${workspaceFolder}"]
    }
  ]
}
```

#### Method 2: Manual Installation

```bash
# Build the theme
npm run build

# Copy to extensions folder
cp -r . ~/.vscode/extensions/breu

# Restart VS Code
```

### 6. Debugging Tips

#### Inspect Token Scopes

Use VS Code's built-in scope inspector to see what scopes apply to any token:

1. Open Command Palette: `Cmd+Shift+P`
2. Run: `Developer: Inspect Editor Tokens and Scopes`
3. Click on any token to see its scopes

#### Hot Reload

When using the Extension Development Host:
- Edit `src/breu.yml`
- Rebuild the relevant target (e.g. `npm run build` for all/VS Code, or `npm run build:warp`, `npm run build:gemini`, `npm run build:zsh`, `npm run build:zsh-syntax`, `npm run build:opencode`, `npm run build:t3code`, `npm run build:claude`, `npm run build:zed`)
- In the dev window: `Cmd+Shift+P` → `Developer: Reload Window`

#### Check Contrast Ratios

For accessibility (WCAG 2.1 Level AA requires 4.5:1):
- Use browser dev tools or online contrast checkers
- Compare foreground colors against `#000000` background

---

## Adding New Colors

### UI Colors

Add to the `colors` section in `src/breu.yml`:

```yaml
colors:
  # Add new UI color
  myWidget.background: *BG
  myWidget.foreground: *FG
```

Reference: [VS Code Theme Color Reference](https://code.visualstudio.com/api/references/theme-color)

### Syntax Highlighting

Add to the `tokenColors` section:

```yaml
tokenColors:
  - name: My Custom Scope
    scope:
      - my.custom.scope
      - another.scope
    settings:
      foreground: *CYAN
      fontStyle: italic
```

Reference: [TextMate Scopes](https://macromates.com/manual/en/language_grammars)

### Semantic Tokens

Add to the `semanticTokenColors` section:

```yaml
semanticTokenColors:
  class: *BLUE
  function: *GREEN
  parameter:
    foreground: *ORANGE
    fontStyle: italic
```

---

## Testing Checklist

Before publishing, test these areas:

| Area | What to Check |
|------|---------------|
| **Editor** | Background, selection, line highlight, cursor |
| **Syntax** | Keywords, strings, functions, comments, types |
| **Terminal** | All 16 ANSI colors |
| **Git** | Modified, added, deleted file decorations |
| **UI** | Sidebar, tabs, status bar, activity bar |
| **Widgets** | Hover, autocomplete, command palette |
| **Debug** | Toolbar, breakpoints, console |

### Language Coverage

Use the 9 sample files in `examples/` (`.cs`, `.go`, `.html`, `.java`, `.js`, `.py`, `.rs`, `.scss`, `.ts`) to visually verify syntax coverage across languages.

---

## Troubleshooting

### Theme Not Updating

1. Ensure you ran the build for your target (`npm run build`, or individual `build:warp`, `build:gemini`, `build:zsh`, `build:zsh-syntax`, `build:opencode`, `build:t3code`, `build:claude`, `build:zed`)
2. Reload the Extension Development Host window
3. Check for YAML syntax errors

### YAML Parse Errors

Common issues:
- Missing quotes around hex colors: `'#000000'`
- Incorrect indentation (use 2 spaces)
- Invalid anchor reference

### Colors Not Applying

1. Use the scope inspector to find the correct scope
2. Check for more specific rules overriding yours
3. Verify the color value is a valid hex code

---

## Resources

| Resource | URL |
|----------|-----|
| Theme Color Reference | https://code.visualstudio.com/api/references/theme-color |
| Syntax Highlighting Guide | https://code.visualstudio.com/api/language-extensions/syntax-highlight-guide |
| TextMate Scopes | https://macromates.com/manual/en/language_grammars |
| Dracula Specification | https://spec.draculatheme.com |
| Warp Custom Themes | https://docs.warp.dev/appearance/custom-themes |
| Gemini CLI Themes | https://geminicli.com/docs/cli/themes/#custom-color-themes |
| Claude Code Custom Themes | https://code.claude.com/docs/en/terminal-config#create-a-custom-theme |
| Zed Themes | https://zed.dev/docs/themes |
