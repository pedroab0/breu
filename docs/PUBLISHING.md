# Breu Theme - Publishing Guide

This guide covers publishing the Breu theme to the VS Code Marketplace and Open VSX Registry, including updates and version management.

---

## Published Locations

| Platform | URL |
|----------|-----|
| VS Code Marketplace | <https://marketplace.visualstudio.com/items?itemName=pedroab0.breu> |
| Open VSX Registry | <https://open-vsx.org/extension/pedroab0/breu> |
| npm Registry (CLI) | <https://www.npmjs.com/package/@pedroab0/breu> |
| Zed Extension Registry | `breu-theme` via [`zed-industries/extensions`](https://github.com/zed-industries/extensions) (see [PUBLISHING_ZED.md](PUBLISHING_ZED.md)) |
| GitHub Repository | <https://github.com/pedroab0/breu> |

---

## Prerequisites

### 1. Install Tools

```bash
npm install -g @vscode/vsce ovsx
```

- **vsce** — VS Code Extension Manager (for VS Code Marketplace)
- **ovsx** — Open VSX CLI (for Open VSX Registry)
- **npm** — Node Package Manager (built into Node.js, used for CLI publication)

### 2. Publisher Accounts

#### VS Code Marketplace

1. Go to <https://marketplace.visualstudio.com/manage>
2. Sign in with Microsoft account
3. Create a publisher (e.g., `pedroab0`)

#### Open VSX

1. Go to <https://open-vsx.org>
2. Sign in with GitHub account
3. Create access tokens in your account settings

#### npm Registry

1. Sign up or log in at <https://www.npmjs.com>
2. Run `npm login` in your terminal to authenticate your machine
3. Verify your login with `npm whoami` (should output `pedroab0`)

### 3. Access Tokens

#### Azure DevOps PAT (for VS Code Marketplace)

1. Go to <https://dev.azure.com>
2. Click on **User Settings** → **Personal Access Tokens**
3. Create a new token with:
   - **Organization**: All accessible organizations
   - **Scopes**: Marketplace → Manage
4. Copy and save the token securely

#### Open VSX Token

1. Go to <https://open-vsx.org/user-settings/tokens>
2. Create a new access token
3. Copy and save the token securely

---

## First-Time Publishing

### Step 1: Build Themes

Build all themes at once:

```bash
npm run build          # Builds all targets (VS Code, Warp, Gemini, Zsh, OpenCode, T3 Code, Claude Code, Zed)
```

Or build individual targets as needed:

```bash
npm run build:warp       # Warp terminal theme
npm run build:gemini     # Gemini CLI theme
npm run build:zsh        # Zsh prompt theme
npm run build:zsh-syntax # Zsh syntax config
npm run build:opencode   # OpenCode theme
npm run build:t3code     # T3 Code theme
npm run build:claude     # Claude Code theme
npm run build:zed        # Zed editor theme
```

This generates theme files in the `themes/` directory from `src/breu.yml`.

### Step 2: Update Version

Edit `package.json`:

```json
{
  "version": "1.0.0"
}
```

Follow [Semantic Versioning](https://semver.org):
- **MAJOR** (1.0.0 → 2.0.0): Breaking changes
- **MINOR** (1.0.0 → 1.1.0): New features
- **PATCH** (1.0.0 → 1.0.1): Bug fixes

### Step 3: Update Changelog

Add entry to `CHANGELOG.md`:

```markdown
## [1.0.0] - 2024-01-15

### Added
- Initial release
- Pure black background theme
- Full syntax highlighting support
```

### Step 4: Login to Publishers

#### VS Code Marketplace

```bash
vsce login pedroab0
```

Enter your Azure DevOps PAT when prompted.

#### Open VSX

```bash
export OVSX_PAT=your-token-here
```

Or pass it directly with commands using `--pat`.

### Step 5: Package the Extension

```bash
npm run package
# or
vsce package
```

This creates `breu-X.X.X.vsix` in the project root.

### Step 6: Publish

#### To VS Code Marketplace

```bash
vsce publish
```

Or publish a specific version:

```bash
vsce publish 1.0.0
```

#### To Open VSX

```bash
ovsx publish breu-1.0.0.vsix --pat $OVSX_PAT
```

Or if logged in:

```bash
ovsx publish breu-1.0.0.vsix
```

#### To npm Registry (Universal CLI Installer)

```bash
npm run publish:npm
```

This runs `scripts/publish-npm.js`, which:
1. Runs `npm run build` to compile all 9 theme outputs.
2. Temporarily sets `"name": "@pedroab0/breu"` and public access in `package.json`.
3. Publishes via `npm publish --access public` (prompting for 2FA/OTP if enabled).
4. Restores `package.json` to `"name": "breu"` automatically, ensuring VS Code extension packaging continues to work cleanly.

#### To Zed Extension Registry

Breu maintains a self-contained Zed extension in `zed/` (`id = "breu-theme"`), with `zed/themes/breu.json` generated automatically by `npm run build:zed`. Follow [docs/PUBLISHING_ZED.md](PUBLISHING_ZED.md) to submit and update `breu-theme` in [`zed-industries/extensions`](https://github.com/zed-industries/extensions).

---

## Updating and Republishing

### Quick Update Workflow

```bash
# 1. Make your changes to src/breu.yml (or bin/breu.js)
# 2. Build the themes and run tests
npm run build
npm test
npm run pack:check

# 3. Test locally (F5 in VS Code)

# 4. Bump version in package.json and zed/extension.toml
# 5. Update CHANGELOG.md

# 6. Package
vsce package

# 7. Publish to VS Code Marketplace & Open VSX
vsce publish
ovsx publish breu-X.X.X.vsix --pat $OVSX_PAT

# 8. Publish to npm Registry
npm run publish:npm

# 9. Commit, tag, and push
git add .
git commit -m "Release vX.X.X"
git tag vX.X.X
git push && git push --tags
```

### Version Bump Shortcuts

```bash
# Patch version (1.0.0 → 1.0.1)
vsce publish patch

# Minor version (1.0.0 → 1.1.0)
vsce publish minor

# Major version (1.0.0 → 2.0.0)
vsce publish major
```

These commands automatically:
1. Bump the version in `package.json`
2. Package the extension
3. Publish to VS Code Marketplace

**Note:** You still need to publish to Open VSX separately.

---

## Package Contents

### VS Code Extension Package (`.vsix`)

The `.vscodeignore` file controls what is included in the `.vsix` bundle:

```text
.github/**
.vscode/**
.gitignore
.gitattributes
*.vsix
package-lock.json
docs/**
src/**
scripts/**
test/**
node_modules/**
examples/**
bin/**
.npmignore
AGENTS.md
stale/**
zed/**
assets/breu.svg
themes/**
!themes/breu-color-theme.json
```

- **Included:** `themes/` (color theme JSON), `assets/` (marketplace icons and screenshots), `package.json`, `README.md`, `CHANGELOG.md`, `THEME.md`, `LICENSE`.
- **Verify:** Run `vsce ls` to list all files packaged into the `.vsix`.

### npm Registry Package (`@pedroab0/breu`)

The `.npmignore` file controls what is published to npm:

```text
src/
scripts/
test/
examples/
docs/
THEME.md
AGENTS.md
.github/
.vscode/
.vscodeignore
.gitattributes
assets/
stale/
*.vsix
```

- **Included:** `bin/breu.js` (CLI installer), all 9 generated themes in `themes/`, `README.md`, `CHANGELOG.md`, `LICENSE`, `package.json`.
- **Result:** Produces a lean **~26 kB** tarball focused exclusively on fast execution for `npx @pedroab0/breu`.
- **Verify:** Run `npm run pack:check` (`npm pack --dry-run`) to preview the tarball contents without publishing.

---

## Prepublish Hooks

`package.json` contains two automated prepublish scripts:

```json
{
  "scripts": {
    "vscode:prepublish": "npm run build",
    "prepublishOnly": "npm run build"
  }
}
```

1. **`vscode:prepublish`**: Executed automatically by `vsce package` and `vsce publish` to ensure theme JSON files are fresh.
2. **`prepublishOnly`**: Executed automatically by `npm publish` before the package tarball is assembled.

> **Note:** Both hooks invoke `npm run build`, compiling all 9 targets sequentially from `src/breu.yml`.

---

## Troubleshooting

### "Invalid Publisher"

```bash
vsce login <your-publisher-name>
```

Ensure the publisher name in `package.json` matches your registered publisher.

### "Missing Token"

Re-authenticate:

```bash
# VS Code Marketplace
vsce logout
vsce login pedroab0

# Open VSX
export OVSX_PAT=your-new-token
```

### "Version Already Exists"

You cannot republish the same version. Bump the version number:

```bash
vsce publish patch
```

### Package Too Large

Check what's being included:

```bash
vsce ls
```

Add unnecessary files to `.vscodeignore`.

### Build Fails During Publish

The prepublish hook runs `npm run build`. Ensure:
1. `js-yaml` is installed: `npm install`
2. `src/breu.yml` has valid YAML syntax

---

## Publishing Checklist

Before each release:

- [ ] All changes are in `src/breu.yml` (not the generated files in `themes/` directly)
- [ ] All builds pass: `npm run build` (or individual `build:*` targets)
- [ ] CLI tests and tarball check pass: `npm test && npm run pack:check`
- [ ] Theme works locally (tested via F5)
- [ ] Version bumped in `package.json` and `zed/extension.toml`
- [ ] `CHANGELOG.md` updated
- [ ] README is up to date
- [ ] Git working directory is clean
- [ ] Published to VS Code Marketplace (`vsce publish`)
- [ ] Published to Open VSX (`ovsx publish`)
- [ ] Published to npm Registry (`npm run publish:npm`)
- [ ] Git tagged and pushed
- [ ] Zed extension PR opened in `zed-industries/extensions` (see [PUBLISHING_ZED.md](PUBLISHING_ZED.md))

---

## Automation Ideas

### GitHub Actions (Optional)

Create `.github/workflows/publish.yml`:

```yaml
name: Publish Extension

on:
  release:
    types: [published]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          registry-url: 'https://registry.npmjs.org'
      
      - run: npm install
      
      - name: Publish to VS Code Marketplace
        run: npx vsce publish
        env:
          VSCE_PAT: ${{ secrets.VSCE_PAT }}
      
      - name: Publish to Open VSX
        run: npx ovsx publish *.vsix
        env:
          OVSX_PAT: ${{ secrets.OVSX_PAT }}

      - name: Publish to npm Registry
        run: npm run publish:npm
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

Add secrets in GitHub repository settings:
- `VSCE_PAT` — Azure DevOps PAT
- `OVSX_PAT` — Open VSX token
- `NPM_TOKEN` — npm automation token

---

## Useful Commands Reference

| Command | Description |
|---------|-------------|
| `npm run build` | Build all theme targets from YAML source |
| `npm run build:warp` | Build Warp terminal theme |
| `npm run build:gemini` | Build Gemini CLI theme |
| `npm run build:zsh` | Build Zsh prompt theme |
| `npm run build:zsh-syntax` | Build Zsh syntax config |
| `npm run build:opencode` | Build OpenCode theme |
| `npm run build:t3code` | Build T3 Code theme |
| `npm run build:claude` | Build Claude Code theme |
| `npm run build:zed` | Build Zed editor theme |
| `npm run install:theme` | Run interactive CLI theme installer locally |
| `npm test` | Run CLI unit and subprocess tests (`test/test_cli.js`) |
| `npm run pack:check` | Preview npm package tarball contents (`npm pack --dry-run`) |
| `npm run publish:npm` | Publish scoped package to npm registry (`@pedroab0/breu`) |
| `vsce package` | Create .vsix package |
| `vsce ls` | List package contents |
| `vsce login <publisher>` | Login to VS Code Marketplace |
| `vsce publish` | Publish to VS Code Marketplace |
| `vsce publish patch` | Bump patch version and publish |
| `ovsx publish <file> --pat <token>` | Publish to Open VSX |

---

## Resources

| Resource | URL |
|----------|-----|
| Publishing Extensions | <https://code.visualstudio.com/api/working-with-extensions/publishing-extension> |
| vsce Documentation | <https://github.com/microsoft/vscode-vsce> |
| Open VSX Wiki | <https://github.com/eclipse/openvsx/wiki> |
| Semantic Versioning | <https://semver.org> |
