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
    'html.dark [data-slot="drawer-backdrop"] {',
    `  background-color: ${BG_GLASS_BACKDROP} !important;`,
    '  -webkit-backdrop-filter: blur(4px) !important;',
    '  backdrop-filter: blur(4px) !important;',
    '}',
    '',
    'html.dark [data-slot="dialog-popup"],',
    'html.dark [data-slot="alert-dialog-popup"],',
    'html.dark [data-slot="sheet-popup"],',
    'html.dark [data-slot="drawer-popup"],',
    'html.dark [data-slot="command-dialog-popup"] {',
    `  background-color: ${BG_GLASS_MODAL} !important;`,
    `  background-image: linear-gradient(180deg, ${GLASS_SHEEN_TOP} 0%, ${GLASS_SHEEN_BOTTOM} 100%) !important;`,
    '  -webkit-backdrop-filter: blur(12px) saturate(1.35) brightness(1.08) !important;',
    '  backdrop-filter: blur(12px) saturate(1.35) brightness(1.08) !important;',
    `  border-color: ${GLASS_BORDER} !important;`,
    `  box-shadow: inset 0 1px 0 0 ${GLASS_RIM_HIGHLIGHT}, 0 24px 64px ${GLASS_SHADOW_MODAL} !important;`,
    '}',
    '',
    'html.dark [data-slot="popover-popup"],',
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
      terminalBackground: BG_TRANSPARENT,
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
