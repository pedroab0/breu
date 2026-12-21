#!/usr/bin/env node

/**
 * Breu Theme Installer CLI
 * https://github.com/pedroab0/breu
 *
 * Install the Breu pure-black (#000000) dark theme for VS Code, Warp, Zsh,
 * Gemini CLI, OpenCode, T3 Code, Claude Code, and Zed.
 * Usage: npx @pedroab0/breu@latest [options]
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const readline = require('readline');

const ROOT_DIR = path.resolve(__dirname, '..');
const THEMES_DIR = path.join(ROOT_DIR, 'themes');
const PKG_VERSION = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8')).version;
  } catch (_) {
    return '1.4.0';
  }
})();

// ANSI colors & styling (Breu palette with NO_COLOR support)
const isColorSupported = !process.env.NO_COLOR && (process.stdout.isTTY || Boolean(process.env.FORCE_COLOR));
const ansi = (code, text) => (isColorSupported ? `\x1b[${code}m${text}\x1b[0m` : text);
const style = {
  bold: (t) => ansi('1', t),
  dim: (t) => ansi('2', t),
  cyan: (t) => ansi('38;2;139;233;253', t),
  green: (t) => ansi('38;2;80;250;123', t),
  pink: (t) => ansi('38;2;255;121;198', t),
  purple: (t) => ansi('38;2;189;147;249', t),
  yellow: (t) => ansi('38;2;241;250;140', t),
  orange: (t) => ansi('38;2;255;184;108', t),
  red: (t) => ansi('38;2;255;85;85', t),
  gray: (t) => ansi('38;2;157;165;180', t),
};

// Visual Tree / Clack-style UI primitives
const ui = {
  header: (title) => console.log(`\n${style.bold(style.cyan('◆'))}  ${style.bold(title)}`),
  bar: () => console.log(style.dim('│')),
  step: (title) => console.log(`${style.cyan('◇')}  ${style.bold(title)}`),
  item: (text) => console.log(`${style.dim('│')}  ${text}`),
  itemActive: (text) => console.log(`${style.dim('│')}  ${style.cyan('●')} ${text}`),
  itemInactive: (text) => console.log(`${style.dim('│')}  ${style.dim('○')} ${text}`),
  confirmed: (text) => console.log(`${style.dim('│')}\n${style.green('✔')}  ${text}\n${style.dim('│')}`),
  done: (text) =>
    console.log(
      `${style.green('✔')}  ${style.bold(text)}\n${style.dim('└')}  ${style.dim('https://github.com/pedroab0/breu')}\n`,
    ),
  cancel: () =>
    console.log(
      `${style.dim('│')}\n${style.yellow('✖')}  ${style.yellow('Installation cancelled.')}\n${style.dim('└')}\n`,
    ),
};

function printBanner() {
  ui.header(`Breu Theme Installer ${style.dim(`(v${PKG_VERSION} · by @pedroab0)`)}`);
  ui.item(style.dim('Pure black (#000000) dark theme for VS Code, Warp, Zsh, Gemini CLI, OpenCode, T3 Code, Claude Code & Zed'));
  ui.item(style.dim('https://github.com/pedroab0/breu'));
  ui.bar();
}

function printUsage() {
  console.log(`
${style.bold('Usage:')}
  npx @pedroab0/breu@latest [options]
  (or: breu [options] when installed globally)

${style.bold('Options:')}
  --tool, --tools <list>   Target tool(s): vscode, warp, zsh, gemini, opencode, t3code, claude, zed, or "all"
  --all, -y, --yes         Install for all detected tools without prompting
  --global                 Install user-wide (default)
  --local                  Install to workspace-local config where supported (OpenCode)
  --symlink                Create symlinks instead of copying theme files
  --dry-run                Simulate installation without modifying files or running commands
  --list, -l               List available tools, detection status, and paths
  --version, -v            Show package version
  --help, -h               Show this help message

${style.bold('Examples:')}
  npx @pedroab0/breu@latest
  npx @pedroab0/breu@latest --all
  npx @pedroab0/breu@latest --tools warp,zsh,t3code
  npx @pedroab0/breu@latest --tool opencode --local
  npx @pedroab0/breu@latest --tools all --dry-run
`);
}

// -----------------------------------------------------------------------------
// Helpers & Environment Resolution
// -----------------------------------------------------------------------------

function expandHome(filePath, home) {
  if (!filePath) return filePath;
  return filePath.replace(/^~(?=$|[\\/])/, home);
}

function formatDisplayPath(targetPath, home) {
  if (!targetPath) return '';
  if (home && targetPath.startsWith(home)) {
    const rel = targetPath.slice(home.length);
    if (!rel || rel.startsWith('/') || rel.startsWith('\\')) {
      return `~${rel}`;
    }
  }
  return targetPath;
}

function defaultCommandExists(cmd) {
  const lookup = process.platform === 'win32' ? 'where' : 'which';
  const result = spawnSync(lookup, [cmd], { stdio: 'ignore' });
  return result.status === 0;
}

const TOOL_ALIASES = {
  code: 'vscode',
  'vs-code': 'vscode',
  vscodium: 'vscode',
  codium: 'vscode',
  'warp-terminal': 'warp',
  'oh-my-zsh': 'zsh',
  omz: 'zsh',
  'gemini-cli': 'gemini',
  'opencode-cli': 'opencode',
  t3: 't3code',
  't3-code': 't3code',
  'claude-code': 'claude',
  claudecode: 'claude',
  'zed-editor': 'zed',
};

function normalizeToolId(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return TOOL_ALIASES[key] || key;
}

function copyOrLinkFile(src, dest, useSymlink = false) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  try {
    const stat = fs.lstatSync(dest);
    if (stat.isSymbolicLink() || stat.isFile()) {
      fs.rmSync(dest, { force: true });
    }
  } catch (_) {}

  if (useSymlink) {
    try {
      fs.symlinkSync(src, dest, 'file');
      return { dest, isSymlink: true };
    } catch (_) {
      fs.copyFileSync(src, dest);
      return { dest, isSymlink: false };
    }
  }

  fs.copyFileSync(src, dest);
  return { dest, isSymlink: false };
}

// -----------------------------------------------------------------------------
// Tool Detection & Installation Definitions
// -----------------------------------------------------------------------------

function getToolConfigs(options = {}) {
  const home = options.home || os.homedir();
  const cwd = options.cwd || process.cwd();
  const env = options.env || process.env;
  const platform = options.platform || process.platform;
  const commandExists = options.commandExists || defaultCommandExists;
  const themesDir = options.themesDir || THEMES_DIR;
  const runCommand = options.runCommand || ((cmd, args) => spawnSync(cmd, args, { stdio: 'inherit' }));

  const xdgConfig = env.XDG_CONFIG_HOME
    ? expandHome(env.XDG_CONFIG_HOME, home)
    : path.join(home, '.config');
  const xdgData = env.XDG_DATA_HOME
    ? expandHome(env.XDG_DATA_HOME, home)
    : path.join(home, '.local', 'share');

  // Warp path (Linux uses XDG data dir unless ~/.warp exists)
  const macWarpDir = path.join(home, '.warp');
  const linuxWarpDir = path.join(xdgData, 'warp-terminal');
  const warpBaseDir = platform === 'linux' && !fs.existsSync(macWarpDir) ? linuxWarpDir : macWarpDir;

  // Zsh / Oh My Zsh paths
  const zdotDir = env.ZDOTDIR ? expandHome(env.ZDOTDIR, home) : home;
  const zshrcPath = path.join(zdotDir, '.zshrc');
  const omzDir = env.ZSH ? expandHome(env.ZSH, home) : path.join(home, '.oh-my-zsh');
  const omzCustom = env.ZSH_CUSTOM ? expandHome(env.ZSH_CUSTOM, home) : path.join(omzDir, 'custom');
  const hasOmz = fs.existsSync(omzDir);

  // Gemini CLI path
  const geminiDir = env.GEMINI_CLI_HOME
    ? expandHome(env.GEMINI_CLI_HOME, home)
    : path.join(home, '.gemini');

  // OpenCode paths
  const opencodeGlobalDir = env.OPENCODE_CONFIG_DIR
    ? expandHome(env.OPENCODE_CONFIG_DIR, home)
    : path.join(xdgConfig, 'opencode');
  const opencodeLocalDir = path.join(cwd, '.opencode');

  // T3 Code path
  const t3Dir = env.T3_HOME ? expandHome(env.T3_HOME, home) : path.join(home, '.t3');

  // Claude Code path
  const claudeDir = env.CLAUDE_CONFIG_DIR
    ? expandHome(env.CLAUDE_CONFIG_DIR, home)
    : path.join(home, '.claude');

  // Zed path (macOS/Linux: $XDG_CONFIG_HOME/zed; Windows: %APPDATA%\Zed)
  const zedDir =
    platform === 'win32'
      ? path.join(env.APPDATA ? expandHome(env.APPDATA, home) : path.join(home, 'AppData', 'Roaming'), 'Zed')
      : path.join(xdgConfig, 'zed');

  return [
    {
      id: 'vscode',
      name: 'VS Code / VSCodium',
      description: 'Editor theme via Marketplace / Open VSX extension',
      targetDisplay: () => 'pedroab0.breu extension',
      detect: () => {
        const found = [];
        if (commandExists('code')) found.push('code');
        if (commandExists('codium')) found.push('codium');
        if (commandExists('code-insiders')) found.push('code-insiders');
        return found.length > 0 ? `${found.join(', ')} CLI` : null;
      },
      install: ({ dryRun }) => {
        const binaries = ['code', 'codium', 'code-insiders'].filter((bin) => commandExists(bin));
        if (binaries.length === 0) {
          if (dryRun) {
            return {
              ok: true,
              messages: ['[dry-run] Would run code --install-extension pedroab0.breu'],
            };
          }
          return {
            ok: false,
            messages: ['Neither "code" nor "codium" CLI found. Install "pedroab0.breu" from Extensions.'],
          };
        }

        if (dryRun) {
          return {
            ok: true,
            messages: binaries.map((bin) => `[dry-run] Would run ${bin} --install-extension pedroab0.breu`),
          };
        }

        const results = [];
        for (const bin of binaries) {
          const res = runCommand(bin, ['--install-extension', 'pedroab0.breu']);
          if (res && res.status === 0) {
            results.push({ ok: true, text: `Installed extension via ${bin} CLI` });
          } else {
            results.push({
              ok: false,
              text: `Failed via ${bin} CLI — install "pedroab0.breu" from the Extensions tab`,
            });
          }
        }
        return {
          ok: results.some((r) => r.ok),
          messages: results.map((r) => r.text),
          entries: results,
        };
      },
      checkEnv: () => ({
        ok: null,
        hint: 'Open Preferences > Color Theme (Cmd+K Cmd+T) and select "Breu".',
      }),
    },
    {
      id: 'warp',
      name: 'Warp Terminal',
      description: 'Pure black terminal theme with Breu ANSI palette',
      targetDisplay: () => formatDisplayPath(path.join(warpBaseDir, 'themes', 'breu.yaml'), home),
      detect: () => {
        if (fs.existsSync(warpBaseDir)) return formatDisplayPath(warpBaseDir, home);
        return null;
      },
      install: ({ dryRun, useSymlink }) => {
        const src = path.join(themesDir, 'breu-warp.yaml');
        const dest = path.join(warpBaseDir, 'themes', 'breu.yaml');
        const display = formatDisplayPath(dest, home);
        if (dryRun) {
          return { ok: true, messages: [`[dry-run] Would write ${display}`], paths: [dest] };
        }
        const res = copyOrLinkFile(src, dest, useSymlink);
        const mode = res.isSymlink ? 'symlinked' : 'copied';
        return { ok: true, messages: [`${display} (${mode})`], paths: [dest] };
      },
      checkEnv: () => ({
        ok: null,
        hint: 'Open Warp > Settings > Appearance > Current Theme and select "Breu".',
      }),
    },
    {
      id: 'zsh',
      name: 'Zsh (Prompt & Syntax Highlighting)',
      description: 'Clean git-aware prompt and zsh-syntax-highlighting styles',
      targetDisplay: () => {
        const promptDest = hasOmz
          ? path.join(omzCustom, 'themes', 'breu.zsh-theme')
          : path.join(home, '.breu.zsh-theme');
        return `${formatDisplayPath(promptDest, home)} + ~/.breu-zsh-syntax.zsh`;
      },
      detect: () => {
        if (hasOmz) return 'Oh My Zsh';
        if (fs.existsSync(zshrcPath)) return formatDisplayPath(zshrcPath, home);
        if ((env.SHELL || '').includes('zsh')) return 'Zsh shell';
        return null;
      },
      install: ({ dryRun, useSymlink }) => {
        const srcPrompt = path.join(themesDir, 'breu.zsh-theme');
        const srcSyntax = path.join(themesDir, 'breu-zsh-syntax.zsh');
        const promptDest = hasOmz
          ? path.join(omzCustom, 'themes', 'breu.zsh-theme')
          : path.join(home, '.breu.zsh-theme');
        const syntaxDest = path.join(home, '.breu-zsh-syntax.zsh');

        const promptDisplay = formatDisplayPath(promptDest, home);
        const syntaxDisplay = formatDisplayPath(syntaxDest, home);

        if (dryRun) {
          return {
            ok: true,
            messages: [
              `[dry-run] Would write ${promptDisplay}`,
              `[dry-run] Would write ${syntaxDisplay}`,
            ],
            paths: [promptDest, syntaxDest],
          };
        }

        const pRes = copyOrLinkFile(srcPrompt, promptDest, useSymlink);
        const sRes = copyOrLinkFile(srcSyntax, syntaxDest, useSymlink);
        const pMode = pRes.isSymlink ? 'symlinked' : 'copied';
        const sMode = sRes.isSymlink ? 'symlinked' : 'copied';
        return {
          ok: true,
          messages: [`${promptDisplay} (${pMode})`, `${syntaxDisplay} (${sMode})`],
          paths: [promptDest, syntaxDest],
        };
      },
      checkEnv: () => {
        let zshrc = '';
        if (fs.existsSync(zshrcPath)) {
          try {
            zshrc = fs.readFileSync(zshrcPath, 'utf8');
          } catch (_) {}
        }
        const hasPrompt = /(?:ZSH_THEME\s*=\s*["']?breu["']?|breu\.zsh-theme)/.test(zshrc);
        const hasSyntax = /breu-zsh-syntax\.zsh/.test(zshrc);
        if (hasPrompt && hasSyntax) {
          return { ok: true, hint: `Prompt and syntax highlighting configured in ${formatDisplayPath(zshrcPath, home)}.` };
        }
        const missing = [];
        if (!hasPrompt) {
          missing.push(hasOmz ? 'ZSH_THEME="breu"' : 'source ~/.breu.zsh-theme');
        }
        if (!hasSyntax) {
          missing.push('source ~/.breu-zsh-syntax.zsh');
        }
        return {
          ok: false,
          hint: `Add to ${formatDisplayPath(zshrcPath, home)}: ${missing.join('  &&  ')}`,
        };
      },
    },
    {
      id: 'gemini',
      name: 'Gemini CLI',
      description: 'Custom dark theme JSON for Google Gemini CLI',
      targetDisplay: () => formatDisplayPath(path.join(geminiDir, 'breu-gemini.json'), home),
      detect: () => {
        if (fs.existsSync(geminiDir)) return formatDisplayPath(geminiDir, home);
        if (commandExists('gemini')) return 'gemini CLI';
        return null;
      },
      install: ({ dryRun, useSymlink }) => {
        const src = path.join(themesDir, 'breu-gemini.json');
        const dest = path.join(geminiDir, 'breu-gemini.json');
        const display = formatDisplayPath(dest, home);
        if (dryRun) {
          return { ok: true, messages: [`[dry-run] Would write ${display}`], paths: [dest] };
        }
        const res = copyOrLinkFile(src, dest, useSymlink);
        const mode = res.isSymlink ? 'symlinked' : 'copied';
        return { ok: true, messages: [`${display} (${mode})`], paths: [dest] };
      },
      checkEnv: () => {
        const dest = path.join(geminiDir, 'breu-gemini.json');
        const settingsPath = path.join(geminiDir, 'settings.json');
        if (fs.existsSync(settingsPath)) {
          try {
            const raw = fs.readFileSync(settingsPath, 'utf8');
            if (/breu/i.test(raw)) {
              return { ok: true, hint: `Configured in ${formatDisplayPath(settingsPath, home)}.` };
            }
          } catch (_) {}
        }
        return {
          ok: false,
          hint: `Set "ui": { "theme": "${dest}" } in ${formatDisplayPath(settingsPath, home)} or run /theme.`,
        };
      },
    },
    {
      id: 'opencode',
      name: 'OpenCode',
      description: 'Truecolor terminal theme with Breu syntax & diff palette',
      targetDisplay: (scope) => {
        const base = scope === 'local' ? opencodeLocalDir : opencodeGlobalDir;
        return formatDisplayPath(path.join(base, 'themes', 'breu.json'), home);
      },
      detect: () => {
        if (fs.existsSync(opencodeGlobalDir)) return formatDisplayPath(opencodeGlobalDir, home);
        if (fs.existsSync(opencodeLocalDir)) return '.opencode';
        if (commandExists('opencode')) return 'opencode CLI';
        return null;
      },
      install: ({ dryRun, useSymlink, scope }) => {
        const base = scope === 'local' ? opencodeLocalDir : opencodeGlobalDir;
        const src = path.join(themesDir, 'breu-opencode.json');
        const dest = path.join(base, 'themes', 'breu.json');
        const display = formatDisplayPath(dest, home);
        if (dryRun) {
          return { ok: true, messages: [`[dry-run] Would write ${display}`], paths: [dest] };
        }
        const res = copyOrLinkFile(src, dest, useSymlink);
        const mode = res.isSymlink ? 'symlinked' : 'copied';
        return { ok: true, messages: [`${display} (${mode})`], paths: [dest] };
      },
      checkEnv: (scope) => {
        const base = scope === 'local' ? opencodeLocalDir : opencodeGlobalDir;
        const cfgPath = path.join(base, 'opencode.json');
        const hasTruecolor = /^(truecolor|24bit)$/i.test(env.COLORTERM || '');
        let hasThemeConfig = false;
        if (fs.existsSync(cfgPath)) {
          try {
            const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
            hasThemeConfig = String(parsed.theme || '').toLowerCase() === 'breu';
          } catch (_) {}
        }
        const parts = [];
        if (!hasThemeConfig) {
          parts.push(`Run /theme and pick "breu" (or set "theme": "breu" in ${formatDisplayPath(cfgPath, home)})`);
        }
        if (!hasTruecolor) {
          parts.push('Set export COLORTERM=truecolor for accurate 24-bit colors');
        }
        if (parts.length === 0) {
          return { ok: true, hint: `Active in ${formatDisplayPath(cfgPath, home)} with truecolor enabled.` };
        }
        return { ok: false, hint: parts.join(' · ') };
      },
    },
    {
      id: 't3code',
      name: 'T3 Code',
      description: 'Frosted glass surfaces over transparent dark canvas',
      targetDisplay: () => formatDisplayPath(path.join(t3Dir, 'userdata', 'themes', 'breu.json'), home),
      detect: () => {
        if (fs.existsSync(t3Dir)) return formatDisplayPath(t3Dir, home);
        if (commandExists('t3')) return 't3 CLI';
        return null;
      },
      install: ({ dryRun, useSymlink }) => {
        const src = path.join(themesDir, 'breu-t3code.json');
        const dest = path.join(t3Dir, 'userdata', 'themes', 'breu.json');
        const display = formatDisplayPath(dest, home);
        if (dryRun) {
          return { ok: true, messages: [`[dry-run] Would write ${display}`], paths: [dest] };
        }
        const res = copyOrLinkFile(src, dest, useSymlink);
        const mode = res.isSymlink ? 'symlinked' : 'copied';
        return { ok: true, messages: [`${display} (${mode})`], paths: [dest] };
      },
      checkEnv: () => ({
        ok: null,
        hint: 'Open T3 Code > Settings > Appearance and select "Breu" (or run "t3 theme set breu").',
      }),
    },
    {
      id: 'claude',
      name: 'Claude Code',
      description: 'Custom dark terminal theme with Breu UI, diff & fullscreen tokens',
      targetDisplay: () => formatDisplayPath(path.join(claudeDir, 'themes', 'breu.json'), home),
      detect: () => {
        if (fs.existsSync(claudeDir)) return formatDisplayPath(claudeDir, home);
        if (commandExists('claude')) return 'claude CLI';
        return null;
      },
      install: ({ dryRun, useSymlink }) => {
        const src = path.join(themesDir, 'breu-claude.json');
        const dest = path.join(claudeDir, 'themes', 'breu.json');
        const display = formatDisplayPath(dest, home);
        if (dryRun) {
          return { ok: true, messages: [`[dry-run] Would write ${display}`], paths: [dest] };
        }
        const res = copyOrLinkFile(src, dest, useSymlink);
        const mode = res.isSymlink ? 'symlinked' : 'copied';
        return { ok: true, messages: [`${display} (${mode})`], paths: [dest] };
      },
      checkEnv: () => {
        const settingsPath = path.join(claudeDir, 'settings.json');
        if (fs.existsSync(settingsPath)) {
          try {
            const parsed = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
            if (String(parsed.theme || '').toLowerCase() === 'custom:breu') {
              return { ok: true, hint: `Active ("custom:breu") in ${formatDisplayPath(settingsPath, home)}.` };
            }
          } catch (_) {}
        }
        return {
          ok: false,
          hint: `Run /theme in Claude Code and select "Breu" (or set "theme": "custom:breu" in ${formatDisplayPath(settingsPath, home)}).`,
        };
      },
    },
    {
      id: 'zed',
      name: 'Zed',
      description: 'Pure black editor theme with Tree-sitter syntax & ANSI terminal palette',
      targetDisplay: () => formatDisplayPath(path.join(zedDir, 'themes', 'breu.json'), home),
      detect: () => {
        if (fs.existsSync(zedDir)) return formatDisplayPath(zedDir, home);
        if (commandExists('zed')) return 'zed CLI';
        return null;
      },
      install: ({ dryRun, useSymlink }) => {
        const src = path.join(themesDir, 'breu-zed.json');
        const dest = path.join(zedDir, 'themes', 'breu.json');
        const display = formatDisplayPath(dest, home);
        if (dryRun) {
          return { ok: true, messages: [`[dry-run] Would write ${display}`], paths: [dest] };
        }
        const res = copyOrLinkFile(src, dest, useSymlink);
        const mode = res.isSymlink ? 'symlinked' : 'copied';
        return { ok: true, messages: [`${display} (${mode})`], paths: [dest] };
      },
      checkEnv: () => {
        const settingsPath = path.join(zedDir, 'settings.json');
        if (fs.existsSync(settingsPath)) {
          try {
            const raw = fs.readFileSync(settingsPath, 'utf8');
            const match = raw.match(/"(?:theme|dark|light)"\s*:\s*"(Breu(?:\s+(?:Blurred|Transparent))?)"/i);
            if (match) {
              return { ok: true, hint: `Active ("${match[1]}") in ${formatDisplayPath(settingsPath, home)}.` };
            }
          } catch (_) {}
        }
        return {
          ok: false,
          hint: `Open Theme Selector (Cmd+K Cmd+T / Ctrl+K Ctrl+T) and select "Breu" (or set "theme": "Breu" in ${formatDisplayPath(settingsPath, home)}).`,
        };
      },
    },
  ];
}

// -----------------------------------------------------------------------------
// Argument Parsing
// -----------------------------------------------------------------------------

function parseArgs(argv) {
  const parsed = {
    help: false,
    version: false,
    list: false,
    all: false,
    dryRun: false,
    symlink: false,
    scope: 'global',
    tools: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') {
      parsed.help = true;
    } else if (a === '--version' || a === '-v') {
      parsed.version = true;
    } else if (a === '--list' || a === '-l') {
      parsed.list = true;
    } else if (a === '--all' || a === '-y' || a === '--yes') {
      parsed.all = true;
    } else if (a === '--dry-run') {
      parsed.dryRun = true;
    } else if (a === '--symlink') {
      parsed.symlink = true;
    } else if (a === '--local') {
      parsed.scope = 'local';
    } else if (a === '--global') {
      parsed.scope = 'global';
    } else if ((a === '--tool' || a === '--tools') && argv[i + 1]) {
      parsed.tools = argv[++i]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (a.startsWith('--tool=') || a.startsWith('--tools=')) {
      const value = a.slice(a.indexOf('=') + 1);
      parsed.tools = value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  return parsed;
}

function resolveRequestedTools(rawTools, allTools) {
  const lower = rawTools.map((t) => t.toLowerCase());
  if (lower.includes('all')) {
    return { selected: [...allTools], unknown: [] };
  }

  const byId = new Map(allTools.map((t) => [t.id, t]));
  const selected = [];
  const seen = new Set();
  const unknown = [];

  for (const token of rawTools) {
    const id = normalizeToolId(token);
    if (byId.has(id)) {
      if (!seen.has(id)) {
        seen.add(id);
        selected.push(byId.get(id));
      }
    } else {
      unknown.push(token);
    }
  }

  return { selected, unknown };
}

// -----------------------------------------------------------------------------
// Interactive Multi-Select Prompt (Clack-style + Non-TTY fallback)
// -----------------------------------------------------------------------------

let nonTTYLineIterator = null;
let nonTTYInterface = null;

async function readLineNonTTY(promptQuery) {
  process.stdout.write(`${style.cyan('◆')}  ${promptQuery}`);
  if (!nonTTYLineIterator) {
    nonTTYInterface = readline.createInterface({
      input: process.stdin,
      terminal: false,
    });
    nonTTYLineIterator = nonTTYInterface[Symbol.asyncIterator]();
  }
  const next = await nonTTYLineIterator.next();
  return next.done ? '' : next.value;
}

function getTerminalRows(text) {
  const cols = process.stdout.columns || 80;
  const clean = text.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '');
  return Math.max(1, Math.ceil(clean.length / cols));
}

function registerCursorGuards() {
  process.on('exit', () => {
    if (process.stdout.isTTY) {
      process.stdout.write('\x1b[?25h');
    }
  });
  process.on('SIGINT', () => {
    if (process.stdout.isTTY) {
      process.stdout.write('\x1b[?25h');
    }
    ui.cancel();
    process.exit(0);
  });
}

async function multiSelectPrompt({ title, items }) {
  // Non-TTY fallback (piped input / CI environments)
  if (!process.stdin.isTTY) {
    ui.step(title);
    items.forEach((item, idx) => {
      const box = item.checked ? style.green('[✔]') : style.dim('[ ]');
      const badge = item.detectedReason
        ? ` ${style.green(`[Detected: ${item.detectedReason}]`)}`
        : ` ${style.dim('[Not detected]')}`;
      ui.item(`${box} ${idx + 1}. ${style.bold(item.name)}${badge}`);
    });
    ui.bar();

    const ans = await readLineNonTTY(
      `Enter choices [1-${items.length} comma-separated, "all", Enter for detected, or "q" to exit]: `,
    );
    const trimmed = (ans || '').trim();
    const lowered = trimmed.toLowerCase();

    if (['0', 'q', 'exit', 'quit'].includes(lowered)) {
      ui.cancel();
      process.exit(0);
    }

    let picked = [];
    if (!trimmed) {
      picked = items.filter((i) => i.checked);
    } else if (lowered === 'all') {
      picked = [...items];
    } else {
      const tokens = trimmed
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const seen = new Set();
      for (const tok of tokens) {
        const num = parseInt(tok, 10);
        if (!isNaN(num) && num >= 1 && num <= items.length) {
          const item = items[num - 1];
          if (!seen.has(item.id)) {
            seen.add(item.id);
            picked.push(item);
          }
        } else {
          const norm = normalizeToolId(tok);
          const match = items.find((it) => it.id === norm);
          if (match && !seen.has(match.id)) {
            seen.add(match.id);
            picked.push(match);
          }
        }
      }
    }

    if (picked.length > 0) {
      ui.confirmed(
        `Selected ${style.bold(String(picked.length))} tool(s): ${picked.map((t) => style.cyan(t.name)).join(', ')}`,
      );
    }
    return picked;
  }

  // Interactive TTY mode with arrow/vim keys, Space/numbers to toggle, 'a' all, Enter confirm, ESC/q cancel
  return new Promise((resolve) => {
    let activeIndex = 0;
    let rowsRendered = 0;

    readline.emitKeypressEvents(process.stdin);
    if (process.stdin.setRawMode) {
      process.stdin.setRawMode(true);
    }
    process.stdin.resume();
    process.stdout.write('\x1b[?25l');

    const restoreTerminal = () => {
      process.stdout.write('\x1b[?25h');
      if (process.stdin.setRawMode) {
        try {
          process.stdin.setRawMode(false);
        } catch (_) {}
      }
      process.stdin.removeListener('keypress', onKeypress);
      try {
        process.stdin.pause();
      } catch (_) {}
    };

    const cleanupAndExit = () => {
      restoreTerminal();
      ui.cancel();
      process.exit(0);
    };

    const formatRows = () =>
      items.map((item, idx) => {
        const isActive = idx === activeIndex;
        const pointer = isActive ? style.pink('❯') : ' ';
        const box = item.checked ? style.green('[✔]') : style.gray('[ ]');
        const num = `${idx + 1}.`;
        const label = isActive
          ? style.bold(style.cyan(`${num} ${item.name}`))
          : item.checked
            ? `${num} ${item.name}`
            : style.dim(`${num} ${item.name}`);
        const badge = item.detectedReason
          ? ` ${style.green(`[Detected: ${item.detectedReason}]`)}`
          : ` ${style.dim('(not detected)')}`;
        return `${style.dim('│')}  ${pointer} ${box} ${label}${badge}`;
      });

    const render = (isInitial = false) => {
      if (isInitial) {
        ui.step(title);
      } else if (rowsRendered > 0) {
        readline.moveCursor(process.stdout, 0, -rowsRendered);
        readline.cursorTo(process.stdout, 0);
        readline.clearScreenDown(process.stdout);
      }

      const lines = formatRows();
      const count = items.filter((i) => i.checked).length;
      lines.push(style.dim('│'));
      lines.push(
        `${style.dim('│')}  ${style.dim('Use ')}${style.cyan('↑/↓')}${style.dim(' (or ')}${style.cyan('j/k')}${style.dim(') to move, ')}${style.cyan('[Space]')}${style.dim(' or ')}${style.cyan(`1-${items.length}`)}${style.dim(' to toggle, ')}${style.cyan('[a]')}${style.dim(' all, ')}${style.cyan('[Enter]')}${style.dim(` confirm (${count}), `)}${style.dim('[ESC] exit')}`,
      );

      process.stdout.write(lines.join('\n') + '\n');
      rowsRendered = lines.reduce((acc, line) => acc + getTerminalRows(line), 0);
    };

    const confirmSelection = () => {
      if (rowsRendered > 0) {
        readline.moveCursor(process.stdout, 0, -rowsRendered);
        readline.cursorTo(process.stdout, 0);
        readline.clearScreenDown(process.stdout);
      }

      const frozenLines = items.map((item, idx) => {
        const box = item.checked ? style.green('[✔]') : style.dim('[ ]');
        const num = `${idx + 1}.`;
        const label = item.checked ? style.bold(style.cyan(`${num} ${item.name}`)) : style.dim(`${num} ${item.name}`);
        return `${style.dim('│')}  ${box} ${label}`;
      });
      process.stdout.write(frozenLines.join('\n') + '\n');

      restoreTerminal();

      const picked = items.filter((i) => i.checked);
      if (picked.length > 0) {
        ui.confirmed(
          `Selected ${style.bold(String(picked.length))} tool(s): ${picked.map((t) => style.cyan(t.name)).join(', ')}`,
        );
      }
      resolve(picked);
    };

    const onKeypress = (char, key) => {
      if (!key) {
        if (char >= '1' && char <= String(items.length)) {
          const idx = parseInt(char, 10) - 1;
          items[idx].checked = !items[idx].checked;
          activeIndex = idx;
          render(false);
        }
        return;
      }

      if (key.name === 'escape' || (key.ctrl && key.name === 'c') || char === 'q') {
        cleanupAndExit();
        return;
      }

      if (key.name === 'up' || char === 'k') {
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        render(false);
        return;
      }

      if (key.name === 'down' || char === 'j') {
        activeIndex = (activeIndex + 1) % items.length;
        render(false);
        return;
      }

      if (key.name === 'space') {
        items[activeIndex].checked = !items[activeIndex].checked;
        render(false);
        return;
      }

      if (char === 'a' || char === 'A') {
        const allChecked = items.every((i) => i.checked);
        items.forEach((i) => {
          i.checked = !allChecked;
        });
        render(false);
        return;
      }

      if (char >= '1' && char <= String(items.length)) {
        const idx = parseInt(char, 10) - 1;
        items[idx].checked = !items[idx].checked;
        activeIndex = idx;
        render(false);
        return;
      }

      if (key.name === 'return' || key.name === 'enter') {
        confirmSelection();
      }
    };

    process.stdin.on('keypress', onKeypress);
    render(true);
  });
}

// -----------------------------------------------------------------------------
// Main Execution
// -----------------------------------------------------------------------------

async function main() {
  registerCursorGuards();
  const opts = parseArgs(process.argv.slice(2));

  if (opts.version) {
    console.log(PKG_VERSION);
    process.exit(0);
  }

  if (opts.help) {
    printBanner();
    printUsage();
    process.exit(0);
  }

  const tools = getToolConfigs().map((tool) => {
    const detectedReason = tool.detect();
    return {
      ...tool,
      detectedReason,
      checked: Boolean(detectedReason),
    };
  });

  if (opts.list) {
    printBanner();
    ui.step('Available tools:');
    for (const tool of tools) {
      const badge = tool.detectedReason
        ? style.green(`[Detected: ${tool.detectedReason}]`)
        : style.dim('[Not detected]');
      ui.item(`${style.bold(style.cyan(tool.id.padEnd(10)))} ${tool.name} ${badge}`);
      ui.item(`${' '.repeat(11)}${style.dim(tool.targetDisplay(opts.scope))}`);
    }
    ui.bar();
    ui.done('Run "npx @pedroab0/breu@latest" to install interactively.');
    process.exit(0);
  }

  printBanner();

  // 1. SELECT TOOLS
  let selected = [];

  if (opts.tools) {
    const { selected: resolved, unknown } = resolveRequestedTools(opts.tools, tools);
    if (unknown.length > 0) {
      ui.item(`${style.yellow('⚠')} Unknown tool(s): ${style.bold(unknown.join(', '))}`);
      ui.item(`${style.dim(`Available tools: ${tools.map((t) => t.id).join(', ')}, all`)}`);
      ui.bar();
      process.exit(1);
    }
    selected = resolved;
    console.log(
      `${style.green('✔')}  Selected ${style.bold(String(selected.length))} tool(s): ${selected.map((t) => style.cyan(t.name)).join(', ')}`,
    );
    ui.bar();
  } else if (opts.all) {
    selected = tools.filter((t) => Boolean(t.detectedReason));
    if (selected.length === 0) {
      ui.item(`${style.yellow('⚠')} No supported tools were automatically detected on this machine.`);
      ui.item(`${style.dim('Use "--tools all" to install all theme files or run interactively.')}`);
      ui.bar();
      process.exit(0);
    }
    console.log(
      `${style.green('✔')}  Detected ${style.bold(String(selected.length))} tool(s): ${selected.map((t) => style.cyan(t.name)).join(', ')}`,
    );
    ui.bar();
  } else {
    selected = await multiSelectPrompt({
      title: 'Which tools would you like to install Breu for?',
      items: tools,
    });
  }

  if (selected.length === 0) {
    ui.item(`${style.yellow('⚠')} No tools selected. Nothing installed.`);
    ui.bar();
    process.exit(0);
  }

  // 2. INSTALL THEMES
  ui.step(opts.dryRun ? 'Simulating installation (dry-run)...' : 'Installing Breu theme...');
  const installedTools = [];

  for (const tool of selected) {
    ui.item(`${style.purple('→')} ${style.bold(tool.name)}`);
    try {
      const result = tool.install({
        dryRun: opts.dryRun,
        useSymlink: opts.symlink,
        scope: opts.scope,
      });
      const entries =
        result.entries ||
        result.messages.map((text) => ({ ok: result.ok, text }));
      for (const entry of entries) {
        const icon = entry.ok ? style.green('✓') : style.yellow('!');
        ui.item(`  ${icon} ${opts.dryRun ? style.dim(entry.text) : entry.text}`);
      }
      installedTools.push(tool);
    } catch (err) {
      ui.item(`  ${style.red('✗')} Failed: ${err.message}`);
    }
  }
  ui.bar();

  // 3. ENVIRONMENT & ACTIVATION CHECK
  ui.step('Environment & activation:');
  for (const tool of installedTools) {
    const check = tool.checkEnv ? tool.checkEnv(opts.scope) : null;
    if (!check) continue;
    const icon =
      check.ok === true
        ? style.green('✓')
        : check.ok === false
          ? style.yellow('⚠')
          : style.cyan('•');
    ui.item(`${icon} ${style.bold(tool.name)}: ${style.dim(check.hint)}`);
  }
  ui.bar();

  ui.done(
    opts.dryRun
      ? 'Dry-run complete! No files were modified.'
      : 'Done! Breu theme is installed and ready to use.',
  );

  if (nonTTYInterface) {
    try {
      nonTTYInterface.close();
    } catch (_) {}
  }
  try {
    process.stdin.pause();
  } catch (_) {}
  process.exit(0);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('\nFatal error:', err.message);
    process.exit(1);
  });
}

module.exports = {
  PKG_VERSION,
  normalizeToolId,
  parseArgs,
  resolveRequestedTools,
  getToolConfigs,
  copyOrLinkFile,
  multiSelectPrompt,
  main,
};
