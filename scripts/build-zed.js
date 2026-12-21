const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const SRC_FILE = path.join(__dirname, '..', 'src', 'breu.yml');
const THEME_DIR = path.join(__dirname, '..', 'themes');
const OUTPUT_FILE = path.join(THEME_DIR, 'breu-zed.json');
const ZED_EXT_THEMES_DIR = path.join(__dirname, '..', 'zed', 'themes');
const ZED_EXT_OUTPUT_FILE = path.join(ZED_EXT_THEMES_DIR, 'breu.json');

// Append 2-digit uppercase hex alpha to a #RRGGBB color
function withAlpha(hex, alphaHex) {
  return `${hex.slice(0, 7).toUpperCase()}${alphaHex.toUpperCase()}`;
}

// Linearly blend two #RRGGBB colors (weightB in [0, 1])
function mixHex(hexA, hexB, weightB) {
  const a = parseInt(hexA.slice(1, 7), 16);
  const b = parseInt(hexB.slice(1, 7), 16);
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

// Build a Zed syntax highlight entry matching HighlightStyleContent
function syntaxStyle(color, { italic = false, bold = false, background = null } = {}) {
  return {
    color,
    background_color: background,
    font_style: italic ? 'italic' : null,
    font_weight: bold ? 700 : null,
  };
}

async function build() {
  console.log('Building Breu Zed theme...');

  // Read YAML source
  const yamlContent = await fs.promises.readFile(SRC_FILE, 'utf-8');

  // Parse YAML (anchors/aliases resolved automatically)
  const theme = yaml.load(yamlContent);

  // Ensure output directories exist
  if (!fs.existsSync(THEME_DIR)) {
    fs.mkdirSync(THEME_DIR, { recursive: true });
  }
  if (!fs.existsSync(ZED_EXT_THEMES_DIR)) {
    fs.mkdirSync(ZED_EXT_THEMES_DIR, { recursive: true });
  }

  // Named palette from breu.base
  const [BG, FG, , COMMENT, CYAN, GREEN, ORANGE, PINK, PURPLE, RED, YELLOW, BLUE] = theme.breu.base;

  // Named 16 ANSI colors from breu.ansi
  const [
    ANSI_BLACK, ANSI_RED, ANSI_GREEN, ANSI_YELLOW,
    ANSI_BLUE, ANSI_MAGENTA, ANSI_CYAN, ANSI_WHITE,
    ANSI_BRIGHT_BLACK, ANSI_BRIGHT_RED, ANSI_BRIGHT_GREEN, ANSI_BRIGHT_YELLOW,
    ANSI_BRIGHT_BLUE, ANSI_BRIGHT_MAGENTA, ANSI_BRIGHT_CYAN, ANSI_BRIGHT_WHITE,
  ] = theme.breu.ansi;

  // Named UI colors from breu.ui
  const [
    UI_BORDER, , , UI_BG_INPUT,
    , UI_BG_LIGHTER, , UI_FG_LIGHT, UI_FG_MUTED,
    UI_FG_DIM, UI_SELECTION, UI_GUIDE, UI_LIST_FOCUS, UI_LIST_HOVER,
    , LINE_NUMBER, WARNING_GOLD, , BRACKET_2, BRACKET_3,
  ] = theme.breu.ui;

  // Named alpha tokens from breu.alpha
  const [
    , GREEN_20, ORANGE_25, UI_SELECTION_50,
    UI_FG_MUTED_25, UI_FG_MUTED_15, , ,
    UI_SCROLL_ACTIVE_50, UI_SCROLL_50, UI_SCROLL_HOVER_50,
  ] = theme.breu.alpha;

  // Derived surface, transparency, and border tokens (all from breu.yml anchors)
  const TRANSPARENT = withAlpha(BG, '00');
  const SURFACE_ELEVATED = mixHex(BG, UI_BORDER, 0.55);

  const statusBorder = (color) => mixHex(BG, color, 0.45);
  const statusBg = (color) => withAlpha(color, '1A');
  const dimAnsi = (color) => mixHex(BG, color, 0.65);

  // Build shared base style (opaque pure-black #000000 canvas)
  const baseStyle = {
    'background.appearance': 'opaque',

    // Borders
    border: UI_GUIDE,
    'border.variant': UI_BORDER,
    'border.focused': CYAN,
    'border.selected': BLUE,
    'border.transparent': TRANSPARENT,
    'border.disabled': UI_BORDER,

    // Surfaces & Chrome (pure black #000000 canvas)
    background: BG,
    'surface.background': BG,
    'elevated_surface.background': SURFACE_ELEVATED,
    'status_bar.background': BG,
    'title_bar.background': BG,
    'title_bar.inactive_background': BG,
    'toolbar.background': BG,
    'tab_bar.background': BG,
    'tab.inactive_background': BG,
    'tab.active_background': BG,
    'panel.background': BG,
    'panel.focused_border': null,
    'panel.indent_guide': UI_GUIDE,
    'panel.indent_guide_hover': UI_SELECTION,
    'panel.indent_guide_active': UI_FG_DIM,
    'panel.overlay_background': SURFACE_ELEVATED,
    'panel.overlay_hover': UI_LIST_HOVER,
    'pane.focused_border': null,
    'pane_group.border': UI_BORDER,

    // Interactive Elements & Ghost Elements
    'element.background': UI_BG_INPUT,
    'element.hover': UI_LIST_HOVER,
    'element.active': UI_LIST_FOCUS,
    'element.selected': UI_BG_LIGHTER,
    'element.disabled': UI_BORDER,
    'element.selection_background': UI_SELECTION,
    'drop_target.background': withAlpha(CYAN, '26'),
    'drop_target.border': CYAN,
    'ghost_element.background': TRANSPARENT,
    'ghost_element.hover': UI_LIST_HOVER,
    'ghost_element.active': UI_LIST_FOCUS,
    'ghost_element.selected': UI_BG_LIGHTER,
    'ghost_element.disabled': UI_BORDER,

    // Text & Icons
    text: FG,
    'text.muted': UI_FG_MUTED,
    'text.placeholder': UI_FG_DIM,
    'text.disabled': UI_FG_DIM,
    'text.accent': CYAN,
    icon: UI_FG_LIGHT,
    'icon.muted': UI_FG_MUTED,
    'icon.disabled': UI_FG_DIM,
    'icon.placeholder': UI_FG_DIM,
    'icon.accent': CYAN,
    'link_text.hover': CYAN,

    // Search, Scrollbar & Minimap
    'search.match_background': ORANGE_25,
    'search.active_match_background': withAlpha(CYAN, '40'),
    'scrollbar.thumb.background': UI_SCROLL_50,
    'scrollbar.thumb.hover_background': UI_SCROLL_HOVER_50,
    'scrollbar.thumb.active_background': UI_SCROLL_ACTIVE_50,
    'scrollbar.thumb.border': TRANSPARENT,
    'scrollbar.track.background': TRANSPARENT,
    'scrollbar.track.border': UI_BORDER,
    'minimap.thumb.background': UI_SCROLL_50,
    'minimap.thumb.hover_background': UI_SCROLL_HOVER_50,
    'minimap.thumb.active_background': UI_SCROLL_ACTIVE_50,
    'minimap.thumb.border': TRANSPARENT,

    // Editor & Debugger
    'editor.foreground': FG,
    'editor.background': BG,
    'editor.gutter.background': BG,
    'editor.subheader.background': SURFACE_ELEVATED,
    'editor.active_line.background': BG,
    'editor.highlighted_line.background': withAlpha(UI_BG_LIGHTER, '80'),
    'editor.debugger_active_line.background': GREEN_20,
    'debugger.accent': RED,
    'editor.line_number': LINE_NUMBER,
    'editor.active_line_number': UI_FG_LIGHT,
    'editor.hover_line_number': UI_FG_MUTED,
    'editor.code_lens.foreground': UI_FG_DIM,
    'editor.invisible': UI_GUIDE,
    'editor.wrap_guide': UI_FG_MUTED_15,
    'editor.active_wrap_guide': UI_FG_MUTED_25,
    'editor.indent_guide': UI_GUIDE,
    'editor.indent_guide_active': UI_FG_DIM,
    'editor.document_highlight.read_background': UI_SELECTION_50,
    'editor.document_highlight.write_background': UI_FG_MUTED_25,
    'editor.document_highlight.bracket_background': UI_SELECTION_50,
    'editor.diff_hunk.added.background': withAlpha(GREEN, '1F'),
    'editor.diff_hunk.added.hollow_background': withAlpha(GREEN, '12'),
    'editor.diff_hunk.added.hollow_border': withAlpha(GREEN, '80'),
    'editor.diff_hunk.deleted.background': withAlpha(RED, '1F'),
    'editor.diff_hunk.deleted.hollow_background': withAlpha(RED, '12'),
    'editor.diff_hunk.deleted.hollow_border': withAlpha(RED, '80'),

    // Integrated Terminal (16 ANSI + dim variants)
    'terminal.background': BG,
    'terminal.foreground': FG,
    'terminal.ansi.background': BG,
    'terminal.bright_foreground': ANSI_BRIGHT_WHITE,
    'terminal.dim_foreground': UI_FG_MUTED,
    'terminal.ansi.black': ANSI_BLACK,
    'terminal.ansi.bright_black': ANSI_BRIGHT_BLACK,
    'terminal.ansi.dim_black': dimAnsi(ANSI_BLACK),
    'terminal.ansi.red': ANSI_RED,
    'terminal.ansi.bright_red': ANSI_BRIGHT_RED,
    'terminal.ansi.dim_red': dimAnsi(ANSI_RED),
    'terminal.ansi.green': ANSI_GREEN,
    'terminal.ansi.bright_green': ANSI_BRIGHT_GREEN,
    'terminal.ansi.dim_green': dimAnsi(ANSI_GREEN),
    'terminal.ansi.yellow': ANSI_YELLOW,
    'terminal.ansi.bright_yellow': ANSI_BRIGHT_YELLOW,
    'terminal.ansi.dim_yellow': dimAnsi(ANSI_YELLOW),
    'terminal.ansi.blue': ANSI_BLUE,
    'terminal.ansi.bright_blue': ANSI_BRIGHT_BLUE,
    'terminal.ansi.dim_blue': dimAnsi(ANSI_BLUE),
    'terminal.ansi.magenta': ANSI_MAGENTA,
    'terminal.ansi.bright_magenta': ANSI_BRIGHT_MAGENTA,
    'terminal.ansi.dim_magenta': dimAnsi(ANSI_MAGENTA),
    'terminal.ansi.cyan': ANSI_CYAN,
    'terminal.ansi.bright_cyan': ANSI_BRIGHT_CYAN,
    'terminal.ansi.dim_cyan': dimAnsi(ANSI_CYAN),
    'terminal.ansi.white': ANSI_WHITE,
    'terminal.ansi.bright_white': ANSI_BRIGHT_WHITE,
    'terminal.ansi.dim_white': dimAnsi(ANSI_WHITE),

    // Version Control (Git gutter, file tree, inline diffs, merge conflicts)
    'version_control.added': GREEN,
    'version_control.modified': ORANGE,
    'version_control.deleted': RED,
    'version_control.renamed': CYAN,
    'version_control.conflict': PINK,
    'version_control.ignored': UI_FG_DIM,
    'version_control.word_added': withAlpha(GREEN, '40'),
    'version_control.word_deleted': withAlpha(RED, '40'),
    'version_control.conflict_marker.ours': withAlpha(GREEN, '26'),
    'version_control.conflict_marker.theirs': withAlpha(BLUE, '26'),

    // Diagnostics & Semantic Status Colors
    conflict: ORANGE,
    'conflict.background': statusBg(ORANGE),
    'conflict.border': statusBorder(ORANGE),
    created: GREEN,
    'created.background': statusBg(GREEN),
    'created.border': statusBorder(GREEN),
    deleted: RED,
    'deleted.background': statusBg(RED),
    'deleted.border': statusBorder(RED),
    error: RED,
    'error.background': statusBg(RED),
    'error.border': statusBorder(RED),
    hidden: UI_FG_DIM,
    'hidden.background': statusBg(UI_FG_DIM),
    'hidden.border': UI_BORDER,
    hint: COMMENT,
    'hint.background': statusBg(COMMENT),
    'hint.border': statusBorder(COMMENT),
    ignored: UI_FG_DIM,
    'ignored.background': statusBg(UI_FG_DIM),
    'ignored.border': UI_BORDER,
    info: BLUE,
    'info.background': statusBg(BLUE),
    'info.border': statusBorder(BLUE),
    modified: ORANGE,
    'modified.background': statusBg(ORANGE),
    'modified.border': statusBorder(ORANGE),
    predictive: COMMENT,
    'predictive.background': statusBg(COMMENT),
    'predictive.border': statusBorder(COMMENT),
    renamed: CYAN,
    'renamed.background': statusBg(CYAN),
    'renamed.border': statusBorder(CYAN),
    success: GREEN,
    'success.background': statusBg(GREEN),
    'success.border': statusBorder(GREEN),
    unreachable: UI_FG_MUTED,
    'unreachable.background': statusBg(UI_FG_MUTED),
    'unreachable.border': UI_GUIDE,
    warning: WARNING_GOLD,
    'warning.background': statusBg(WARNING_GOLD),
    'warning.border': statusBorder(WARNING_GOLD),

    // Vim & Helix Mode Indicators
    'vim.normal.background': BLUE,
    'vim.normal.foreground': BG,
    'vim.insert.background': GREEN,
    'vim.insert.foreground': BG,
    'vim.replace.background': RED,
    'vim.replace.foreground': BG,
    'vim.visual.background': PURPLE,
    'vim.visual.foreground': BG,
    'vim.visual_line.background': PURPLE,
    'vim.visual_line.foreground': BG,
    'vim.visual_block.background': PINK,
    'vim.visual_block.foreground': BG,
    'vim.yank.background': ORANGE_25,
    'vim.helix_normal.background': BLUE,
    'vim.helix_normal.foreground': BG,
    'vim.helix_select.background': PURPLE,
    'vim.helix_select.foreground': BG,
    'vim.helix_jump_label.foreground': YELLOW,

    // Rainbow Bracket Accents (first 3 match VS Code editorBracketHighlight)
    accents: [BLUE, BRACKET_2, BRACKET_3, CYAN, GREEN, ORANGE, PINK, PURPLE],

    // Players (index 0 = local cursor & selection; 1-7 = collaborators)
    players: [
      {
        cursor: CYAN,
        background: CYAN,
        selection: UI_SELECTION_50,
      },
      {
        cursor: BLUE,
        background: BLUE,
        selection: withAlpha(BLUE, '3D'),
      },
      {
        cursor: PINK,
        background: PINK,
        selection: withAlpha(PINK, '3D'),
      },
      {
        cursor: GREEN,
        background: GREEN,
        selection: withAlpha(GREEN, '3D'),
      },
      {
        cursor: PURPLE,
        background: PURPLE,
        selection: withAlpha(PURPLE, '3D'),
      },
      {
        cursor: ORANGE,
        background: ORANGE,
        selection: withAlpha(ORANGE, '3D'),
      },
      {
        cursor: YELLOW,
        background: YELLOW,
        selection: withAlpha(YELLOW, '3D'),
      },
      {
        cursor: RED,
        background: RED,
        selection: withAlpha(RED, '3D'),
      },
    ],

    // Tree-sitter Syntax Highlighting (aligned with src/breu.yml)
    syntax: {
      attribute: syntaxStyle(GREEN, { italic: true }),
      boolean: syntaxStyle(PURPLE),
      comment: syntaxStyle(COMMENT),
      'comment.doc': syntaxStyle(COMMENT),
      constant: syntaxStyle(PURPLE),
      'constant.builtin': syntaxStyle(PURPLE),
      constructor: syntaxStyle(BLUE),
      'diff.minus': syntaxStyle(RED),
      'diff.plus': syntaxStyle(GREEN),
      embedded: syntaxStyle(FG),
      emphasis: syntaxStyle(YELLOW, { italic: true }),
      'emphasis.strong': syntaxStyle(ORANGE, { bold: true }),
      enum: syntaxStyle(PINK, { italic: true }),
      function: syntaxStyle(GREEN),
      'function.builtin': syntaxStyle(GREEN),
      'function.method': syntaxStyle(GREEN),
      hint: syntaxStyle(COMMENT),
      keyword: syntaxStyle(CYAN),
      label: syntaxStyle(CYAN),
      link_text: syntaxStyle(PINK),
      link_uri: syntaxStyle(CYAN),
      namespace: syntaxStyle(BLUE),
      number: syntaxStyle(PURPLE),
      operator: syntaxStyle(CYAN),
      predictive: syntaxStyle(COMMENT, { italic: true }),
      preproc: syntaxStyle(CYAN),
      primary: syntaxStyle(FG),
      property: syntaxStyle(CYAN),
      punctuation: syntaxStyle(FG),
      'punctuation.bracket': syntaxStyle(FG),
      'punctuation.delimiter': syntaxStyle(PINK),
      'punctuation.list_marker': syntaxStyle(CYAN),
      'punctuation.markup': syntaxStyle(PURPLE),
      'punctuation.special': syntaxStyle(PINK),
      selector: syntaxStyle(PINK),
      'selector.pseudo': syntaxStyle(GREEN, { italic: true }),
      string: syntaxStyle(YELLOW),
      'string.escape': syntaxStyle(PINK),
      'string.regex': syntaxStyle(FG),
      'string.special': syntaxStyle(ORANGE),
      'string.special.symbol': syntaxStyle(PURPLE),
      tag: syntaxStyle(PINK),
      'tag.doctype': syntaxStyle(PINK),
      'text.literal': syntaxStyle(GREEN),
      title: syntaxStyle(PURPLE, { bold: true }),
      type: syntaxStyle(PINK, { italic: true }),
      'type.builtin': syntaxStyle(PINK, { italic: true }),
      'type.class': syntaxStyle(BLUE),
      'type.interface': syntaxStyle(PINK, { italic: true }),
      variable: syntaxStyle(FG),
      'variable.parameter': syntaxStyle(ORANGE, { italic: true }),
      'variable.special': syntaxStyle(PURPLE, { italic: true }),
      variant: syntaxStyle(PURPLE),
    },
  };

  // Build translucent surface overrides (title_bar and status_bar paint directly
  // on the OS window outside `background`, so they share the same window alpha;
  // child panes stay transparent to avoid double-darkening while popups stay legible)
  const buildTranslucentStyle = (appearance, windowAlphaHex) => {
    const windowBg = withAlpha(BG, windowAlphaHex);
    return {
      ...baseStyle,
      'background.appearance': appearance,
      'border.variant': withAlpha(UI_GUIDE, '66'),
      'pane_group.border': withAlpha(UI_GUIDE, '66'),
      'scrollbar.track.border': withAlpha(UI_GUIDE, '40'),
      background: windowBg,
      'surface.background': TRANSPARENT,
      'elevated_surface.background': withAlpha(SURFACE_ELEVATED, 'E6'),
      'status_bar.background': windowBg,
      'title_bar.background': windowBg,
      'title_bar.inactive_background': windowBg,
      'toolbar.background': TRANSPARENT,
      'tab_bar.background': TRANSPARENT,
      'tab.inactive_background': TRANSPARENT,
      'tab.active_background': withAlpha(BG, '40'),
      'panel.background': TRANSPARENT,
      'panel.overlay_background': withAlpha(SURFACE_ELEVATED, 'E6'),
      'editor.background': TRANSPARENT,
      'editor.gutter.background': TRANSPARENT,
      'editor.subheader.background': withAlpha(SURFACE_ELEVATED, 'CC'),
      'editor.active_line.background': TRANSPARENT,
      'terminal.background': TRANSPARENT,
      'terminal.ansi.background': TRANSPARENT,
    };
  };

  // Build Zed theme family (v0.2.0 schema) with Opaque, Blurred, and Transparent variants
  const zedTheme = {
    $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
    name: 'Breu',
    author: 'Pedro Barbosa',
    themes: [
      {
        name: 'Breu',
        appearance: 'dark',
        style: baseStyle,
      },
      {
        name: 'Breu Blurred',
        appearance: 'dark',
        style: buildTranslucentStyle('blurred', 'B3'),
      },
      {
        name: 'Breu Transparent',
        appearance: 'dark',
        style: buildTranslucentStyle('transparent', 'CC'),
      },
    ],
  };

  const serialized = JSON.stringify(zedTheme, null, 2) + '\n';

  await Promise.all([
    fs.promises.writeFile(OUTPUT_FILE, serialized),
    fs.promises.writeFile(ZED_EXT_OUTPUT_FILE, serialized),
  ]);

  console.log(`✓ Built: ${OUTPUT_FILE}`);
  console.log(`✓ Built: ${ZED_EXT_OUTPUT_FILE}`);
}

build().catch(err => {
  console.error('Zed build failed:', err);
  process.exit(1);
});
