const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const SRC_FILE = path.join(__dirname, '../src/breu.yml');
const THEME_DIR = path.join(__dirname, '../themes');
const OUTPUT_FILE = path.join(THEME_DIR, 'breu-t3code.json');

// Append two-digit hex alpha to a 6-digit hex color
function withAlpha(hex, alphaHex) {
  return `${hex}${alphaHex}`;
}

// Build CSS rules that remap Pierre Dark's inline token colors to Breu
function buildSyntaxOverrideCss(palette) {
  const { FG, COMMENT, CYAN, GREEN, ORANGE, PINK, PURPLE, RED, YELLOW } = palette;
  const mappings = [
    ['#737373', COMMENT, null],
    ['#5ecc71', YELLOW, null],
    ['#61d5c0', PINK, null],
    ['#64d1db', FG, null],
    ['#68cdf2', PURPLE, null],
    ['#ffd452', PURPLE, null],
    ['#ff678d', CYAN, null],
    ['#08c0ef', CYAN, null],
    ['#9d6afb', GREEN, null],
    ['#d568ea', PINK, 'italic'],
    ['#ffa359', FG, null],
    ['#a3a3a3', ORANGE, 'italic'],
    ['#ffab16', PURPLE, 'italic'],
    ['#636363', FG, null],
    ['#ff855e', PINK, null],
    ['#60d199', GREEN, 'italic'],
    ['#69b1ff', GREEN, 'italic'],
    ['#009fff', PINK, 'italic'],
    ['#fafafa', FG, null],
    ['#07c480', GREEN, null],
    ['#ff2e3f', RED, null],
    ['#ffca00', ORANGE, null],
  ];

  return mappings.map(([sourceHex, targetHex, fontStyle]) => {
    const selector = `html.dark .chat-markdown-codeblock span[style*="${sourceHex}" i]`;
    const styleProp = fontStyle ? ` font-style: ${fontStyle} !important;` : '';
    return `${selector} { color: ${targetHex} !important;${styleProp} }`;
  });
}

// Build attribute selector list matching integer percentages in [min..max]
function buildWidthRangeSelector(min, max) {
  const selectors = [];
  for (let pct = min; pct <= max; pct += 1) {
    selectors.push(`[style*="width: ${pct}%"]`);
  }
  return selectors.join(', ');
}

// Build CSS rules that style T3 Code sidebar and modal usage limit bars by remaining/used tier
function buildUsageLimitCss(palette) {
  const {
    BG, FG, CYAN, GREEN, ORANGE, PURPLE, RED, YELLOW,
    ANSI_BRIGHT_RED, UI_FG_LIGHT, UI_FG_MUTED,
  } = palette;

  const PILL_SCOPE = 'html.dark [data-thread-details-block-id="usage"] a';
  const FILL_MATCH = '> span[aria-hidden="true"] > span[style*="width:"]';
  const PILL = `${PILL_SCOPE}:has(${FILL_MATCH})`;

  const MODAL_CARD_SCOPE = 'html.dark section > div';
  const MODAL_SINGLE_BAR = '> div > div[style*="repeat(1,"] > button[type="button"][aria-label]';
  const MODAL_BAR_SCOPE = 'html.dark section > div > div > div[style*="grid-template-columns"] > button[type="button"][aria-label]';
  const MODAL_FILL_CHAIN = '> div[aria-hidden="true"] > div[aria-hidden="true"]:first-child';
  const MODAL_BAR = `${MODAL_BAR_SCOPE}:has(${MODAL_FILL_CHAIN}[style*="width:"])`;
  const MODAL_CARD = `${MODAL_CARD_SCOPE}:has(${MODAL_SINGLE_BAR} ${MODAL_FILL_CHAIN}[style*="width:"])`;

  const MODE_REMAINING = ':not([aria-label*="% used" i]):not([aria-label*="% usado" i])';
  const MODE_USED = ':is([aria-label*="% used" i], [aria-label*="% usado" i])';

  const TRACK_DEFAULT = withAlpha(BG, '99');
  const TRACK_MODAL = withAlpha(BG, 'B3');
  const TRACK_DEPLETED = withAlpha(BG, 'CC');
  const CARD_BG = withAlpha(BG, '80');
  const CHIP_BG = withAlpha(BG, 'CC');

  // Thresholds by remaining % (mirrored for used % when "Show usage consumed" is active)
  const tiers = [
    {
      remaining: [95, 100],
      used: [0, 5],
      accent: CYAN,
      fillStart: withAlpha(CYAN, '14'),
      fillEnd: withAlpha(CYAN, '2E'),
      modalFillStart: withAlpha(CYAN, '24'),
      modalFillEnd: withAlpha(CYAN, '4D'),
      border: withAlpha(CYAN, '40'),
      borderHover: withAlpha(CYAN, '73'),
      cardBorder: withAlpha(CYAN, '38'),
      track: TRACK_DEFAULT,
      modalTrack: TRACK_MODAL,
      tick: withAlpha(CYAN, '80'),
      label: UI_FG_LIGHT,
    },
    {
      remaining: [70, 94],
      used: [6, 30],
      accent: GREEN,
      fillStart: withAlpha(GREEN, '14'),
      fillEnd: withAlpha(GREEN, '2E'),
      modalFillStart: withAlpha(GREEN, '24'),
      modalFillEnd: withAlpha(GREEN, '4D'),
      border: withAlpha(GREEN, '40'),
      borderHover: withAlpha(GREEN, '73'),
      cardBorder: withAlpha(GREEN, '38'),
      track: TRACK_DEFAULT,
      modalTrack: TRACK_MODAL,
      tick: withAlpha(GREEN, '80'),
      label: UI_FG_LIGHT,
    },
    {
      remaining: [50, 69],
      used: [31, 50],
      accent: YELLOW,
      fillStart: withAlpha(YELLOW, '14'),
      fillEnd: withAlpha(YELLOW, '2B'),
      modalFillStart: withAlpha(YELLOW, '24'),
      modalFillEnd: withAlpha(YELLOW, '4A'),
      border: withAlpha(YELLOW, '40'),
      borderHover: withAlpha(YELLOW, '73'),
      cardBorder: withAlpha(YELLOW, '38'),
      track: TRACK_DEFAULT,
      modalTrack: TRACK_MODAL,
      tick: withAlpha(YELLOW, '80'),
      label: UI_FG_LIGHT,
    },
    {
      remaining: [25, 49],
      used: [51, 75],
      accent: ORANGE,
      fillStart: withAlpha(ORANGE, '17'),
      fillEnd: withAlpha(ORANGE, '33'),
      modalFillStart: withAlpha(ORANGE, '29'),
      modalFillEnd: withAlpha(ORANGE, '54'),
      border: withAlpha(ORANGE, '4D'),
      borderHover: withAlpha(ORANGE, '80'),
      cardBorder: withAlpha(ORANGE, '40'),
      track: TRACK_DEFAULT,
      modalTrack: TRACK_MODAL,
      tick: withAlpha(ORANGE, '8C'),
      label: UI_FG_LIGHT,
    },
    {
      remaining: [1, 24],
      used: [76, 99],
      accent: ANSI_BRIGHT_RED,
      fillStart: withAlpha(RED, '1C'),
      fillEnd: withAlpha(RED, '38'),
      modalFillStart: withAlpha(RED, '2E'),
      modalFillEnd: withAlpha(RED, '5C'),
      border: withAlpha(RED, '59'),
      borderHover: withAlpha(RED, '8C'),
      cardBorder: withAlpha(RED, '4D'),
      track: TRACK_DEFAULT,
      modalTrack: TRACK_MODAL,
      tick: withAlpha(RED, '99'),
      label: UI_FG_LIGHT,
    },
    {
      remaining: [0, 0],
      used: [100, 100],
      accent: PURPLE,
      fillStart: withAlpha(PURPLE, '14'),
      fillEnd: withAlpha(PURPLE, '26'),
      modalFillStart: withAlpha(PURPLE, '1F'),
      modalFillEnd: withAlpha(PURPLE, '38'),
      border: withAlpha(PURPLE, '59'),
      borderHover: withAlpha(PURPLE, '8C'),
      cardBorder: withAlpha(PURPLE, '4D'),
      track: TRACK_DEPLETED,
      modalTrack: TRACK_DEPLETED,
      tick: withAlpha(PURPLE, '80'),
      label: UI_FG_MUTED,
    },
  ];

  const defaultTier = tiers[0];
  const lines = [
    `${PILL},`,
    `${MODAL_BAR},`,
    `${MODAL_CARD} {`,
    `  --breu-limit-accent: ${defaultTier.accent};`,
    `  --breu-limit-fill-start: ${defaultTier.fillStart};`,
    `  --breu-limit-fill-end: ${defaultTier.fillEnd};`,
    `  --breu-limit-modal-fill-start: ${defaultTier.modalFillStart};`,
    `  --breu-limit-modal-fill-end: ${defaultTier.modalFillEnd};`,
    `  --breu-limit-border: ${defaultTier.border};`,
    `  --breu-limit-border-hover: ${defaultTier.borderHover};`,
    `  --breu-limit-card-border: ${defaultTier.cardBorder};`,
    `  --breu-limit-track: ${defaultTier.track};`,
    `  --breu-limit-modal-track: ${defaultTier.modalTrack};`,
    `  --breu-limit-tick: ${defaultTier.tick};`,
    `  --breu-limit-label: ${defaultTier.label};`,
    '}',
    '',
    `${PILL} {`,
    '  border: 1px solid var(--breu-limit-border) !important;',
    '  transition: border-color 150ms ease, color 150ms ease;',
    '}',
    '',
    `${PILL}:is(:hover, :active, [data-popup-open]) {`,
    '  background-color: transparent !important;',
    '  border-color: var(--breu-limit-border-hover) !important;',
    '}',
    '',
    `${PILL} > span[aria-hidden="true"] {`,
    '  background-color: var(--breu-limit-track) !important;',
    '  transition: filter 150ms ease;',
    '}',
    '',
    `${PILL}:is(:hover, [data-popup-open]) > span[aria-hidden="true"] {`,
    '  filter: brightness(1.18);',
    '}',
    '',
    `${PILL} > span[aria-hidden="true"] > span[style*="width:"] {`,
    '  background-color: transparent !important;',
    '  background-image: linear-gradient(90deg, var(--breu-limit-fill-start) 0%, var(--breu-limit-fill-end) 100%) !important;',
    '}',
    '',
    `${PILL} > span[aria-hidden="true"] > span[style*="inset-inline-start"] {`,
    '  border-color: var(--breu-limit-tick) !important;',
    '}',
    '',
    `${PILL} > span:nth-child(2) {`,
    '  color: var(--breu-limit-label) !important;',
    '}',
    '',
    `${PILL}:is(:hover, [data-popup-open]) > span:nth-child(2) {`,
    `  color: ${FG} !important;`,
    '}',
    '',
    `${PILL} > span:last-child {`,
    '  color: var(--breu-limit-accent) !important;',
    '}',
    '',
    `${MODAL_CARD} {`,
    `  background-color: ${CARD_BG} !important;`,
    '  border-color: var(--breu-limit-card-border) !important;',
    '  transition: border-color 150ms ease;',
    '}',
    '',
    `${MODAL_CARD} > div:first-child > span > span:first-child {`,
    '  color: var(--breu-limit-accent) !important;',
    '}',
    '',
    `${MODAL_BAR} {`,
    '  --muted: var(--breu-limit-modal-track);',
    '  --color-muted: var(--breu-limit-modal-track);',
    '  box-shadow: inset 0 0 0 1px var(--breu-limit-border) !important;',
    '  transition: box-shadow 150ms ease;',
    '}',
    '',
    `${MODAL_BAR}:is(:hover, :active, [data-popup-open]) {`,
    '  box-shadow: inset 0 0 0 1px var(--breu-limit-border-hover) !important;',
    '}',
    '',
    `${MODAL_BAR} > div[aria-hidden="true"] {`,
    '  transition: filter 150ms ease;',
    '}',
    '',
    `${MODAL_BAR}:is(:hover, [data-popup-open]) > div[aria-hidden="true"] {`,
    '  filter: brightness(1.15);',
    '}',
    '',
    `${MODAL_BAR} ${MODAL_FILL_CHAIN} > div:first-child {`,
    '  opacity: 1 !important;',
    '  background-color: transparent !important;',
    '  background-image: linear-gradient(90deg, var(--breu-limit-modal-fill-start) 0%, var(--breu-limit-modal-fill-end) 100%) !important;',
    '}',
    '',
    `${MODAL_BAR} > div[aria-hidden="true"] > div[aria-hidden="true"]:nth-child(2),`,
    `${MODAL_BAR} ${MODAL_FILL_CHAIN} > div[aria-hidden="true"]:nth-child(2) {`,
    '  opacity: 0.28 !important;',
    '  background-image: repeating-linear-gradient(135deg, transparent 0 1px, var(--breu-limit-accent) 1px 2px, transparent 2px 50%) !important;',
    '}',
    '',
    `${MODAL_BAR} > div[aria-hidden="true"] > span[style*="left:"] > span > span {`,
    '  background-color: var(--breu-limit-accent) !important;',
    '}',
    '',
    `${MODAL_BAR} > div:not([aria-hidden="true"]) > span[class*="bg-background"] {`,
    `  background-color: ${CHIP_BG} !important;`,
    '  border: 1px solid var(--breu-limit-border) !important;',
    `  color: ${FG} !important;`,
    '}',
  ];

  for (const tier of tiers) {
    const remMatch = buildWidthRangeSelector(tier.remaining[0], tier.remaining[1]);
    const usedMatch = buildWidthRangeSelector(tier.used[0], tier.used[1]);
    lines.push(
      '',
      `${PILL_SCOPE}${MODE_REMAINING}:has(> span[aria-hidden="true"] > span:is(${remMatch})),`,
      `${PILL_SCOPE}${MODE_USED}:has(> span[aria-hidden="true"] > span:is(${usedMatch})),`,
      `${MODAL_BAR_SCOPE}${MODE_REMAINING}:has(${MODAL_FILL_CHAIN}:is(${remMatch})),`,
      `${MODAL_BAR_SCOPE}${MODE_USED}:has(${MODAL_FILL_CHAIN}:is(${usedMatch})),`,
      `${MODAL_CARD_SCOPE}:has(${MODAL_SINGLE_BAR}${MODE_REMAINING} ${MODAL_FILL_CHAIN}:is(${remMatch})),`,
      `${MODAL_CARD_SCOPE}:has(${MODAL_SINGLE_BAR}${MODE_USED} ${MODAL_FILL_CHAIN}:is(${usedMatch})) {`,
      `  --breu-limit-accent: ${tier.accent};`,
      `  --breu-limit-fill-start: ${tier.fillStart};`,
      `  --breu-limit-fill-end: ${tier.fillEnd};`,
      `  --breu-limit-modal-fill-start: ${tier.modalFillStart};`,
      `  --breu-limit-modal-fill-end: ${tier.modalFillEnd};`,
      `  --breu-limit-border: ${tier.border};`,
      `  --breu-limit-border-hover: ${tier.borderHover};`,
      `  --breu-limit-card-border: ${tier.cardBorder};`,
      `  --breu-limit-track: ${tier.track};`,
      `  --breu-limit-modal-track: ${tier.modalTrack};`,
      `  --breu-limit-tick: ${tier.tick};`,
      `  --breu-limit-label: ${tier.label};`,
      '}',
    );
  }

  return lines;
}

// Build attribute selector list matching max(N%, ...) inline widths in [min..max]
function buildMeterWidthRangeSelector(min, max) {
  const selectors = [];
  for (let pct = min; pct <= max; pct += 1) {
    selectors.push(`[style*="max(${pct}%,"]`);
  }
  return selectors.join(', ');
}

// Build CSS rules for a compact thread-details meter block (Context, CPU, Memory, Disk)
function buildMeterBarCss(blockId, varPrefix, tierRanges, palette) {
  const {
    CYAN, GREEN, ORANGE, RED, YELLOW, ANSI_BRIGHT_RED, UI_FG_LIGHT,
  } = palette;

  const ROW_SCOPE = `html.dark [data-thread-details-block-id="${blockId}"] [tabindex="0"]`;
  const ROW = `${ROW_SCOPE}:has(> span:nth-child(3))`;
  const BAR_MATCH = '> span:nth-child(2) > span[style*="width:"]';

  const tierStyles = [
    { bar: CYAN, accent: CYAN, track: withAlpha(CYAN, '24'), glow: withAlpha(CYAN, '59') },
    { bar: GREEN, accent: GREEN, track: withAlpha(GREEN, '24'), glow: withAlpha(GREEN, '59') },
    { bar: YELLOW, accent: YELLOW, track: withAlpha(YELLOW, '24'), glow: withAlpha(YELLOW, '59') },
    { bar: ORANGE, accent: ORANGE, track: withAlpha(ORANGE, '26'), glow: withAlpha(ORANGE, '66') },
    { bar: RED, accent: ANSI_BRIGHT_RED, track: withAlpha(RED, '2B'), glow: withAlpha(RED, '66') },
  ];

  const tiers = tierRanges.map((range, idx) => ({ range, ...tierStyles[idx] }));
  const defaultTier = tiers[0];

  const lines = [
    `${ROW} {`,
    `  --breu-${varPrefix}-bar: ${defaultTier.bar};`,
    `  --breu-${varPrefix}-accent: ${defaultTier.accent};`,
    `  --breu-${varPrefix}-track: ${defaultTier.track};`,
    `  --breu-${varPrefix}-glow: ${defaultTier.glow};`,
    '}',
    '',
    `${ROW} > span:nth-child(2) {`,
    `  background-color: var(--breu-${varPrefix}-track) !important;`,
    '}',
    '',
    `${ROW} ${BAR_MATCH} {`,
    `  background-color: var(--breu-${varPrefix}-bar) !important;`,
    `  box-shadow: 0 0 8px var(--breu-${varPrefix}-glow) !important;`,
    '}',
    '',
    `${ROW} > span:nth-child(2) > span[style*="left:"] {`,
    `  background-color: ${withAlpha(UI_FG_LIGHT, 'B3')} !important;`,
    '}',
    '',
    `${ROW} > span:nth-child(3) {`,
    `  color: var(--breu-${varPrefix}-accent) !important;`,
    '}',
  ];

  // First tier (including 0% when no fill bar is rendered) inherits the base cyan defaults
  for (const tier of tiers.slice(1)) {
    const match = buildMeterWidthRangeSelector(tier.range[0], tier.range[1]);
    lines.push(
      '',
      `${ROW_SCOPE}:has(> span:nth-child(3)):has(> span:nth-child(2) > span:is(${match})) {`,
      `  --breu-${varPrefix}-bar: ${tier.bar};`,
      `  --breu-${varPrefix}-accent: ${tier.accent};`,
      `  --breu-${varPrefix}-track: ${tier.track};`,
      `  --breu-${varPrefix}-glow: ${tier.glow};`,
      '}',
    );
  }

  return lines;
}

async function build() {
  console.log('Building Breu T3 Code theme...');

  // Read YAML source
  const yamlContent = await fs.promises.readFile(SRC_FILE, 'utf-8');
  const theme = yaml.load(yamlContent);

  if (!fs.existsSync(THEME_DIR)) {
    fs.mkdirSync(THEME_DIR, { recursive: true });
  }

  // Named palette from breu.base
  const [BG, FG, , COMMENT, CYAN, GREEN, ORANGE, PINK, PURPLE, RED, YELLOW, BLUE] = theme.breu.base;

  // Named ANSI colors from breu.ansi
  const [, , , , , , , , , ANSI_BRIGHT_RED] = theme.breu.ansi;

  // Named UI colors from breu.ui
  const [
    UI_BORDER, UI_BG_BADGE, UI_BG_BUTTON, UI_BG_INPUT,
    UI_BG_LIGHT, UI_BG_LIGHTER, UI_FG_BRIGHT, UI_FG_LIGHT, UI_FG_MUTED,
    UI_FG_DIM, UI_SELECTION, , UI_LIST_FOCUS, UI_LIST_HOVER,
    , , , LIGHT_BLUE,
  ] = theme.breu.ui;

  // Named alpha colors from breu.alpha
  const [
    , , ORANGE_25, UI_SELECTION_50,
    , , , , , UI_SCROLL_50, UI_SCROLL_HOVER_50,
  ] = theme.breu.alpha;

  // Pure black and translucent black surfaces layered over transparent chrome
  const BG_TRANSPARENT = withAlpha(BG, '00');
  const BG_GLASS_BACKDROP = withAlpha(BG, '2E');
  const BG_GLASS_MODAL = withAlpha(BG, '4D');
  const BG_GLASS_POPUP = withAlpha(BG, '73');
  const BG_GLASS_MEDIUM = withAlpha(BG, '80');
  const BG_GLASS_BAR = withAlpha(BG, '99');
  const BG_GLASS_HEAVY = withAlpha(BG, 'CC');
  const BORDER_TRANSLUCENT = withAlpha(UI_BG_LIGHTER, '99');
  const GLASS_BORDER = withAlpha(UI_FG_BRIGHT, '1A');
  const GLASS_SHEEN_TOP = withAlpha(UI_FG_BRIGHT, '12');
  const GLASS_SHEEN_BOTTOM = withAlpha(UI_FG_BRIGHT, '05');
  const GLASS_RIM_HIGHLIGHT = withAlpha(UI_FG_BRIGHT, '1F');
  const GLASS_SHADOW_MODAL = withAlpha(BG, 'B3');
  const GLASS_SHADOW_POPUP = withAlpha(BG, 'A6');
  const SIDEBAR_BORDER_TRANSLUCENT = withAlpha(UI_BORDER, '99');

  const syntaxOverrideLines = buildSyntaxOverrideCss({
    FG, COMMENT, CYAN, GREEN, ORANGE, PINK, PURPLE, RED, YELLOW,
  });

  const usageLimitLines = buildUsageLimitCss({
    BG, FG, CYAN, GREEN, ORANGE, PURPLE, RED, YELLOW,
    ANSI_BRIGHT_RED, UI_FG_LIGHT, UI_FG_MUTED,
  });

  const meterPalette = {
    CYAN, GREEN, ORANGE, RED, YELLOW, ANSI_BRIGHT_RED, UI_FG_LIGHT,
  };

  // Context window calibrated to 1M tokens: <100k, 100-199k, 200-299k, 300-499k, 500k+
  const contextBarLines = buildMeterBarCss(
    'context',
    'ctx',
    [[0, 9], [10, 19], [20, 29], [30, 49], [50, 100]],
    meterPalette,
  );

  // Machine load (CPU, Memory, Disk): 0-19%, 20-39%, 40-59%, 60-79%, 80-100%
  const machineLoadBarLines = buildMeterBarCss(
    'machineLoad',
    'load',
    [[0, 19], [20, 39], [40, 59], [60, 79], [80, 100]],
    meterPalette,
  );

  // Custom CSS for transparent background, glass modals, and Breu syntax colors
  const css = [
    'html.dark,',
    'html.dark body,',
    'html.dark [data-settings-page-scroll] {',
    '  background-color: transparent !important;',
    '}',
    '',
    'html.dark [data-workspace-area="conversation"] {',
    '  background: var(--theme-background-image, transparent) center / cover no-repeat !important;',
    '}',
    '',
    'html.dark [data-slot="sidebar"],',
    'html.dark [data-slot="sidebar-inner"] {',
    `  background-color: ${BG_GLASS_MEDIUM} !important;`,
    '  -webkit-backdrop-filter: blur(18px) saturate(1.15);',
    '  backdrop-filter: blur(18px) saturate(1.15);',
    '}',
    '',
    'html.dark [data-chat-header] {',
    `  background-color: ${BG_GLASS_BAR} !important;`,
    '  -webkit-backdrop-filter: blur(16px) saturate(1.15);',
    '  backdrop-filter: blur(16px) saturate(1.15);',
    '}',
    '',
    'html.dark [data-slot="composer-host"] {',
    `  background-color: ${BG_GLASS_MODAL} !important;`,
    `  background-image: linear-gradient(180deg, ${GLASS_SHEEN_TOP} 0%, ${GLASS_SHEEN_BOTTOM} 100%) !important;`,
    '  -webkit-backdrop-filter: blur(12px) saturate(1.35) brightness(1.08) !important;',
    '  backdrop-filter: blur(12px) saturate(1.35) brightness(1.08) !important;',
    `  border-color: ${GLASS_BORDER} !important;`,
    `  box-shadow: inset 0 1px 0 0 ${GLASS_RIM_HIGHLIGHT}, 0 16px 40px ${GLASS_SHADOW_POPUP} !important;`,
    '}',
    '',
    'html.dark [data-user-message-bubble],',
    'html.dark [data-thread-details-card],',
    'html.dark [data-thread-terminal-drawer] {',
    `  background-color: ${BG_GLASS_HEAVY} !important;`,
    '  -webkit-backdrop-filter: blur(16px) saturate(1.12);',
    '  backdrop-filter: blur(16px) saturate(1.12);',
    `  border-color: ${BORDER_TRANSLUCENT} !important;`,
    '}',
    '',
    ...usageLimitLines,
    '',
    ...contextBarLines,
    '',
    ...machineLoadBarLines,
    '',
    'html.dark .chat-markdown-codeblock {',
    `  background-color: ${BG} !important;`,
    `  color: ${FG} !important;`,
    `  border-color: ${SIDEBAR_BORDER_TRANSLUCENT} !important;`,
    '}',
    '',
    'html.dark .chat-markdown-codeblock ::selection {',
    `  background-color: ${UI_SELECTION} !important;`,
    '}',
    '',
    'html.dark .chat-markdown :not(pre) > code {',
    `  color: ${CYAN} !important;`,
    `  background-color: ${withAlpha(UI_BG_BADGE, '99')} !important;`,
    `  border-color: ${BORDER_TRANSLUCENT} !important;`,
    '}',
    '',
    ...syntaxOverrideLines,
    '',
    'html.dark [data-slot="dialog-backdrop"],',
    'html.dark [data-slot="alert-dialog-backdrop"],',
    'html.dark [data-slot="sheet-backdrop"],',
    'html.dark [data-slot="drawer-backdrop"],',
    'html.dark [data-slot="command-dialog-backdrop"] {',
    `  background-color: ${BG_GLASS_BACKDROP} !important;`,
    '  -webkit-backdrop-filter: blur(4px) !important;',
    '  backdrop-filter: blur(4px) !important;',
    '}',
    '',
    'html.dark [data-slot="dialog-popup"],',
    'html.dark [data-slot="alert-dialog-popup"],',
    'html.dark [data-slot="sheet-popup"],',
    'html.dark [data-slot="drawer-popup"],',
    'html.dark [data-slot="command-dialog-popup"],',
    'html.dark [data-slot="command-overlay-popup"] {',
    `  background-color: ${BG_GLASS_MODAL} !important;`,
    `  background-image: linear-gradient(180deg, ${GLASS_SHEEN_TOP} 0%, ${GLASS_SHEEN_BOTTOM} 100%) !important;`,
    '  -webkit-backdrop-filter: blur(12px) saturate(1.35) brightness(1.08) !important;',
    '  backdrop-filter: blur(12px) saturate(1.35) brightness(1.08) !important;',
    `  border-color: ${GLASS_BORDER} !important;`,
    `  box-shadow: inset 0 1px 0 0 ${GLASS_RIM_HIGHLIGHT}, 0 24px 64px ${GLASS_SHADOW_MODAL} !important;`,
    '}',
    '',
    'html.dark [data-slot="popover-popup"],',
    'html.dark [data-slot="preview-card-popup"],',
    'html.dark [data-slot="menu-popup"],',
    'html.dark [data-slot="context-menu-popup"],',
    'html.dark [data-slot="select-popup"],',
    'html.dark [data-slot="combobox-popup"],',
    'html.dark [data-slot="autocomplete-popup"],',
    'html.dark [data-slot="tooltip-popup"],',
    'html.dark [data-slot="toast"],',
    'html.dark [data-slot="toast-root"],',
    'html.dark [data-slot="toast-popup"],',
    'html.dark [data-sonner-toast] {',
    `  background-color: ${BG_GLASS_POPUP} !important;`,
    `  background-image: linear-gradient(180deg, ${GLASS_SHEEN_TOP} 0%, ${GLASS_SHEEN_BOTTOM} 100%) !important;`,
    '  -webkit-backdrop-filter: blur(12px) saturate(1.3) brightness(1.05) !important;',
    '  backdrop-filter: blur(12px) saturate(1.3) brightness(1.05) !important;',
    `  border-color: ${GLASS_BORDER} !important;`,
    `  box-shadow: inset 0 1px 0 0 ${GLASS_RIM_HIGHLIGHT}, 0 16px 40px ${GLASS_SHADOW_POPUP} !important;`,
    '}',
    '',
    'html.dark [data-slot="scroll-area-thumb"] {',
    `  background-color: ${UI_SCROLL_50} !important;`,
    '}',
    '',
    'html.dark ::-webkit-scrollbar-thumb {',
    `  background-color: ${UI_SCROLL_50};`,
    '}',
    '',
    'html.dark ::-webkit-scrollbar-thumb:hover {',
    `  background-color: ${UI_SCROLL_HOVER_50};`,
    '}',
  ].join('\n');

  // Build T3 Code theme
  const t3CodeTheme = {
    version: 1,
    id: 'breu',
    name: 'Breu',
    appearance: 'dark',
    colors: {
      canvas: BG,
      chrome: BG_TRANSPARENT,
      toolbar: BG_GLASS_BAR,
      toolbarForeground: UI_FG_LIGHT,
      toolbarBorder: SIDEBAR_BORDER_TRANSLUCENT,
      toolbarControl: BG_GLASS_BAR,
      toolbarControlForeground: UI_FG_LIGHT,
      toolbarControlHover: withAlpha(UI_BG_LIGHTER, '99'),
      surface: BG,
      surfaceRaised: BG,
      surfaceOverlay: BG_GLASS_POPUP,
      text: FG,
      textMuted: UI_FG_MUTED,
      border: BORDER_TRANSLUCENT,
      input: withAlpha(UI_BG_LIGHTER, 'CC'),
      focus: CYAN,
      accent: BLUE,
      accentForeground: UI_FG_BRIGHT,
      secondary: BG_GLASS_BAR,
      secondaryForeground: UI_FG_LIGHT,
      muted: BG_GLASS_MEDIUM,
      mutedForeground: UI_FG_MUTED,
      placeholder: UI_FG_DIM,
      secondaryLabel: UI_FG_MUTED,
      iconMuted: UI_FG_MUTED,
      error: RED,
      errorForeground: ANSI_BRIGHT_RED,
      errorSurface: withAlpha(RED, '26'),
      warning: ORANGE,
      warningForeground: ORANGE,
      warningSurface: withAlpha(ORANGE, '26'),
      update: CYAN,
      updateForeground: CYAN,
      updateSurface: withAlpha(CYAN, '26'),
      accentSurface: withAlpha(UI_BG_LIGHTER, '80'),
      accentSurfaceForeground: FG,
      messageSurface: BG_GLASS_HEAVY,
      messageForeground: FG,
      messageAction: BLUE,
      messageActionForeground: UI_FG_BRIGHT,
      messageActionHover: LIGHT_BLUE,
      codeBackground: BG,
      codeForeground: FG,
      searchMatchBackground: ORANGE_25,
      searchMatchForeground: FG,
      searchMatchActiveBackground: ORANGE,
      searchMatchActiveForeground: BG,
      sidebar: BG_GLASS_MEDIUM,
      sidebarForeground: UI_FG_LIGHT,
      sidebarMutedForeground: UI_FG_MUTED,
      sidebarControlSurface: BG_GLASS_BAR,
      sidebarRowHover: withAlpha(UI_LIST_HOVER, '73'),
      sidebarRowActive: withAlpha(UI_BG_LIGHTER, '8C'),
      sidebarRowSelected: withAlpha(UI_LIST_FOCUS, '99'),
      sidebarBorder: SIDEBAR_BORDER_TRANSLUCENT,
      // Opaque: T3 Code replaces a transparent terminal background with its own #0E1218
      terminalBackground: BG,
      terminalForeground: FG,
      terminalCursor: CYAN,
      terminalSelection: UI_SELECTION_50,
      terminalScrollbar: UI_SCROLL_50,
      terminalScrollbarHover: UI_SCROLL_HOVER_50,
    },
    syntax: {
      dark: {
        foreground: { color: FG },
        comment: { color: COMMENT },
        'comment.doc': { color: COMMENT },
        'keyword.jsdoc': { color: CYAN },
        'type.jsdoc': { color: CYAN, font_style: 'italic' },
        'variable.jsdoc': { color: ORANGE, font_style: 'italic' },
        string: { color: YELLOW },
        'string.escape': { color: PINK },
        'string.regex': { color: FG },
        'string.special': { color: PINK },
        'string.special.symbol': { color: PURPLE },
        number: { color: PURPLE },
        boolean: { color: PURPLE },
        constant: { color: PURPLE },
        'constant.builtin': { color: PURPLE },
        variant: { color: PURPLE },
        keyword: { color: CYAN },
        'keyword.control': { color: CYAN },
        'keyword.declaration': { color: CYAN },
        'keyword.import': { color: CYAN },
        'keyword.operator': { color: CYAN },
        operator: { color: CYAN },
        preproc: { color: CYAN },
        function: { color: GREEN },
        'function.definition': { color: GREEN },
        'function.method': { color: GREEN },
        decorator: { color: GREEN, font_style: 'italic' },
        type: { color: PINK, font_style: 'italic' },
        'type.builtin': { color: PINK, font_style: 'italic' },
        'type.class': { color: BLUE },
        constructor: { color: BLUE },
        enum: { color: PINK, font_style: 'italic' },
        variable: { color: FG },
        'variable.parameter': { color: ORANGE, font_style: 'italic' },
        'variable.special': { color: PURPLE, font_style: 'italic' },
        property: { color: CYAN },
        'property.json_key': { color: CYAN },
        'property.css': { color: PINK, font_style: 'italic' },
        punctuation: { color: FG },
        'punctuation.bracket': { color: FG },
        'punctuation.bracket.html': { color: FG },
        'punctuation.bracket.jsx': { color: FG },
        'punctuation.delimiter': { color: FG },
        'punctuation.delimiter.html': { color: FG },
        'punctuation.delimiter.jsx': { color: FG },
        'punctuation.list_marker': { color: CYAN },
        'punctuation.markup': { color: CYAN },
        'punctuation.special': { color: PINK },
        tag: { color: PINK },
        'tag.doctype': { color: PINK },
        'tag.jsx': { color: PINK },
        'tag.component.jsx': { color: BLUE },
        'text.jsx': { color: FG },
        attribute: { color: GREEN, font_style: 'italic' },
        'attribute.jsx': { color: GREEN, font_style: 'italic' },
        selector: { color: PINK },
        'selector.class': { color: GREEN, font_style: 'italic' },
        'selector.id': { color: GREEN, font_style: 'italic' },
        'selector.pseudo': { color: GREEN, font_style: 'italic' },
        label: { color: CYAN },
        namespace: { color: PINK, font_style: 'italic' },
        embedded: { color: FG },
        title: { color: PURPLE, font_weight: 700 },
        emphasis: { color: YELLOW, font_style: 'italic' },
        'emphasis.strong': { color: ORANGE, font_weight: 700 },
        'emphasis.strong.italic': { color: ORANGE, font_style: 'italic', font_weight: 700 },
        link_text: { color: PINK },
        link_uri: { color: CYAN },
        'text.literal': { color: GREEN },
        'markup.strikethrough': { color: COMMENT },
        'diff.plus': { color: GREEN },
        'diff.minus': { color: RED },
        hint: { color: COMMENT },
        predictive: { color: COMMENT, font_style: 'italic' },
        primary: { color: CYAN },
      },
    },
    css,
  };

  // Unused breu.ui entries kept documented in destructuring order
  void UI_BG_BUTTON;
  void UI_BG_INPUT;
  void UI_BG_LIGHT;

  await fs.promises.writeFile(
    OUTPUT_FILE,
    JSON.stringify(t3CodeTheme, null, 2) + '\n',
  );

  console.log(`✓ Built: ${OUTPUT_FILE}`);
}

build().catch(err => {
  console.error('T3 Code build failed:', err);
  process.exit(1);
});
