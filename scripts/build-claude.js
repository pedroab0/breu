const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const SRC_FILE = path.join(__dirname, '..', 'src', 'breu.yml');
const THEME_DIR = path.join(__dirname, '..', 'themes');
const OUTPUT_FILE = path.join(THEME_DIR, 'breu-claude.json');

// Linearly blend two #RRGGBB colors (weightB in [0, 1])
function mixHex(hexA, hexB, weightB) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const weightA = 1 - weightB;

  const r = Math.round(((a >> 16) & 255) * weightA + ((b >> 16) & 255) * weightB);
  const g = Math.round(((a >> 8) & 255) * weightA + ((b >> 8) & 255) * weightB);
  const bl = Math.round((a & 255) * weightA + (b & 255) * weightB);

  return (
    '#' +
    [r, g, bl]
      .map((channel) => Math.max(0, Math.min(255, channel)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

// Derive a subtle, saturated dark background tint from an anchor color for OLED diffs
function darkTint(hex, brightness, purity = 0.65) {
  const n = parseInt(hex.slice(1), 16);
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const peak = Math.max(...channels);
  const scaled = channels.map((ch) => {
    const factor = ch === peak ? brightness : brightness * (1 - purity);
    return Math.round(ch * factor);
  });

  return (
    '#' +
    scaled
      .map((channel) => Math.max(0, Math.min(255, channel)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

async function build() {
  console.log('Building Breu Claude Code theme...');

  // Read YAML source
  const yamlContent = await fs.promises.readFile(SRC_FILE, 'utf-8');

  // Parse YAML (anchors/aliases resolved automatically)
  const theme = yaml.load(yamlContent);

  // Ensure output directory exists
  if (!fs.existsSync(THEME_DIR)) {
    fs.mkdirSync(THEME_DIR, { recursive: true });
  }

  // Named palette from breu.base
  const [BG, FG, , , CYAN, GREEN, ORANGE, PINK, PURPLE, RED, YELLOW, BLUE] = theme.breu.base;

  // Named bright ANSI colors from breu.ansi
  const [
    , , , , , , , ,
    , ANSI_BRIGHT_RED, ANSI_BRIGHT_GREEN, ANSI_BRIGHT_YELLOW,
    ANSI_BRIGHT_BLUE, ANSI_BRIGHT_MAGENTA, ANSI_BRIGHT_CYAN, ANSI_BRIGHT_WHITE,
  ] = theme.breu.ansi;

  // Named UI colors from breu.ui
  const [
    UI_BORDER, UI_BG_BADGE, , UI_BG_INPUT,
    , , , UI_FG_LIGHT, UI_FG_MUTED,
    UI_FG_DIM, UI_SELECTION, UI_GUIDE, , ,
    , , , LIGHT_BLUE,
  ] = theme.breu.ui;

  // Derived OLED surface & diff blends (all computed from breu.yml anchors)
  const SURFACE_USER = mixHex(BG, UI_BG_INPUT, 0.55);
  const SURFACE_USER_HOVER = mixHex(BG, UI_BG_INPUT, 0.85);
  const SURFACE_BASH = mixHex(BG, PINK, 0.08);
  const SURFACE_MEMORY = mixHex(BG, PURPLE, 0.10);
  const SURFACE_SIDEBAR = mixHex(BG, UI_BORDER, 0.55);

  const DIFF_ADDED = darkTint(GREEN, 0.16);
  const DIFF_REMOVED = darkTint(RED, 0.22);
  const DIFF_ADDED_DIMMED = darkTint(GREEN, 0.09);
  const DIFF_REMOVED_DIMMED = darkTint(RED, 0.12);
  const DIFF_ADDED_WORD = darkTint(GREEN, 0.28);
  const DIFF_REMOVED_WORD = darkTint(RED, 0.34);

  const ORANGE_SHIMMER = mixHex(ORANGE, ANSI_BRIGHT_WHITE, 0.35);

  // Build Claude Code custom theme (TrueColor dark base keeps Monokai Extended
  // diff syntax and avoids dark-ansi 256-color quantization of OLED diff tints)
  const claudeTheme = {
    name: 'Breu',
    base: 'dark',
    overrides: {
      // Text and accent colors
      claude: BLUE,
      claudeShimmer: LIGHT_BLUE,
      text: FG,
      inverseText: BG,
      inactive: UI_FG_MUTED,
      inactiveShimmer: UI_FG_LIGHT,
      subtle: UI_FG_DIM,
      suggestion: CYAN,
      permission: CYAN,
      permissionShimmer: ANSI_BRIGHT_CYAN,
      remember: PURPLE,

      // Status colors
      success: GREEN,
      error: RED,
      warning: ORANGE,
      warningShimmer: ORANGE_SHIMMER,
      merged: PURPLE,

      // Input box and mode indicators
      promptBorder: UI_GUIDE,
      promptBorderShimmer: UI_FG_DIM,
      planMode: GREEN,
      autoAccept: PURPLE,
      bashBorder: PINK,
      ide: CYAN,
      fastMode: ORANGE,
      fastModeShimmer: YELLOW,
      effortUltra: PINK,

      // Diff rendering
      diffAdded: DIFF_ADDED,
      diffRemoved: DIFF_REMOVED,
      diffAddedDimmed: DIFF_ADDED_DIMMED,
      diffRemovedDimmed: DIFF_REMOVED_DIMMED,
      diffAddedWord: DIFF_ADDED_WORD,
      diffRemovedWord: DIFF_REMOVED_WORD,

      // Fullscreen mode and message surfaces
      userMessageBackground: SURFACE_USER,
      userMessageBackgroundHover: SURFACE_USER_HOVER,
      bashMessageBackgroundColor: SURFACE_BASH,
      memoryBackgroundColor: SURFACE_MEMORY,
      selectionBg: UI_SELECTION,
      composerSidebarBackground: SURFACE_SIDEBAR,

      // Usage meter and speaker labels
      rate_limit_fill: CYAN,
      rate_limit_empty: UI_BG_BADGE,
      briefLabelYou: CYAN,
      briefLabelClaude: BLUE,

      // Subagent colors
      red_FOR_SUBAGENTS_ONLY: RED,
      blue_FOR_SUBAGENTS_ONLY: BLUE,
      green_FOR_SUBAGENTS_ONLY: GREEN,
      yellow_FOR_SUBAGENTS_ONLY: YELLOW,
      purple_FOR_SUBAGENTS_ONLY: PURPLE,
      orange_FOR_SUBAGENTS_ONLY: ORANGE,
      pink_FOR_SUBAGENTS_ONLY: PINK,
      cyan_FOR_SUBAGENTS_ONLY: CYAN,

      // Ultrathink rainbow gradient
      rainbow_red: RED,
      rainbow_orange: ORANGE,
      rainbow_yellow: YELLOW,
      rainbow_green: GREEN,
      rainbow_blue: BLUE,
      rainbow_indigo: PURPLE,
      rainbow_violet: PINK,
      rainbow_red_shimmer: ANSI_BRIGHT_RED,
      rainbow_orange_shimmer: ORANGE_SHIMMER,
      rainbow_yellow_shimmer: ANSI_BRIGHT_YELLOW,
      rainbow_green_shimmer: ANSI_BRIGHT_GREEN,
      rainbow_blue_shimmer: LIGHT_BLUE,
      rainbow_indigo_shimmer: ANSI_BRIGHT_BLUE,
      rainbow_violet_shimmer: ANSI_BRIGHT_MAGENTA,
    },
  };

  await fs.promises.writeFile(
    OUTPUT_FILE,
    JSON.stringify(claudeTheme, null, 2) + '\n'
  );

  console.log(`✓ Built: ${OUTPUT_FILE}`);
}

build().catch(err => {
  console.error('Claude Code build failed:', err);
  process.exit(1);
});
