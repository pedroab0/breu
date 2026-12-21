<p align="center">
  <img src="assets/breu.png" alt="Breu Logo" width="128" />
</p>

# Breu

A dark theme with a true `#000000` black background — available for Visual Studio Code, Warp Terminal, Zsh, Gemini CLI, OpenCode, T3 Code, Claude Code, and Zed.

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=pedroab0.breu"><img src="https://img.shields.io/open-vsx/dt/pedroab0/breu?style=for-the-badge&label=Open%20VSX%20Downloads&color=%238BE9FD" alt="Open VSX Downloads" /></a>
  <a href="https://www.npmjs.com/package/@pedroab0/breu"><img src="https://img.shields.io/npm/v/@pedroab0/breu?style=for-the-badge&color=%2350FA7B&label=npm" alt="npm package" /></a>
  <a href="https://www.npmjs.com/package/@pedroab0/breu"><img src="https://img.shields.io/npm/dt/@pedroab0/breu?style=for-the-badge&color=%23BD93F9&label=npm%20Downloads" alt="npm Downloads" /></a>
</p>

## Installation

### Quick Install (NPX & Global CLI)

The fastest way to install Breu is using the interactive zero-dependency CLI via NPX:

```bash
# Run instantly with zero install
npx @pedroab0/breu@latest

# Or install globally
npm install -g @pedroab0/breu
breu
```

The interactive menu detects your installed tools and lets you pick exactly which ones to configure:

```text
◆  Breu Theme Installer (v1.4.0 · by @pedroab0)
│  Pure black (#000000) dark theme for VS Code, Warp, Zsh, Gemini CLI, OpenCode, T3 Code, Claude Code & Zed
│  https://github.com/pedroab0/breu
│
◇  Which tools would you like to install Breu for?
│  ❯ [✔] 1. VS Code / VSCodium [Detected: code CLI]
│    [✔] 2. Warp Terminal [Detected: ~/.warp]
│    [✔] 3. Zsh (Prompt & Syntax Highlighting) [Detected: Oh My Zsh]
│    [✔] 4. Gemini CLI [Detected: ~/.gemini]
│    [✔] 5. OpenCode [Detected: ~/.config/opencode]
│    [✔] 6. T3 Code [Detected: ~/.t3]
│    [✔] 7. Claude Code [Detected: ~/.claude]
│    [✔] 8. Zed [Detected: ~/.config/zed]
│
│  Use ↑/↓ (or j/k) to move, [Space] or 1-8 to toggle, [a] all, [Enter] confirm (8), [ESC] exit
```

#### What It Configures

| Tool | Detection | Automated Action |
|---|---|---|
| **VS Code / VSCodium** | `code`, `codium`, or `code-insiders` CLI | Installs `pedroab0.breu` via each detected CLI |
| **Warp Terminal** | `~/.warp` (or `$XDG_DATA_HOME/warp-terminal` on Linux) | Copies theme to `.../themes/breu.yaml` |
| **Zsh (Prompt & Syntax)** | `$ZSH` / `~/.oh-my-zsh`, `$ZDOTDIR/.zshrc`, or `zsh` shell | Copies prompt (`breu.zsh-theme`) and syntax highlighting (`~/.breu-zsh-syntax.zsh`) |
| **Gemini CLI** | `$GEMINI_CLI_HOME` / `~/.gemini` or `gemini` CLI | Copies theme config to `~/.gemini/breu-gemini.json` |
| **OpenCode** | `$OPENCODE_CONFIG_DIR`, `$XDG_CONFIG_HOME/opencode`, `.opencode`, or CLI | Copies theme config to `.../themes/breu.json` (`--global` or `--local`) |
| **T3 Code** | `$T3_HOME` / `~/.t3` or `t3` CLI | Copies theme config to `~/.t3/userdata/themes/breu.json` |
| **Claude Code** | `$CLAUDE_CONFIG_DIR` / `~/.claude` or `claude` CLI | Copies theme config to `~/.claude/themes/breu.json` |
| **Zed** | `$XDG_CONFIG_HOME/zed` / `~/.config/zed` (`%APPDATA%\Zed` on Windows) or `zed` CLI | Copies theme config to `~/.config/zed/themes/breu.json` |

#### Non-Interactive & Automation Flags

```bash
npx @pedroab0/breu@latest --all                    # Install to all detected tools without prompts
npx @pedroab0/breu@latest --tools warp,zsh,t3code  # Install only to specific tools (or "all")
npx @pedroab0/breu@latest --tool opencode --local  # Install OpenCode theme into current workspace (.opencode)
npx @pedroab0/breu@latest --symlink                # Create symlinks instead of copying theme files
npx @pedroab0/breu@latest --dry-run                # Simulate installation without modifying files
npx @pedroab0/breu@latest --list                   # List available tools, detection status, and paths
npx @pedroab0/breu@latest --help                   # Show usage and available flags
```

---

### Manual Setup & Alternative Methods

If you prefer installing themes manually or are configuring an environment without Node.js:

#### VS Code Marketplace

1. Open **Extensions** sidebar (`Cmd+Shift+X`)
2. Search for `Breu`
3. Click **Install**
4. Go to **Preferences > Color Theme** and select **Breu**

#### Open VSX (VSCodium)

1. Open **Extensions** sidebar
2. Search for `Breu`
3. Click **Install**
4. Select **Breu** from Color Theme

#### Build / Clone from Git (VS Code & VSCodium)

**VS Code:**

```bash
git clone https://github.com/pedroab0/breu.git ~/.vscode/extensions/pedroab0.breu
```

**VSCodium:**

```bash
git clone https://github.com/pedroab0/breu.git ~/.vscode-oss/extensions/pedroab0.breu
```

Restart your editor and select the theme.

#### Warp Terminal

```bash
mkdir -p ~/.warp/themes
cp themes/breu-warp.yaml ~/.warp/themes/breu.yaml
```

Open Warp and go to **Settings > Appearance > Current Theme**, then select **Breu**.

##### Building from source

```bash
npm run build:warp
# output: themes/breu-warp.yaml
```

#### Zsh Theme & Syntax Highlighting

The Zsh theme features a clean prompt with directory info, git status, and a success/failure indicator.

##### Option 1: Manual installation

1. Copy the theme file to your home directory:
   ```bash
   cp themes/breu.zsh-theme ~/.breu.zsh-theme
   ```
2. Source it in your `~/.zshrc`:
   ```bash
   source ~/.breu.zsh-theme
   ```

##### Option 2: Oh My Zsh

1. Copy the theme to the custom themes directory:
   ```bash
   mkdir -p ~/.oh-my-zsh/custom/themes
   cp themes/breu.zsh-theme ~/.oh-my-zsh/custom/themes/breu.zsh-theme
   ```
2. Set the theme in your `~/.zshrc`:
   ```zsh
   ZSH_THEME="breu"
   ```

##### Syntax Highlighting (Optional)

If you have [zsh-syntax-highlighting](https://github.com/zsh-users/zsh-syntax-highlighting) installed, you can apply the Breu palette to it:

1. Copy the syntax theme to your home directory:
   ```bash
   cp themes/breu-zsh-syntax.zsh ~/.breu-zsh-syntax.zsh
   ```
2. Source it in your `~/.zshrc` *after* the plugin is loaded:
   ```bash
   source ~/.breu-zsh-syntax.zsh
   ```

##### Building from source

```bash
npm run build:zsh
# output: themes/breu.zsh-theme

npm run build:zsh-syntax
# output: themes/breu-zsh-syntax.zsh
```

#### Gemini CLI

There are two ways to install the theme manually. See the [Gemini CLI custom themes docs](https://geminicli.com/docs/cli/themes/#custom-color-themes) for more details.

##### Option 1: [Load from a file](https://geminicli.com/docs/cli/themes/#loading-themes-from-a-file)

Copy the theme file to your home directory:

```bash
cp themes/breu-gemini.json ~/.gemini/
```

Then set the absolute path in `~/.gemini/settings.json`:

```json
{
  "ui": {
    "theme": "/Users/<your-username>/.gemini/breu-gemini.json"
  }
}
```

##### Option 2: [Define inline in settings](https://geminicli.com/docs/cli/themes/#how-to-define-a-custom-theme)

Add the theme directly to your `~/.gemini/settings.json`:

```json
{
  "ui": {
    "theme": "Breu",
    "customThemes": {
      "Breu": {
        "name": "Breu",
        "type": "dark",
        "Background": "#000000",
        "Foreground": "#F8F8F2",
        "LightBlue": "#5CB8FF",
        "AccentBlue": "#179FFF",
        "AccentPurple": "#BD93F9",
        "AccentCyan": "#8BE9FD",
        "AccentGreen": "#50FA7B",
        "AccentYellow": "#F1FA8C",
        "AccentRed": "#FF5555",
        "Comment": "#6272A4",
        "Gray": "#9DA5B4",
        "DiffAdded": "#50FA7B",
        "DiffRemoved": "#FF5555",
        "GradientColors": ["#BD93F9", "#179FFF", "#8BE9FD"]
      }
    }
  }
}
```

You can also switch themes inside Gemini CLI using the `/theme` command.

##### Building from source

```bash
npm run build:gemini
# output: themes/breu-gemini.json
```

#### OpenCode

[OpenCode](https://opencode.ai) is an AI-powered terminal coding assistant. Breu ships a ready-made theme file that matches the color palette exactly.

##### Requirements

Your terminal must support **truecolor** (24-bit color).

```bash
echo $COLORTERM   # should print: truecolor
```

If it does not, add `export COLORTERM=truecolor` to your shell profile.

##### Installation

**Option A — User-wide (applies to every project)**

```bash
mkdir -p ~/.config/opencode/themes
cp themes/breu-opencode.json ~/.config/opencode/themes/breu.json
```

**Option B — Project-specific**

```bash
mkdir -p .opencode/themes
cp themes/breu-opencode.json .opencode/themes/breu.json
```

##### Activation

Either run the `/theme` command inside OpenCode and select **breu**, or set it in your configuration file (`~/.config/opencode/opencode.json` or `.opencode/opencode.json`):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "theme": "breu"
}
```

##### Building from source

```bash
npm run build:opencode
# output: themes/breu-opencode.json
```

#### T3 Code

[T3 Code](https://github.com/pingdotgg/t3code) supports custom JSON themes with translucent glass surfaces over a transparent background.

##### Installation

Copy the theme file to T3 Code's themes directory:

```bash
mkdir -p ~/.t3/userdata/themes
cp themes/breu-t3code.json ~/.t3/userdata/themes/breu.json
```

Or import `themes/breu-t3code.json` directly via **Settings → Appearance → Themes → Import theme**.

##### Activation

Select **Breu** in **Settings → Appearance**, or run:

```bash
t3 theme set breu
```

##### Building from source

```bash
npm run build:t3code
# output: themes/breu-t3code.json
```

#### Claude Code

[Claude Code](https://code.claude.com) supports custom terminal themes with live hot-reloading from `~/.claude/themes/`.

##### Installation

Copy the theme file to Claude Code's themes directory:

```bash
mkdir -p ~/.claude/themes
cp themes/breu-claude.json ~/.claude/themes/breu.json
```

##### Activation

Run `/theme` inside Claude Code and select **Breu**, or set it in `~/.claude/settings.json`:

```json
{
  "theme": "custom:breu"
}
```

> **Tip:** Pair with a `#000000` terminal theme (such as Breu for Warp) for the pure-black dark canvas; Claude Code's custom theme format styles UI, diffs, and fullscreen surfaces while code block syntax uses the built-in `Monokai Extended` highlighter. If `~/.claude/themes/` did not exist when Claude Code started, restart Claude Code once for the new theme to appear.

##### Building from source

```bash
npm run build:claude
# output: themes/breu-claude.json
```

#### Zed

[Zed](https://zed.dev) loads custom local theme families from `~/.config/zed/themes/` (macOS/Linux) or `%APPDATA%\Zed\themes\` (Windows).

##### Installation

Copy the theme file to Zed's local themes directory:

```bash
mkdir -p ~/.config/zed/themes
cp themes/breu-zed.json ~/.config/zed/themes/breu.json
```

##### Activation

Open Zed's Theme Selector (`Cmd+K Cmd+T` on macOS / `Ctrl+K Ctrl+T` on Linux & Windows) and select **Breu**, **Breu Blurred** (frosted glass), or **Breu Transparent**, or set it in `~/.config/zed/settings.json`:

```json
{
  "theme": {
    "mode": "dark",
    "dark": "Breu",
    "light": "One Light"
  }
}
```

##### Building from source

```bash
npm run build:zed
# output: themes/breu-zed.json
```

## Screenshots

### TypeScript

![TypeScript](assets/typescript.jpg)

### C#

![C#](assets/c-sharp.jpg)

## More Language Samples

Explore additional language examples at [VS Code Themes](https://vscodethemes.com/e/pedroab0.breu/breu).

## Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| ![Background](https://img.shields.io/badge/-000000-000000) | `#000000` | Editor background |
| ![Foreground](https://img.shields.io/badge/-F8F8F2-F8F8F2) | `#F8F8F2` | Default text |
| ![Cyan](https://img.shields.io/badge/-8BE9FD-8BE9FD) | `#8BE9FD` | Keywords, storage, JSON keys |
| ![Green](https://img.shields.io/badge/-50FA7B-50FA7B) | `#50FA7B` | Functions, attributes |
| ![Orange](https://img.shields.io/badge/-FFB86C-FFB86C) | `#FFB86C` | Parameters, warnings |
| ![Pink](https://img.shields.io/badge/-FF79C6-FF79C6) | `#FF79C6` | Tags, types, separators |
| ![Purple](https://img.shields.io/badge/-BD93F9-BD93F9) | `#BD93F9` | Constants, `this`/`self` |
| ![Red](https://img.shields.io/badge/-FF5555-FF5555) | `#FF5555` | Errors, deletions |
| ![Yellow](https://img.shields.io/badge/-F1FA8C-F1FA8C) | `#F1FA8C` | Strings, quotes |
| ![Blue](https://img.shields.io/badge/-179FFF-179FFF) | `#179FFF` | Classes, components, info |
| ![Comment](https://img.shields.io/badge/-6272A4-6272A4) | `#6272A4` | Comments, muted text |

## Features

- True black (`#000000`) dark background
- Multi-platform themes (VS Code, Warp, Gemini CLI, Zsh, OpenCode, T3 Code, Claude Code, Zed)
- Full terminal ANSI color support
- Semantic highlighting enabled
- Comprehensive syntax highlighting for 15+ languages
- Debug panel theming
- Git decoration colors

## Documentation

See [THEME.md](THEME.md) for complete color documentation.

## License

[MIT](LICENSE) © Pedro Barbosa
