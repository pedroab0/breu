const assert = require('assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync, spawnSync } = require('child_process');
const {
  PKG_VERSION,
  normalizeToolId,
  parseArgs,
  resolveRequestedTools,
  getToolConfigs,
} = require('../bin/breu.js');

const ROOT_DIR = path.resolve(__dirname, '..');
const CLI_PATH = path.join(ROOT_DIR, 'bin', 'breu.js');

console.log('--- Running Breu CLI & Installer Unit Tests ---');

// 1. Tool aliases & argument parsing
assert.strictEqual(normalizeToolId('code'), 'vscode');
assert.strictEqual(normalizeToolId('VSCodium'), 'vscode');
assert.strictEqual(normalizeToolId('warp-terminal'), 'warp');
assert.strictEqual(normalizeToolId('oh-my-zsh'), 'zsh');
assert.strictEqual(normalizeToolId('gemini-cli'), 'gemini');
assert.strictEqual(normalizeToolId('opencode-cli'), 'opencode');
assert.strictEqual(normalizeToolId('t3'), 't3code');
assert.strictEqual(normalizeToolId('t3-code'), 't3code');
assert.strictEqual(normalizeToolId('claude-code'), 'claude');
assert.strictEqual(normalizeToolId('ClaudeCode'), 'claude');
assert.strictEqual(normalizeToolId('zed-editor'), 'zed');

const parsedSpace = parseArgs(['--tools', 'warp,t3code', '--local', '--symlink', '--dry-run']);
assert.deepStrictEqual(parsedSpace.tools, ['warp', 't3code']);
assert.strictEqual(parsedSpace.scope, 'local');
assert.strictEqual(parsedSpace.symlink, true);
assert.strictEqual(parsedSpace.dryRun, true);

const parsedEq = parseArgs(['--tool=opencode,zsh', '--global']);
assert.deepStrictEqual(parsedEq.tools, ['opencode', 'zsh']);
assert.strictEqual(parsedEq.scope, 'global');
console.log('  ✓ parseArgs & normalizeToolId: supports space/equals flags and aliases');

// 2. Tool configs, env var overrides, tilde expansion, and platform paths
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'breu-cli-test-'));
try {
  const mockHome = path.join(tmpDir, 'home');
  const mockCwd = path.join(tmpDir, 'workspace');
  fs.mkdirSync(mockHome, { recursive: true });
  fs.mkdirSync(mockCwd, { recursive: true });

  const allTools = getToolConfigs({
    home: mockHome,
    cwd: mockCwd,
    env: {},
    platform: 'darwin',
    commandExists: () => false,
  });
  assert.deepStrictEqual(
    allTools.map((t) => t.id),
    ['vscode', 'warp', 'zsh', 'gemini', 'opencode', 't3code', 'claude', 'zed'],
  );

  // Unknown tool resolution
  const resolvedUnknown = resolveRequestedTools(['warp', 'unknown-tool', 't3', 'claude-code', 'zed-editor'], allTools);
  assert.deepStrictEqual(
    resolvedUnknown.selected.map((t) => t.id),
    ['warp', 't3code', 'claude', 'zed'],
  );
  assert.deepStrictEqual(resolvedUnknown.unknown, ['unknown-tool']);

  // "all" resolution
  const resolvedAll = resolveRequestedTools(['all'], allTools);
  assert.strictEqual(resolvedAll.selected.length, 8);
  assert.strictEqual(resolvedAll.unknown.length, 0);
  console.log('  ✓ getToolConfigs & resolveRequestedTools: exposes all 8 tools and validates input');

  // 3. VS Code / VSCodium multi-binary installation
  const invoked = [];
  const vscodeTools = getToolConfigs({
    home: mockHome,
    cwd: mockCwd,
    env: {},
    platform: 'darwin',
    commandExists: (cmd) => cmd === 'code' || cmd === 'codium',
    runCommand: (cmd, args) => {
      invoked.push([cmd, ...args]);
      return { status: cmd === 'codium' ? 0 : 1 };
    },
  });
  const vscode = vscodeTools.find((t) => t.id === 'vscode');
  assert.strictEqual(vscode.detect(), 'code, codium CLI');
  const vsRes = vscode.install({ dryRun: false });
  assert.strictEqual(vsRes.ok, true);
  assert.strictEqual(invoked.length, 2);
  assert.deepStrictEqual(invoked[0], ['code', '--install-extension', 'pedroab0.breu']);
  assert.deepStrictEqual(invoked[1], ['codium', '--install-extension', 'pedroab0.breu']);
  assert.strictEqual(vsRes.entries[0].ok, false);
  assert.strictEqual(vsRes.entries[1].ok, true);
  console.log('  ✓ vscode: installs for both code and codium with per-binary status');

  // 4. Linux Warp XDG path vs macOS ~/.warp
  const linuxWarpTools = getToolConfigs({
    home: mockHome,
    cwd: mockCwd,
    env: { XDG_DATA_HOME: '~/.custom-data' },
    platform: 'linux',
    commandExists: () => false,
  });
  const linuxWarp = linuxWarpTools.find((t) => t.id === 'warp');
  linuxWarp.install({ dryRun: false, useSymlink: false });
  assert.ok(
    fs.existsSync(path.join(mockHome, '.custom-data', 'warp-terminal', 'themes', 'breu.yaml')),
    'Linux Warp should write under $XDG_DATA_HOME/warp-terminal/themes',
  );
  console.log('  ✓ warp: respects Linux $XDG_DATA_HOME with tilde expansion');

  // 5. Zsh install (without Oh My Zsh and with Oh My Zsh + ZDOTDIR check)
  const zshNoOmz = allTools.find((t) => t.id === 'zsh');
  zshNoOmz.install({ dryRun: false, useSymlink: false });
  assert.ok(fs.existsSync(path.join(mockHome, '.breu.zsh-theme')));
  assert.ok(fs.existsSync(path.join(mockHome, '.breu-zsh-syntax.zsh')));
  assert.strictEqual(zshNoOmz.checkEnv().ok, false);

  const omzDir = path.join(mockHome, '.oh-my-zsh');
  fs.mkdirSync(omzDir, { recursive: true });
  fs.writeFileSync(
    path.join(mockHome, '.zshrc'),
    'ZSH_THEME="breu"\nsource ~/.breu-zsh-syntax.zsh\n',
    'utf8',
  );
  const zshOmz = getToolConfigs({
    home: mockHome,
    cwd: mockCwd,
    env: {},
    platform: 'darwin',
    commandExists: () => false,
  }).find((t) => t.id === 'zsh');
  assert.strictEqual(zshOmz.detect(), 'Oh My Zsh');
  zshOmz.install({ dryRun: false, useSymlink: false });
  assert.ok(fs.existsSync(path.join(omzDir, 'custom', 'themes', 'breu.zsh-theme')));
  assert.strictEqual(zshOmz.checkEnv().ok, true);
  console.log('  ✓ zsh: supports standalone and Oh My Zsh installs plus .zshrc env check');

  // 6. OpenCode global ($OPENCODE_CONFIG_DIR / $XDG_CONFIG_HOME), local (.opencode), and env check
  const ocCustomDir = path.join(tmpDir, 'oc-custom');
  const ocTools = getToolConfigs({
    home: mockHome,
    cwd: mockCwd,
    env: { OPENCODE_CONFIG_DIR: ocCustomDir, COLORTERM: 'truecolor' },
    platform: 'darwin',
    commandExists: () => false,
  });
  const opencode = ocTools.find((t) => t.id === 'opencode');
  opencode.install({ dryRun: false, useSymlink: false, scope: 'global' });
  assert.ok(fs.existsSync(path.join(ocCustomDir, 'themes', 'breu.json')));
  assert.strictEqual(opencode.checkEnv('global').ok, false);

  fs.writeFileSync(path.join(ocCustomDir, 'opencode.json'), JSON.stringify({ theme: 'breu' }), 'utf8');
  assert.strictEqual(opencode.checkEnv('global').ok, true);

  opencode.install({ dryRun: false, useSymlink: false, scope: 'local' });
  assert.ok(fs.existsSync(path.join(mockCwd, '.opencode', 'themes', 'breu.json')));
  console.log('  ✓ opencode: installs globally ($OPENCODE_CONFIG_DIR) and locally (.opencode) with env check');

  // 7. Gemini CLI & T3 Code install + symlink + dry-run
  const isolatedHome = path.join(tmpDir, 'isolated-home');
  fs.mkdirSync(isolatedHome, { recursive: true });
  const isolatedTools = getToolConfigs({
    home: isolatedHome,
    cwd: mockCwd,
    env: {},
    platform: 'darwin',
    commandExists: () => false,
  });

  // Dry-run must not write files
  const t3Tool = isolatedTools.find((t) => t.id === 't3code');
  t3Tool.install({ dryRun: true, useSymlink: false });
  assert.ok(!fs.existsSync(path.join(isolatedHome, '.t3')), 'dry-run must not create files');

  // Symlink install
  t3Tool.install({ dryRun: false, useSymlink: true });
  const t3Dest = path.join(isolatedHome, '.t3', 'userdata', 'themes', 'breu.json');
  assert.ok(fs.lstatSync(t3Dest).isSymbolicLink(), 't3code --symlink should create a symlink');

  // Gemini install + settings.json detection
  const geminiTool = isolatedTools.find((t) => t.id === 'gemini');
  geminiTool.install({ dryRun: false, useSymlink: false });
  const geminiDest = path.join(isolatedHome, '.gemini', 'breu-gemini.json');
  assert.ok(fs.existsSync(geminiDest));
  assert.ok(geminiTool.checkEnv().hint.includes(geminiDest), 'Gemini hint should include real destination path');
  fs.writeFileSync(
    path.join(isolatedHome, '.gemini', 'settings.json'),
    JSON.stringify({ ui: { theme: geminiDest } }),
    'utf8',
  );
  assert.strictEqual(geminiTool.checkEnv().ok, true);

  // Claude Code install ($CLAUDE_CONFIG_DIR + settings.json activation check)
  const claudeCustomDir = path.join(tmpDir, 'claude-custom');
  const claudeTools = getToolConfigs({
    home: isolatedHome,
    cwd: mockCwd,
    env: { CLAUDE_CONFIG_DIR: claudeCustomDir },
    platform: 'darwin',
    commandExists: () => false,
  });
  const claudeTool = claudeTools.find((t) => t.id === 'claude');
  claudeTool.install({ dryRun: true, useSymlink: false });
  assert.ok(!fs.existsSync(claudeCustomDir), 'claude dry-run must not create files');
  claudeTool.install({ dryRun: false, useSymlink: false });
  assert.ok(fs.existsSync(path.join(claudeCustomDir, 'themes', 'breu.json')));
  assert.strictEqual(claudeTool.checkEnv().ok, false);
  fs.writeFileSync(
    path.join(claudeCustomDir, 'settings.json'),
    JSON.stringify({ theme: 'custom:breu' }),
    'utf8',
  );
  assert.strictEqual(claudeTool.checkEnv().ok, true);

  // Zed install ($XDG_CONFIG_HOME/zed on Unix, %APPDATA%\Zed on Windows, JSONC settings.json check)
  const zedConfigHome = path.join(tmpDir, 'zed-xdg');
  const zedTools = getToolConfigs({
    home: isolatedHome,
    cwd: mockCwd,
    env: { XDG_CONFIG_HOME: zedConfigHome },
    platform: 'darwin',
    commandExists: () => false,
  });
  const zedTool = zedTools.find((t) => t.id === 'zed');
  zedTool.install({ dryRun: true, useSymlink: false });
  assert.ok(!fs.existsSync(path.join(zedConfigHome, 'zed')), 'zed dry-run must not create files');
  zedTool.install({ dryRun: false, useSymlink: false });
  assert.ok(fs.existsSync(path.join(zedConfigHome, 'zed', 'themes', 'breu.json')));
  assert.strictEqual(zedTool.checkEnv().ok, false);
  fs.writeFileSync(
    path.join(zedConfigHome, 'zed', 'settings.json'),
    '// Zed JSONC settings\n{\n  "theme": { "mode": "dark", "dark": "Breu Blurred", "light": "One Light", },\n}\n',
    'utf8',
  );
  assert.strictEqual(zedTool.checkEnv().ok, true);
  assert.ok(zedTool.checkEnv().hint.includes('"Breu Blurred"'));

  const zedWinAppData = path.join(tmpDir, 'zed-appdata');
  const zedWinTool = getToolConfigs({
    home: isolatedHome,
    cwd: mockCwd,
    env: { APPDATA: zedWinAppData },
    platform: 'win32',
    commandExists: () => false,
  }).find((t) => t.id === 'zed');
  zedWinTool.install({ dryRun: false, useSymlink: true });
  const zedWinDest = path.join(zedWinAppData, 'Zed', 'themes', 'breu.json');
  assert.ok(fs.lstatSync(zedWinDest).isSymbolicLink(), 'zed --symlink on Windows path should create a symlink');
  console.log('  ✓ gemini, t3code, claude & zed: dry-run, symlink, copy, and activation checks work');

  // 8. CLI subprocess: --version, --help, --list
  const versionOut = execSync(`node "${CLI_PATH}" --version`, { encoding: 'utf8' }).trim();
  assert.strictEqual(versionOut, PKG_VERSION);

  const helpOut = execSync(`node "${CLI_PATH}" --help`, { encoding: 'utf8' });
  assert.ok(helpOut.includes('npx @pedroab0/breu@latest'));
  assert.ok(helpOut.includes('--tools'));

  const listOut = execSync(`node "${CLI_PATH}" --list`, {
    encoding: 'utf8',
    env: { ...process.env, HOME: isolatedHome, NO_COLOR: '1' },
  });
  for (const id of ['vscode', 'warp', 'zsh', 'gemini', 'opencode', 't3code', 'claude', 'zed']) {
    assert.ok(listOut.includes(id), `--list should include ${id}`);
  }
  console.log('  ✓ cli flags: --version, --help, and --list behave as expected');

  // 9. CLI subprocess: non-TTY interactive selection & cancellation
  const pipeHome = path.join(tmpDir, 'pipe-home');
  fs.mkdirSync(pipeHome, { recursive: true });
  const pipeOut = execSync(`node "${CLI_PATH}"`, {
    encoding: 'utf8',
    input: '2,6\n',
    env: { ...process.env, HOME: pipeHome, NO_COLOR: '1' },
  });
  assert.ok(pipeOut.includes('Warp Terminal'));
  assert.ok(pipeOut.includes('T3 Code'));
  assert.ok(fs.existsSync(path.join(pipeHome, '.warp', 'themes', 'breu.yaml')));
  assert.ok(fs.existsSync(path.join(pipeHome, '.t3', 'userdata', 'themes', 'breu.json')));
  assert.ok(!fs.existsSync(path.join(pipeHome, '.gemini', 'breu-gemini.json')));

  const cancelOut = execSync(`node "${CLI_PATH}"`, {
    encoding: 'utf8',
    input: 'q\n',
    env: { ...process.env, HOME: pipeHome, NO_COLOR: '1' },
  });
  assert.ok(cancelOut.includes('Installation cancelled'));
  console.log('  ✓ cli non-TTY interactive: supports comma selection and clean "q" cancellation');

  // 10. CLI subprocess: unknown --tools exits with code 1
  const badRes = spawnSync('node', [CLI_PATH, '--tools', 'nonexistent'], {
    encoding: 'utf8',
    env: { ...process.env, HOME: pipeHome, NO_COLOR: '1' },
  });
  assert.strictEqual(badRes.status, 1);
  assert.ok(badRes.stdout.includes('Unknown tool(s): nonexistent'));
  console.log('  ✓ cli validation: exits with code 1 on unknown tool names');

  // 11. Packaging hygiene checks
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  assert.deepStrictEqual(pkg.bin, { breu: 'bin/breu.js' });
  const npmignore = fs.readFileSync(path.join(ROOT_DIR, '.npmignore'), 'utf8');
  assert.ok(npmignore.includes('test/'), '.npmignore should exclude test/');
  assert.ok(npmignore.includes('zed/'), '.npmignore should exclude zed/');
  const vscodeignore = fs.readFileSync(path.join(ROOT_DIR, '.vscodeignore'), 'utf8');
  assert.ok(vscodeignore.includes('test/**'), '.vscodeignore should exclude test/**');
  assert.ok(vscodeignore.includes('zed/**'), '.vscodeignore should exclude zed/**');

  const zedManifest = fs.readFileSync(path.join(ROOT_DIR, 'zed', 'extension.toml'), 'utf8');
  assert.ok(zedManifest.includes('id = "breu-theme"'), 'zed/extension.toml should define id = "breu-theme"');
  assert.ok(
    zedManifest.includes(`version = "${pkg.version}"`),
    'zed/extension.toml version should match package.json',
  );
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'zed', 'LICENSE')), 'zed/LICENSE should exist');
  const zedThemeJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'themes', 'breu-zed.json'), 'utf8'));
  assert.deepStrictEqual(
    zedThemeJson.themes.map((t) => [t.name, t.style['background.appearance']]),
    [
      ['Breu', 'opaque'],
      ['Breu Blurred', 'blurred'],
      ['Breu Transparent', 'transparent'],
    ],
    'breu-zed.json should export Breu, Breu Blurred, and Breu Transparent variants',
  );
  for (const variant of zedThemeJson.themes.slice(1)) {
    assert.strictEqual(
      variant.style['title_bar.background'],
      variant.style.background,
      `${variant.name} title_bar.background should match window background`,
    );
    assert.strictEqual(
      variant.style['title_bar.inactive_background'],
      variant.style.background,
      `${variant.name} title_bar.inactive_background should match window background`,
    );
    assert.strictEqual(
      variant.style['status_bar.background'],
      variant.style.background,
      `${variant.name} status_bar.background should match window background`,
    );
  }
  assert.strictEqual(
    fs.readFileSync(path.join(ROOT_DIR, 'zed', 'themes', 'breu.json'), 'utf8'),
    fs.readFileSync(path.join(ROOT_DIR, 'themes', 'breu-zed.json'), 'utf8'),
    'zed/themes/breu.json should stay identical to themes/breu-zed.json',
  );
  console.log('  ✓ packaging hygiene: bin entry, ignore files, and zed/ extension manifest verified');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\nResults: 11/11 Breu CLI tests passed.\n');
