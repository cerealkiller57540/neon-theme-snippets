/*
 * theme-everywhere: the Settings, Developer tools, Logbook and Media pages inherit the active
 * theme. Full-screen `lovelace-background` (so it shows under a translucent sidebar, like on a
 * dashboard), glass panels instead of opaque bands, neon header.
 *
 * Everything lives in shadow roots that neither themes nor card-mod can reach. We adopt style
 * sheets there that only read theme variables (var()): the browser resolves them, so a theme or
 * background change follows without reloading anything. Missing variable = original rendering.
 *
 * Load it with `frontend: extra_module_url` (it is an ES module). Options, in the URL:
 *   ?signal_lost=0   no "SIGNAL LOST" screen, Home Assistant's own connection toast is kept
 *   ?neon=0          no pulsing header, neon scrollbars or tinted text selection
 *   ?cat=heva        SIGNAL LOST cat: heva or hulk (default: one of the two at random)
 * e.g. /local/theme-everywhere.js?v=1&signal_lost=0
 *
 * https://github.com/cerealkiller57540/neon-theme-snippets (MIT)
 */
const THEME_EVERYWHERE_OPTS = (() => {
  let q;
  try {
    q = new URL(import.meta.url).searchParams;
  } catch (e) {
    q = new URLSearchParams();
  }
  const on = (k) => !/^(0|false|off|no)$/i.test(q.get(k) || "");
  return { signalLost: on("signal_lost"), neon: on("neon"), cat: (q.get("cat") || "random").toLowerCase() };
})();

(() => {
  if (window.__themeEverywhere) return;
  window.__themeEverywhere = true;
  const OPTS = THEME_EVERYWHERE_OPTS;

  // Fixed full-screen layer (like hui-view-background). The original :host is made transparent,
  // otherwise it would hide the layer placed behind it.
  const BG =
    ":host{background:transparent !important}" +
    ":host::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;" +
    "background:var(--lovelace-background,var(--primary-background-color))}";

  // Theme tints as "r,g,b" triplets (rgba(var(--x),a)). Some themes put a hex in --rgb-*:
  // normalized in JS per window, see tints(). Falls back to the raw variable.
  // Selection/caret: LIGHT tints (lavande, blacklight), a dark primary reads poorly on black.
  const PRI = "var(--neo-rgb-pri,var(--rgb-primary-color))";
  const LAV = "var(--neo-rgb-lav,var(--rgb-lavande,var(--rgb-primary-color)))";
  const BLK = "var(--neo-rgb-blk,var(--rgb-blacklight-color,var(--rgb-primary-color)))";

  // Header: neon bottom border, pulsing glow, blur (same treatment as a themed dashboard header).
  const HDR = !OPTS.neon ? "" :
    "@keyframes neo-hdr-pulse{" +
    "0%,100%{border-bottom-color:rgba(" + PRI + ",1);" +
    "box-shadow:0 0 6px rgba(" + PRI + ",.9),0 2px 18px rgba(" + PRI + ",.55)," +
    "0 4px 40px rgba(" + PRI + ",.25)}" +
    "50%{border-bottom-color:var(--blacklight-color,#B400FF);" +
    "box-shadow:0 0 10px var(--blacklight-color,#B400FF)," +
    "0 2px 28px color-mix(in srgb,var(--blacklight-color,#B400FF) 75%,transparent)," +
    "0 4px 55px rgba(" + PRI + ",.4)}}" +
    ".top-app-bar,.toolbar{border-bottom:2px solid rgba(" + PRI + ",1) !important;" +
    "-webkit-backdrop-filter:var(--app-header-backdrop-filter,none);" +
    "backdrop-filter:var(--app-header-backdrop-filter,none);" +
    "animation:neo-hdr-pulse 4s ease-in-out infinite}" +
    // Tablets and phones: no continuous animation
    "@media (max-width:767px),(hover:none) and (pointer:coarse){" +
    ".top-app-bar,.toolbar{animation:none !important;box-shadow:0 0 8px rgba(" + PRI + ",.5)}}";

  const SEL = !OPTS.neon ? "" :
    ":host,html{caret-color:rgb(" + LAV + ")}" +
    "input,textarea{caret-color:rgb(" + LAV + ") !important}" +
    "::selection{background:rgba(" + BLK + ",.6);color:var(--primary-text-color);" +
    "text-shadow:0 0 8px rgba(" + LAV + ",1)}" +
    // Neon scrollbars. Chrome ignores ::-webkit-scrollbar as soon as scrollbar-color/width are set
    // (many themes do): reset them to auto to keep the gradient and glow.
    "*{scrollbar-color:auto !important;scrollbar-width:auto !important}" +
    "::-webkit-scrollbar{width:7px !important;height:7px !important;background:transparent !important}" +
    "::-webkit-scrollbar-track{background:rgba(" + PRI + ",.08) !important;border-radius:4px !important}" +
    "::-webkit-scrollbar-thumb{background:linear-gradient(180deg,rgb(" + PRI + "),rgb(" + BLK + ")) !important;" +
    "border-radius:4px !important;box-shadow:0 0 6px rgba(" + PRI + ",.7) !important}" +
    "::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,rgb(" + BLK + "),rgb(" + LAV + ")) !important;" +
    "box-shadow:0 0 10px rgba(" + BLK + ",.9) !important}" +
    "::-webkit-scrollbar-corner{background:transparent}" +
    // YAML editor (CodeMirror 6)
    ".cm-cursor,.cm-dropCursor{border-left:2px solid rgb(" + LAV + ") !important;" +
    "box-shadow:0 0 8px rgb(" + LAV + ")}" +
    ".cm-selectionBackground,.cm-focused>.cm-scroller>.cm-selectionLayer .cm-selectionBackground{" +
    "background:rgba(" + BLK + ",.5) !important}";

  // Blocks sitting bare on the background (unreadable on an image): same glass as ha-card.
  const GLASS =
    "background:var(--ha-card-background,var(--card-background-color)) !important;" +
    "-webkit-backdrop-filter:var(--ha-card-backdrop-filter,none);backdrop-filter:var(--ha-card-backdrop-filter,none);" +
    "border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,transparent);" +
    "border-radius:var(--ha-card-border-radius,12px);box-shadow:var(--ha-card-box-shadow,none);box-sizing:border-box";
  // Section title sitting bare on the image: card-background halo to lift it off.
  const HALO = "text-shadow:0 0 4px rgba(var(--neo-rgb-card,var(--rgb-card-background-color,0,0,0)),1),0 0 10px rgba(var(--neo-rgb-card,var(--rgb-card-background-color,0,0,0)),1),0 0 18px rgba(var(--neo-rgb-card,var(--rgb-card-background-color,0,0,0)),.9)";
  const H3 = "h3{color:var(--primary-text-color) !important;" + HALO + "}";
  // Bare titles/paragraphs (section landing pages, empty states): halo only, no box.
  const BARE = "h1,h2,.empty p,.empty h1{color:var(--primary-text-color) !important;" + HALO + "}.empty{" + GLASS + ";padding:24px 32px !important;width:fit-content !important;height:fit-content !important;max-width:640px;margin:auto !important;align-self:center}.empty a{color:rgb(" + LAV + ") !important}";
  const CLOUD = ".pitch,.actions,.footnote{" + GLASS + ";padding:16px 20px !important}.actions{align-self:start}a{color:rgb(" + LAV + ") !important}";
  const SECTION = "ha-config-section>span:first-child{color:var(--primary-text-color) !important;" + HALO + "}ha-config-section>span:nth-of-type(2){" + GLASS + ";padding:12px 16px !important;display:block}ha-config-section a{color:rgb(" + LAV + ") !important}";
  const PAGE = ".header{" + GLASS + ";padding:12px 16px !important}" + H3 +
    // Section titles ("Attention required", "Services") and "No entries": bare on the image, a halo
    // is not enough → glass pill fitted to the text, like .empty.
    ".section-header,.no-entries{" + GLASS + ";width:fit-content !important;padding:6px 14px !important;box-sizing:border-box}.no-entries{" + HALO + ";margin:6px 0 6px 16px !important}" +
    ".header a{color:rgb(" + LAV + ") !important}";
  const TIP = "ha-tip{" + GLASS + ";padding:6px 12px !important}ha-tip a{color:rgb(" + LAV + ") !important}";
  const TIPLINK = "a{color:rgb(" + LAV + ") !important}";
  // Logbook: date bar and filter header painted in opaque primary background. The list itself
  // goes under glass: times and areas (grey secondary text) got lost on the image.
  const LOGBOOK = ".toolbar{background:transparent !important}" +
    "ha-logbook{" + GLASS + ";margin:0 12px 12px 0;overflow:hidden}" +
    "ha-filter-pane{" + GLASS + ";margin:0 12px 12px 12px;overflow:hidden}";
  const FILTER = ".header{background:transparent !important}";
  // History and Assist debug: toolbar painted in opaque primary background, like the Logbook.
  // History paints no background at all (falls through to <html>): background layer, glass filter
  // pane and charts, and a glass pill for the empty state.
  const HISTORY = ".toolbar{" + GLASS + ";border-radius:0 !important;border-width:0 0 1px 0 !important;" +
    "border-color:rgba(" + PRI + ",.35) !important;box-shadow:none !important}" +
    "ha-filter-pane{" + GLASS + ";margin:0 12px 12px 12px;overflow:hidden}" +
    "state-history-charts{" + GLASS + ";margin:12px;overflow:hidden}" +
    "ha-empty-state{" + GLASS + ";margin:auto;width:fit-content;height:fit-content;padding:20px 32px;max-width:90%}";
  const ASSISTDBG = ".toolbar{background:transparent !important}";
  // Integration in error ("Attention required"): the row only has a 20 % warning tint, bare on the
  // image. Theme glass underneath, warning tint kept on top.
  const ATTN = ":host(.attention) ha-md-list{" + GLASS + ";background:linear-gradient(" +
    "color-mix(in srgb,var(--warning-color,#ffb800) 14%,transparent)," +
    "color-mix(in srgb,var(--warning-color,#ffb800) 14%,transparent))," +
    "var(--ha-card-background,var(--card-background-color)) !important;" +
    "border-color:color-mix(in srgb,var(--warning-color,#ffb800) 45%,transparent) !important}" +
    // The banner itself (.config-entry-wrapper) is painted by an opaque "quiet" token: glass underneath, alert tint on top.
    ".config-entry-wrapper.state-error,.config-entry-wrapper.state-not-loaded,.config-entry-wrapper.state-failed-unload{" +
    "-webkit-backdrop-filter:var(--ha-card-backdrop-filter,none);backdrop-filter:var(--ha-card-backdrop-filter,none)}" +
    ".config-entry-wrapper.state-error{background:linear-gradient(" +
    "color-mix(in srgb,var(--error-color,#db4437) 16%,transparent)," +
    "color-mix(in srgb,var(--error-color,#db4437) 16%,transparent))," +
    "var(--ha-card-background,var(--card-background-color)) !important;" +
    "border:1px solid color-mix(in srgb,var(--error-color,#db4437) 45%,transparent)}" +
    ".config-entry-wrapper.state-not-loaded,.config-entry-wrapper.state-failed-unload{background:linear-gradient(" +
    "color-mix(in srgb,var(--warning-color,#ffb800) 16%,transparent)," +
    "color-mix(in srgb,var(--warning-color,#ffb800) 16%,transparent))," +
    "var(--ha-card-background,var(--card-background-color)) !important;" +
    "border:1px solid color-mix(in srgb,var(--warning-color,#ffb800) 45%,transparent)}";
  // Disabled device (integration page): HA only sets opacity .5, which gets lost on the image.
  // Hatching + pill.
  const DEVOFF = "ha-list-item-button.disabled{opacity:1 !important;background:repeating-linear-gradient(-45deg," +
    "color-mix(in srgb,var(--error-color,#db4437) 14%,transparent) 0 6px,transparent 6px 14px) !important}" +
    "ha-list-item-button.disabled>ha-svg-icon,ha-list-item-button.disabled>[slot=supporting-text]{opacity:.5}" +
    "ha-list-item-button.disabled>[slot=headline]{color:var(--ha-color-text-disabled,var(--disabled-text-color))}" +
    "ha-list-item-button.disabled>[slot=headline]::after{content:'DISABLED';display:inline-block;margin-inline-start:10px;" +
    "padding:1px 8px;border-radius:999px;font-size:.7em;font-weight:600;letter-spacing:.08em;vertical-align:middle;" +
    "color:var(--error-color,#db4437);border:1px solid color-mix(in srgb,var(--error-color,#db4437) 60%,transparent);" +
    "background:color-mix(in srgb,var(--error-color,#db4437) 15%,transparent)}";
  // Integrations search bar: band painted in opaque primary background (black stripe over the
  // image). Same glass as cards, thin primary line at the bottom to separate it from the grid.
  const SEARCH = ".search{" + GLASS + ";border-radius:0 !important;border-width:0 0 1px 0 !important;" +
    "border-color:rgba(" + PRI + ",.35) !important;box-shadow:none !important}";
  // Data tables (Devices, Entities, Automations, Helpers…): toolbar and group titles painted in
  // opaque primary background on top of the glass already on the table. Made transparent (no
  // second glass, which would double the darkening); primary line / tint instead.
  const TABLEBAR = ".table-header{background:transparent !important;" +
    "border-bottom:1px solid rgba(" + PRI + ",.35) !important}";
  const GROUP = ".group-header{background:rgba(" + PRI + ",.12) !important}";
  // Home Assistant's "connection lost" toast would sit on top of the SIGNAL LOST screen: hidden,
  // only when that screen is enabled.
  const TOAST = !OPTS.signalLost ? "" :
    'ha-toast[data-notification-key="identified-connection-lost"]{display:none !important}';

  // Notification drawer: the list paints an opaque fill over the drawer surface; it is cleared and
  // the drawer (wa-drawer, part=dialog) gets the theme glass (instead of the near-opaque
  // --wa-color-surface-raised).
  const NOTIF = ".notifications{background:transparent !important}";
  const DRAWER = "[part=dialog]{background:var(--ha-card-background,var(--card-background-color)) !important;" +
    "-webkit-backdrop-filter:var(--ha-card-backdrop-filter,none);" +
    "backdrop-filter:var(--ha-card-backdrop-filter,none)}";

  // Developer tools > States: title + checkboxes, "Set state" and column titles bare on the
  // image; table rows already have their own translucent background (no second glass).
  const STATES = ".heading{" + GLASS + ";padding:0 var(--ha-space-4);margin:0 var(--ha-space-2) var(--ha-space-4)}" +
    "ha-expansion-panel{" + GLASS + "}";
  const STATEROWS = '.row[aria-rowindex="1"] .header{background:var(--table-row-alternative-background-color) !important}' +
    // Entity id link uses --primary-color with underline, secondary name is 50 % alpha: unreadable over a wallpaper.
    ".cell a{color:rgb(" + LAV + ") !important;text-decoration:none !important}" +
    ".cell a:hover{text-decoration:underline !important;text-shadow:0 0 6px rgba(" + LAV + ",.6)}" +
    ".cell .secondary{color:color-mix(in srgb,var(--primary-text-color) 72%,transparent) !important}";

  // Media in list mode: rows are bare on the image. Glass per row, spaced.
  // Frontend 2026.12+: ha-media-player-browse-list-item rows live in the shadow root of
  // ha-list-virtualized, which forces width:100% on them (hence !important); the virtualizer
  // counts margins.
  const MEDIALIST = "ha-media-player-browse-list-item{" + GLASS + ";margin:0 16px 8px;" +
    "width:calc(100% - 32px) !important}";
  // Before 2026.12: ha-list-item rows. HA sets the virtualizer height to n × 72 + 26 px inline and
  // the virtualizer counts margins: 64 + 8 margin = 72, otherwise the last row is cut off.
  const MEDIALIST_LEGACY = "ha-list-item{" + GLASS + ";height:64px !important;margin:0 16px 8px;" +
    "width:calc(100% - 32px) !important}";

  // HA toasts ("Starting…", etc.): hard-coded --ha-color-neutral-10 background → theme glass.
  const TOASTGLASS = ".toast{" + GLASS + "}";

  // Apps pages: the host paints its own opaque background, hiding hass-subpage's layer.
  const APPS = ":host{background:transparent !important}" + SEARCH;

  // Automation/script traces: .main contains an opaque .graph and a translucent .info (stacked
  // darkening). One glass on .main, the rest transparent.
  const TRACE = ".main{" + GLASS + ";border:0 !important;border-radius:0 !important;box-shadow:none !important}" +
    ".toolbar,.graph,.info,ha-tab-group{background:transparent !important}";

  // Card glass on a dialog (ha-dialog): 78 % surface + blur, lighter scrim, sheen (see DLGSHEEN).
  // --ha-card-background is often a gradient, invalid in the surface's background-color: color only.
  // Inner radii follow the theme's card radius (18px -> 10/8/6px, HA default 12px -> 6.6/5.4/4px).
  const R10 = "calc(var(--ha-card-border-radius,var(--ha-border-radius-lg,12px))*.55)";
  const R8 = "calc(var(--ha-card-border-radius,var(--ha-border-radius-lg,12px))*.45)";
  const R6 = "calc(var(--ha-card-border-radius,var(--ha-border-radius-lg,12px))*.33)";
  const DLGGLASS = "--ha-dialog-surface-background:rgba(var(--neo-rgb-card,var(--rgb-card-background-color,4,2,14)),.78);" +
    "--mdc-dialog-scrim-color:rgba(var(--neo-rgb-bg,var(--rgb-primary-background-color,2,1,10)),.35);" +
    "--neo-dialog-sheen:linear-gradient(135deg,rgba(255,255,255,.055),rgba(" + LAV + ",.06) 28%,transparent 52%)," +
    "radial-gradient(ellipse at 0 0,rgba(" + PRI + ",.22),transparent 56%);" +
    "--ha-dialog-surface-backdrop-filter:var(--ha-card-backdrop-filter)";
  // Sheen on a dialog surface: inactive until --neo-dialog-sheen is set.
  const DLGSHEEN = "wa-dialog::part(dialog){background-image:var(--neo-dialog-sheen,none)}";

  // System log entry details (/config/logs): raw text on black, dark links. Metadata in a mono
  // block, messages as glass rows; --sev = level color (read from the title's class, :has).
  const LOGDLG = "a{color:rgb(" + LAV + ") !important;text-decoration:none;border-bottom:1px solid rgba(" + LAV + ",.45)}" +
    "a:hover{text-shadow:0 0 8px rgba(" + LAV + ",.8)}" +
    "ha-dialog{--sev:var(--primary-color);" + DLGGLASS + "}" +
    "ha-dialog:has(span.error),ha-dialog:has(span.critical){--sev:var(--error-color,#db4437)}" +
    "ha-dialog:has(span.warning){--sev:var(--warning-color,#ffb800)}" +
    "span[slot=headerTitle]{letter-spacing:.04em;text-shadow:0 0 14px color-mix(in srgb,var(--sev) 45%,transparent)}" +
    "span[slot=headerTitle] span{font-weight:700;text-shadow:0 0 6px var(--sev),0 0 16px color-mix(in srgb,var(--sev) 70%,transparent)}" +
    ".contents{font-family:var(--ha-font-family-code,ui-monospace,monospace);font-size:12.5px}" +
    ".contents p{margin:12px 0 0;padding:12px 16px;line-height:1.75;border-radius:" + R10 + ";" +
    "background:linear-gradient(90deg,color-mix(in srgb,var(--sev) 10%,transparent),rgba(" + PRI + ",.05));" +
    "border:1px solid rgba(" + PRI + ",.28);border-left:3px solid var(--sev);box-shadow:inset 0 0 24px rgba(" + PRI + ",.06)}" +
    ".contents ul{list-style:none;margin:12px 0 4px;padding:0;display:flex;flex-direction:column;gap:6px}" +
    ".contents li{padding:8px 12px 8px 14px;border-radius:" + R8 + ";line-height:1.5;overflow-wrap:anywhere;" +
    "background:rgba(" + PRI + ",.07);border:1px solid rgba(" + PRI + ",.22);border-left:3px solid var(--sev);color:var(--primary-text-color)}" +
    ".contents li::before{content:'›';color:var(--sev);margin-right:8px;font-weight:700}";

  // System log list (/config/logs): one card per entry, border and pill in the severity color.
  // Rows are ha-list-item-button in ha-list-base since 2026.12, ha-list-item in ha-list before.
  const LOGLIST = ".card-header{letter-spacing:.04em !important;text-shadow:0 0 12px rgba(" + LAV + ",.6)}" +
    "ha-list{padding:4px 12px 8px}ha-list-base{--ha-list-padding:4px 12px 8px !important}" +
    ":is(ha-list-item,ha-list-item-button){--sev:var(--primary-color);margin:0 0 8px;border-radius:" + R10 + ";overflow:hidden;" +
    "background:linear-gradient(90deg,color-mix(in srgb,var(--sev) 9%,transparent),rgba(" + PRI + ",.04) 60%);" +
    "border:1px solid rgba(" + PRI + ",.22);border-left:3px solid var(--sev);transition:box-shadow .2s,border-color .2s,transform .2s}" +
    ":is(ha-list-item,ha-list-item-button):has(span.error),:is(ha-list-item,ha-list-item-button):has(span.critical){--sev:var(--error-color,#db4437)}" +
    ":is(ha-list-item,ha-list-item-button):has(span.warning){--sev:var(--warning-color,#ffb800)}" +
    ":is(ha-list-item,ha-list-item-button):hover{border-color:color-mix(in srgb,var(--sev) 60%,transparent);" +
    "box-shadow:0 0 14px color-mix(in srgb,var(--sev) 35%,transparent),inset 0 0 18px rgba(" + PRI + ",.08);transform:translateX(2px)}" +
    ".secondary{font-family:var(--ha-font-family-code,ui-monospace,monospace);font-size:11.5px}" +
    ".secondary span.error,.secondary span.critical,.secondary span.warning,.secondary span.info,.secondary span.debug{" +
    "display:inline-block;padding:0 7px;border-radius:" + R6 + ";font-weight:700;letter-spacing:.06em;line-height:1.5;" +
    "border:1px solid currentColor;background:color-mix(in srgb,currentColor 14%,transparent);text-shadow:0 0 6px currentColor}";

  // Automation and script editors: the card glass wraps When / And if / Then do.
  const AUTOEDIT = ".content{" + GLASS + ";padding:12px 16px 24px !important;margin-top:8px}";
  // Blueprint automation editor: no .content wrapper, glass on the host. HA gives it a 671px
  // min-height and a 64px margin under the card, which would stretch the glass into empty space.
  const BPEDIT = ":host{display:block;min-height:0 !important;" + GLASS + ";padding:12px 16px 20px !important;margin:8px 0 72px}" +
    "ha-card{margin-bottom:0 !important}";
  // Integration cards: thin fading line between the name and the device count.
  const INTCARD = "ha-integration-card-footer{margin-top:2px;background:linear-gradient(90deg,transparent," +
    "rgba(" + PRI + ",.5) 18%,rgba(" + LAV + ",.75) 50%,rgba(" + PRI + ",.5) 82%,transparent) top/100% 1px no-repeat}";

  // HACS iframe: "download" dialog (shadow of the host, then of its mdc ha-dialog) and README.
  const HACSDLG = "mwc-button{--mdc-theme-primary:rgb(" + LAV + ");--mdc-typography-button-letter-spacing:.12em;border-radius:" + R8 + "}" +
    "mwc-button[slot=secondaryAction]{--mdc-theme-primary:var(--secondary-text-color)}" +
    "mwc-button[slot=primaryAction]{--mdc-theme-primary:var(--primary-text-color,#fff);border:1px solid rgba(" + LAV + ",.65);" +
    "background:rgba(" + PRI + ",.2);box-shadow:0 0 14px rgba(" + PRI + ",.5),inset 0 0 10px rgba(" + PRI + ",.18)}" +
    "code{color:rgb(" + LAV + ");padding:1px 6px;border-radius:" + R6 + ";border:1px solid rgba(" + PRI + ",.35);background:rgba(" + PRI + ",.12)}" +
    ".note{padding:10px 14px;border-radius:" + R10 + ";border:1px solid rgba(" + PRI + ",.28);border-left:3px solid rgb(" + LAV + ");" +
    "background:rgba(" + PRI + ",.06);line-height:1.6}.note p{margin:8px 0 0}" +
    "ha-expansion-panel{border:1px solid rgba(" + PRI + ",.28);border-radius:" + R10 + ";background:rgba(" + PRI + ",.05);overflow:hidden}";
  const HACSDLGBOX = ".mdc-dialog__title{font-weight:700 !important;letter-spacing:.04em;color:var(--primary-text-color) !important;" +
    "text-shadow:0 0 12px rgba(" + LAV + ",.6);border-bottom:1px solid rgba(" + PRI + ",.35);padding-bottom:12px !important;margin-bottom:0 !important}" +
    ".mdc-dialog__surface{" + GLASS + "}" +
    ".mdc-dialog__title::before{display:none}.mdc-dialog__actions{border-top:1px solid rgba(" + PRI + ",.22);margin-top:4px}";
  const MD = "ha-markdown-element{line-height:1.6}" +
    "ha-markdown-element a{color:rgb(" + LAV + ") !important;text-decoration:underline;text-decoration-color:rgba(" + LAV + ",.45);text-underline-offset:3px}" +
    "ha-markdown-element a:hover{text-shadow:0 0 8px rgba(" + LAV + ",.8)}" +
    "ha-markdown-element h1{padding-bottom:8px;border-bottom:1px solid rgba(" + PRI + ",.4);text-shadow:0 0 14px rgba(" + LAV + ",.55)}" +
    "ha-markdown-element h2{padding:8px 14px;border-radius:" + R10 + ";border:1px solid rgba(" + PRI + ",.35);border-left:3px solid rgb(" + LAV + ");" +
    "background:linear-gradient(90deg,rgba(" + PRI + ",.14),rgba(" + PRI + ",.03));box-shadow:inset 0 0 18px rgba(" + PRI + ",.08);text-shadow:0 0 10px rgba(" + LAV + ",.45)}" +
    "ha-markdown-element h3,ha-markdown-element h4{padding:3px 12px;border-left:3px solid rgba(" + LAV + ",.7);border-bottom:1px solid rgba(" + PRI + ",.22);border-radius:0 " + R8 + " 0 0}" +
    "ha-markdown-element>ul,ha-markdown-element>ol{padding:12px 16px 12px 34px;border-radius:" + R10 + ";border:1px solid rgba(" + PRI + ",.25);background:rgba(" + PRI + ",.04)}" +
    "ha-markdown-element li::marker{color:rgb(" + LAV + ")}" +
    "ha-markdown-element code{padding:1px 6px;border-radius:" + R6 + ";border:1px solid rgba(" + PRI + ",.3);background:rgba(" + PRI + ",.1);color:rgb(" + LAV + ")}" +
    "ha-markdown-element pre{padding:12px 16px;border-radius:" + R10 + ";border:1px solid rgba(" + PRI + ",.35);border-left:3px solid rgb(" + LAV + ");" +
    "background:rgba(var(--neo-rgb-bg,var(--rgb-primary-background-color,2,1,10)),.55);overflow:auto}" +
    "ha-markdown-element pre code{padding:0;border:0;background:none}" +
    "ha-markdown-element table{border-collapse:separate;border-spacing:0;border:1px solid rgba(" + PRI + ",.35);border-radius:" + R10 + ";overflow:hidden}" +
    "ha-markdown-element th{background:rgba(" + PRI + ",.18);text-shadow:0 0 8px rgba(" + LAV + ",.4)}" +
    "ha-markdown-element th,ha-markdown-element td{padding:6px 12px;border-bottom:1px solid rgba(" + PRI + ",.18);border-right:1px solid rgba(" + PRI + ",.14)}" +
    "ha-markdown-element tr:last-child td{border-bottom:0}ha-markdown-element th:last-child,ha-markdown-element td:last-child{border-right:0}" +
    "ha-markdown-element blockquote{margin:12px 0;padding:8px 16px;border-radius:" + R10 + ";border:1px solid rgba(" + PRI + ",.28);border-left:3px solid rgb(" + LAV + ");background:rgba(" + PRI + ",.06)}" +
    "ha-markdown-element>p,ha-markdown-element>ul,ha-markdown-element>ol,ha-markdown-element>table,ha-markdown-element>blockquote,ha-markdown-element>h2{" + GLASS + "}" +
    "ha-markdown-element>p{padding:10px 16px}ha-markdown-element>table{display:block;overflow:auto}" +
    "ha-markdown-element>h2{border-left:3px solid rgb(" + LAV + ")}" +
    "ha-markdown-element h1,ha-markdown-element h3,ha-markdown-element h4{" + HALO + "}" +
    "ha-markdown-element hr{border:0;height:1px;background:linear-gradient(90deg,transparent,rgba(" + LAV + ",.6),transparent)}";

  // Styled only inside a custom panel iframe (HACS): same tag name, different component.
  const FRAME_PLAN = {
    "HACS-DOWNLOAD-DIALOG": [HACSDLG],
    "HA-DIALOG": [HACSDLGBOX],
    "HA-MARKDOWN": [MD],
    "HACS-REPOSITORY-DASHBOARD": ["ha-card{" + GLASS + ";padding:4px 8px}"],
  };

  // CSS per host tag (as text: sheets are built PER window, see install()).
  const PLAN = {
    "DIALOG-SYSTEM-LOG-DETAIL": [LOGDLG],
    "SYSTEM-LOG-CARD": [LOGLIST],
    "DIALOG-ADD-INTEGRATION": ["ha-dialog{" + DLGGLASS + "}"],
    "HA-DIALOG": [DLGSHEEN],
    "MANUAL-AUTOMATION-EDITOR": [AUTOEDIT],
    "MANUAL-SCRIPT-EDITOR": [AUTOEDIT],
    "BLUEPRINT-AUTOMATION-EDITOR": [BPEDIT],
    "HA-INTEGRATION-CARD": [INTCARD],
    "HASS-TABS-SUBPAGE": [BG, HDR],
    "HASS-SUBPAGE": [BG, HDR],
    "HA-CONFIG-DASHBOARD": [BG, TIP],
    "HA-CONFIG-INTEGRATION-PAGE": [PAGE],
    "HA-TIP": [TIPLINK],
    "CLOUD-START": [CLOUD],
    "HA-CONFIG-PERSON": [SECTION],
    "HA-SCENE-DASHBOARD": [BARE],
    "HA-CONFIG-AREAS-DASHBOARD": [BARE],
    "THREAD-CONFIG-PANEL": [BARE],
    "HA-TOP-APP-BAR-FIXED": [HDR],
    "HA-PANEL-LOGBOOK": [BG, LOGBOOK],
    "HA-FILTER-PANE": [FILTER],
    "HA-PANEL-HISTORY": [BG, HISTORY],
    "ASSIST-PIPELINE-DEBUG": [ASSISTDBG],
    "NOTIFICATION-MANAGER": [TOAST],
    "HA-TOAST": [TOASTGLASS],
    "HA-CONFIG-ENTRY-ROW": [ATTN],
    "HA-CONFIG-ENTRY-DEVICE-ROW": [DEVOFF],
    "HA-CONFIG-INTEGRATIONS-DASHBOARD": [SEARCH],
    "HASS-TABS-SUBPAGE-DATA-TABLE": [TABLEBAR],
    "HA-DATA-TABLE": [GROUP],
    "HA-CONFIG-APPS-INSTALLED": [APPS],
    "HA-CONFIG-APPS-AVAILABLE": [APPS],
    "HA-CONFIG-APPS-REGISTRIES": [APPS],
    "HA-CONFIG-APPS-REPOSITORIES": [APPS],
    "HA-AUTOMATION-TRACE": [TRACE],
    "HA-SCRIPT-TRACE": [TRACE],
    "HA-TRACE-PATH-DETAILS": ["ha-tab-group{background:transparent !important}"],
    // Developer tools (YAML, States, Actions, Template…): the whole chain is transparent, nothing
    // paints a background.
    "HA-PANEL-TOOLS": [BG],
    // Media (/media-browser): same case.
    "HA-PANEL-MEDIA-BROWSER": [BG],
    "HA-MEDIA-PLAYER-BROWSE": [MEDIALIST_LEGACY],
    "HA-LIST-VIRTUALIZED": [MEDIALIST],
    "TOOLS-STATE": [STATES],
    "TOOLS-STATE-RENDERER": [STATEROWS],
    "NOTIFICATION-DRAWER": [NOTIF],
    "WA-DRAWER": [DRAWER],
  };

  // Custom panel iframes (HACS…): a separate document where extra_module_url is never loaded.
  // ha-panel-custom puts them in home-assistant-main's tree.
  const watchFrames = (root) => {
    const seen = new WeakSet();
    const hook = (f) => {
      try {
        install(f.contentWindow);
      } catch (e) {
        /* cross-origin iframe: nothing to do */
      }
    };
    const scan = () => {
      for (const f of root.querySelectorAll("ha-panel-custom iframe")) {
        if (seen.has(f)) continue;
        seen.add(f);
        f.addEventListener("load", () => hook(f));
        const d = f.contentDocument;
        if (d && d.readyState === "complete" && d.body && d.body.childElementCount) hook(f);
      }
    };
    new MutationObserver((ms) => {
      if (ms.some((m) => m.addedNodes.length)) scan();
    }).observe(root, { childList: true, subtree: true });
    scan();
  };

  // Normalizes theme tints (hex, rgb(), triplet) to triplets, in a separate <style>:
  // writing on <html> would wake the observer. One fallback chain per tint.
  const TINTS = {
    pri: ["--rgb-primary-color", "--primary-color"],
    lav: ["--rgb-lavande", "--rgb-primary-color", "--primary-color"],
    blk: ["--rgb-blacklight-color", "--rgb-primary-color", "--primary-color"],
    bg: ["--rgb-primary-background-color", "--primary-background-color"],
    card: ["--rgb-card-background-color", "--card-background-color"],
  };
  const TRIPLET = /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/;
  const tintWins = new Set();
  const tints = (win) => {
    const doc = win.document;
    let tag = doc.getElementById("neo-tints");
    if (!tag) {
      tag = doc.createElement("style");
      tag.id = "neo-tints";
      doc.head.appendChild(tag);
    }
    const probe = doc.createElement("i");
    probe.style.display = "none";
    doc.documentElement.appendChild(probe);
    const roots = [win.getComputedStyle(doc.documentElement)];
    if (win !== win.top) roots.push(win.top.getComputedStyle(win.top.document.documentElement));
    const toRgb = (raw) => {
      if (TRIPLET.test(raw)) return raw;
      probe.style.color = "";
      probe.style.color = raw;
      if (!probe.style.color) return "";
      const m = win.getComputedStyle(probe).color.match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);
      return m ? m[1] + "," + m[2] + "," + m[3] : "";
    };
    const out = [];
    for (const [k, chain] of Object.entries(TINTS)) {
      let v = "";
      for (const name of chain) {
        for (const cs of roots) {
          const raw = cs.getPropertyValue(name).trim();
          if (raw && (v = toRgb(raw))) break;
        }
        if (v) break;
      }
      if (v) out.push("--neo-rgb-" + k + ":" + v);
    }
    probe.remove();
    const css = ":root{" + out.join(";") + "}";
    if (tag.textContent !== css) tag.textContent = css;
  };
  // Theme change = HA rewrites the <html> style (page and iframes).
  const watchTints = (win) => {
    tintWins.add(win);
    tints(win);
    let raf = 0;
    const again = () => {
      if (raf) return;
      raf = win.requestAnimationFrame(() => {
        raf = 0;
        for (const w of tintWins) {
          try {
            tints(w);
          } catch (e) {
            tintWins.delete(w);
          }
        }
      });
    };
    new win.MutationObserver(again).observe(win.document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  };

  // Installs the hook in a window (the page, then each custom panel iframe). A constructed
  // CSSStyleSheet can only be adopted in its own document: sheets are per window.
  const install = (win) => {
    if (!win || win.__themeEverywhereSheets) return;
    const desc = Object.getOwnPropertyDescriptor(win.ShadowRoot.prototype, "adoptedStyleSheets");
    if (!desc || !desc.get || !desc.set) return;
    win.__themeEverywhereSheets = true;
    watchTints(win);
    const cache = new Map();
    const mk = (css) => {
      if (!cache.has(css)) {
        const s = new win.CSSStyleSheet();
        s.replaceSync(css);
        cache.set(css, s);
      }
      return cache.get(css);
    };
    const sel = mk(SEL);
    const inFrame = win !== win.top;

    // Lit rewrites adoptedStyleSheets on every render: keep our sheets last.
    const adopt = (host, root) => {
      const mine = [sel, ...(PLAN[host.tagName] || []).concat(inFrame ? FRAME_PLAN[host.tagName] || [] : []).map(mk)];
      Object.defineProperty(root, "adoptedStyleSheets", {
        configurable: true,
        get() {
          return desc.get.call(this);
        },
        set(v) {
          desc.set.call(this, [...v.filter((s) => !mine.includes(s)), ...mine]);
        },
      });
      root.adoptedStyleSheets = desc.get.call(root);
      if (host.tagName === "HOME-ASSISTANT-MAIN") watchFrames(root);
    };

    const attach = win.Element.prototype.attachShadow;
    win.Element.prototype.attachShadow = function (init) {
      const root = attach.call(this, init);
      adopt(this, root);
      return root;
    };
    win.document.adoptedStyleSheets = [...win.document.adoptedStyleSheets, sel];

    // Shadow roots rendered before us (the HACS iframe builds its own before its load event).
    const walk = (n) => {
      for (const el of n.querySelectorAll("*")) {
        if (!el.shadowRoot) continue;
        adopt(el, el.shadowRoot);
        walk(el.shadowRoot);
      }
    };
    walk(win.document);
  };

  install(window);
})();

/*
 * "SIGNAL LOST" screen: when the connection to the backend drops, a blurred full-screen veil
 * with scanlines and a pixel-art cat as a hologram (Heva or Hulk; offset red/cyan layers, jitter,
 * moving ears). When it comes back: a wink from the same cat, "SIGNAL RESTORED", then a fade out.
 * Everything is inline: during an outage, /local is not served anymore.
 */
(() => {
  if (!THEME_EVERYWHERE_OPTS.signalLost || window.__themeEverywhereLost) return;
  window.__themeEverywhereLost = true;

  const FX = { blur: 8, dim: 0.55, desat: 0.6, scan: 0.18, size: 240, hue: 152, split: 5, cycle: 2.8, glow: 18 };
  const DELAY = 1500; // ignore micro-outages
  const OUT = 1400; // how long "SIGNAL RESTORED" stays before the fade

  const NOD = 4; // nod amplitude, in head cells
  /* Pixel-art heads (generated, do not edit by hand). head = moving part (under the clip), fix = paws,
   * notch = toes, around = cut-out of the head around the paws, lids = eyes, nose = nose (both cut
   * out with a mask), lid = wink eyelid, ears = one drawing per ear position. */
  const MASCOTS = {"heva":{"vbW":135,"vbH":152.5,"cell":5,"clipY":135,"head":"M30 40h75v5h-75ZM10 45h115v5h-115ZM10 50h115v5h-115ZM10 55h115v5h-115ZM10 60h115v5h-115ZM10 65h115v5h-115ZM10 70h115v5h-115ZM15 75h105v5h-105ZM15 80h105v5h-105ZM10 85h115v5h-115ZM10 90h25v5h-25ZM50 90h35v5h-35ZM100 90h25v5h-25ZM5 95h35v5h-35ZM55 95h25v5h-25ZM95 95h35v5h-35ZM5 100h125v5h-125ZM0 105h135v5h-135ZM5 110h125v5h-125ZM0 115h130v5h-130ZM0 120h60v5h-60ZM75 120h60v5h-60ZM5 125h60v5h-60ZM70 125h60v5h-60ZM5 130h60v5h-60ZM70 130h60v5h-60Z","fix":"M0 125h25v5h-25ZM110 125h25v5h-25ZM-5 130h35v5h-35ZM105 130h35v5h-35ZM-5 135h35v5h-35ZM105 135h35v5h-35ZM0 140h25v5h-25ZM110 140h25v5h-25Z","notch":"M5 135h5v5h-5ZM20 135h5v5h-5ZM115 135h5v5h-5ZM130 135h5v5h-5ZM5 140h5v5h-5ZM20 140h5v5h-5ZM115 140h5v5h-5ZM130 140h5v5h-5Z","around":"M-5 120h35v5h-35ZM105 120h35v5h-35ZM-10 125h45v5h-45ZM100 125h45v5h-45ZM-10 130h45v5h-45ZM100 130h45v5h-45ZM-10 135h45v5h-45ZM100 135h45v5h-45ZM-10 140h45v5h-45ZM100 140h45v5h-45ZM-5 145h35v5h-35ZM105 145h35v5h-35Z","lid":"M85 90h15v5h-15ZM80 95h15v5h-15Z","lids":"M35 90h15v5h-15ZM85 90h15v5h-15ZM40 95h15v5h-15ZM80 95h15v5h-15Z","ears":{"L":{"base":{"fill":"M-5 10h5v5h-5ZM0 15h5v5h-5ZM0 20h10v5h-10ZM0 25h20v5h-20ZM5 30h25v5h-25ZM5 35h40v5h-40ZM5 40h50v5h-50ZM10 45h55v5h-55Z","hole":"M15 30h5v5h-5ZM15 35h15v5h-15ZM15 40h30v5h-30Z"},"tw":{"fill":"M-20 15h5v5h-5ZM-15 20h5v5h-5ZM-10 25h15v5h-15ZM-5 30h25v5h-25ZM0 35h35v5h-35ZM5 40h45v5h-45ZM10 45h55v5h-55Z","hole":"M10 35h10v5h-10ZM15 40h20v5h-20Z"},"flat":{"fill":"M-10 35h15v5h-15ZM-5 40h40v5h-40ZM5 45h55v5h-55Z","hole":""},"swl":{"fill":"M-15 10h5v5h-5ZM-15 15h5v5h-5ZM-10 20h10v5h-10ZM-5 25h20v5h-20ZM0 30h25v5h-25ZM0 35h40v5h-40ZM5 40h45v5h-45ZM10 45h55v5h-55Z","hole":"M10 30h5v5h-5ZM10 35h15v5h-15ZM15 40h25v5h-25Z"},"swr":{"fill":"M10 10h5v5h-5ZM10 15h5v5h-5ZM10 20h10v5h-10ZM10 25h20v5h-20ZM10 30h30v5h-30ZM10 35h35v5h-35ZM10 40h45v5h-45ZM10 45h55v5h-55Z","hole":"M20 30h10v5h-10ZM20 35h20v5h-20ZM20 40h25v5h-25Z"},"tf":{"fill":"M-10 10h5v5h-5ZM-5 15h5v5h-5ZM0 20h10v5h-10ZM0 25h20v5h-20ZM5 30h25v5h-25ZM5 35h40v5h-40ZM5 40h50v5h-50ZM10 45h55v5h-55Z","hole":"M15 30h5v5h-5ZM15 35h15v5h-15ZM15 40h30v5h-30Z"}},"R":{"base":{"fill":"M135 10h5v5h-5ZM130 15h5v5h-5ZM125 20h10v5h-10ZM115 25h20v5h-20ZM105 30h25v5h-25ZM90 35h40v5h-40ZM80 40h50v5h-50ZM70 45h55v5h-55Z","hole":"M115 30h5v5h-5ZM105 35h15v5h-15ZM90 40h30v5h-30Z"},"tw":{"fill":"M150 15h5v5h-5ZM145 20h5v5h-5ZM130 25h15v5h-15ZM115 30h25v5h-25ZM100 35h35v5h-35ZM85 40h45v5h-45ZM70 45h55v5h-55Z","hole":"M115 35h10v5h-10ZM100 40h20v5h-20Z"},"flat":{"fill":"M130 35h15v5h-15ZM100 40h40v5h-40ZM75 45h55v5h-55Z","hole":""},"swl":{"fill":"M120 10h5v5h-5ZM120 15h5v5h-5ZM115 20h10v5h-10ZM105 25h20v5h-20ZM95 30h30v5h-30ZM90 35h35v5h-35ZM80 40h45v5h-45ZM70 45h55v5h-55Z","hole":"M105 30h10v5h-10ZM95 35h20v5h-20ZM90 40h25v5h-25Z"},"swr":{"fill":"M145 10h5v5h-5ZM145 15h5v5h-5ZM135 20h10v5h-10ZM120 25h20v5h-20ZM110 30h25v5h-25ZM95 35h40v5h-40ZM85 40h45v5h-45ZM70 45h55v5h-55Z","hole":"M120 30h5v5h-5ZM110 35h15v5h-15ZM95 40h25v5h-25Z"},"tf":{"fill":"M140 10h5v5h-5ZM135 15h5v5h-5ZM125 20h10v5h-10ZM115 25h20v5h-20ZM105 30h25v5h-25ZM90 35h40v5h-40ZM80 40h50v5h-50ZM70 45h55v5h-55Z","hole":"M115 30h5v5h-5ZM105 35h15v5h-15ZM90 40h30v5h-30Z"}}},"nose":"M60 120h5v5h-5ZM65 120h5v5h-5ZM65 125h5v5h-5ZM65 130h5v5h-5ZM70 120h5v5h-5Z"},"hulk":{"vbW":135,"vbH":152.5,"cell":5,"clipY":135,"head":"M35 45h65v5h-65ZM15 50h105v5h-105ZM15 55h105v5h-105ZM15 60h105v5h-105ZM15 65h105v5h-105ZM15 70h105v5h-105ZM15 75h105v5h-105ZM15 80h105v5h-105ZM10 85h115v5h-115ZM5 90h35v5h-35ZM55 90h25v5h-25ZM95 90h35v5h-35ZM5 95h35v5h-35ZM55 95h25v5h-25ZM95 95h35v5h-35ZM5 100h125v5h-125ZM0 105h135v5h-135ZM0 110h135v5h-135ZM0 115h135v5h-135ZM0 120h60v5h-60ZM75 120h60v5h-60ZM0 125h65v5h-65ZM70 125h65v5h-65ZM5 130h125v5h-125Z","fix":"M0 125h25v5h-25ZM110 125h25v5h-25ZM-5 130h35v5h-35ZM105 130h35v5h-35ZM-5 135h35v5h-35ZM105 135h35v5h-35ZM0 140h25v5h-25ZM110 140h25v5h-25Z","notch":"M5 135h5v5h-5ZM20 135h5v5h-5ZM115 135h5v5h-5ZM130 135h5v5h-5ZM5 140h5v5h-5ZM20 140h5v5h-5ZM115 140h5v5h-5ZM130 140h5v5h-5Z","around":"M-5 120h35v5h-35ZM105 120h35v5h-35ZM-10 125h45v5h-45ZM100 125h45v5h-45ZM-10 130h45v5h-45ZM100 130h45v5h-45ZM-10 135h45v5h-45ZM100 135h45v5h-45ZM-10 140h45v5h-45ZM100 140h45v5h-45ZM-5 145h35v5h-35ZM105 145h35v5h-35Z","lid":"M80 90h15v5h-15ZM80 95h15v5h-15Z","lids":"M40 90h15v5h-15ZM80 90h15v5h-15ZM40 95h15v5h-15ZM80 95h15v5h-15Z","ears":{"L":{"base":{"fill":"M0 15h5v5h-5ZM5 20h5v5h-5ZM5 25h10v5h-10ZM5 30h20v5h-20ZM10 35h25v5h-25ZM10 40h40v5h-40ZM10 45h50v5h-50ZM15 50h55v5h-55Z","hole":"M20 35h5v5h-5ZM20 40h15v5h-15ZM20 45h30v5h-30Z"},"tw":{"fill":"M-15 20h5v5h-5ZM-10 25h5v5h-5ZM-5 30h15v5h-15ZM0 35h25v5h-25ZM5 40h35v5h-35ZM10 45h45v5h-45ZM15 50h55v5h-55Z","hole":"M15 40h10v5h-10ZM20 45h20v5h-20Z"},"flat":{"fill":"M-5 40h15v5h-15ZM0 45h40v5h-40ZM10 50h55v5h-55Z","hole":""},"swl":{"fill":"M-10 15h5v5h-5ZM-10 20h5v5h-5ZM-5 25h10v5h-10ZM0 30h20v5h-20ZM5 35h25v5h-25ZM5 40h40v5h-40ZM10 45h45v5h-45ZM15 50h55v5h-55Z","hole":"M15 35h5v5h-5ZM15 40h15v5h-15ZM20 45h25v5h-25Z"},"swr":{"fill":"M15 15h5v5h-5ZM15 20h5v5h-5ZM15 25h10v5h-10ZM15 30h20v5h-20ZM15 35h30v5h-30ZM15 40h35v5h-35ZM15 45h45v5h-45ZM15 50h55v5h-55Z","hole":"M25 35h10v5h-10ZM25 40h20v5h-20ZM25 45h25v5h-25Z"},"tf":{"fill":"M-5 15h5v5h-5ZM0 20h5v5h-5ZM5 25h10v5h-10ZM5 30h20v5h-20ZM10 35h25v5h-25ZM10 40h40v5h-40ZM10 45h50v5h-50ZM15 50h55v5h-55Z","hole":"M20 35h5v5h-5ZM20 40h15v5h-15ZM20 45h30v5h-30Z"}},"R":{"base":{"fill":"M130 15h5v5h-5ZM125 20h5v5h-5ZM120 25h10v5h-10ZM110 30h20v5h-20ZM100 35h25v5h-25ZM85 40h40v5h-40ZM75 45h50v5h-50ZM65 50h55v5h-55Z","hole":"M110 35h5v5h-5ZM100 40h15v5h-15ZM85 45h30v5h-30Z"},"tw":{"fill":"M145 20h5v5h-5ZM140 25h5v5h-5ZM125 30h15v5h-15ZM110 35h25v5h-25ZM95 40h35v5h-35ZM80 45h45v5h-45ZM65 50h55v5h-55Z","hole":"M110 40h10v5h-10ZM95 45h20v5h-20Z"},"flat":{"fill":"M125 40h15v5h-15ZM95 45h40v5h-40ZM70 50h55v5h-55Z","hole":""},"swl":{"fill":"M115 15h5v5h-5ZM115 20h5v5h-5ZM110 25h10v5h-10ZM100 30h20v5h-20ZM90 35h30v5h-30ZM85 40h35v5h-35ZM75 45h45v5h-45ZM65 50h55v5h-55Z","hole":"M100 35h10v5h-10ZM90 40h20v5h-20ZM85 45h25v5h-25Z"},"swr":{"fill":"M140 15h5v5h-5ZM140 20h5v5h-5ZM130 25h10v5h-10ZM115 30h20v5h-20ZM105 35h25v5h-25ZM90 40h40v5h-40ZM80 45h45v5h-45ZM65 50h55v5h-55Z","hole":"M115 35h5v5h-5ZM105 40h15v5h-15ZM90 45h25v5h-25Z"},"tf":{"fill":"M135 15h5v5h-5ZM130 20h5v5h-5ZM120 25h10v5h-10ZM110 30h20v5h-20ZM100 35h25v5h-25ZM85 40h40v5h-40ZM75 45h50v5h-50ZM65 50h55v5h-55Z","hole":"M110 35h5v5h-5ZM100 40h15v5h-15ZM85 45h30v5h-30Z"}}},"nose":"M60 120h5v5h-5ZM65 120h5v5h-5ZM65 125h5v5h-5ZM70 120h5v5h-5Z"}};
  const EARV = ["base", "tw", "flat", "swl", "swr", "tf"];
  const EAR_FX = ["twitch", "flat", "swivel", "tufts"];
  const pick = () => MASCOTS[THEME_EVERYWHERE_OPTS.cat] ? THEME_EVERYWHERE_OPTS.cat : (Math.random() < 0.5 ? "heva" : "hulk");

  // The glow is an SVG filter INSIDE the drawing, then masks: eyes, nose, ear hollows, toes and the
  // outline around the paws stay real holes (a CSS drop-shadow would fill them back). The red/cyan
  // layers carry the same masks, otherwise their "screen" blend would light the eyes up again.
  // Closed-eye line: bottom row of the eyelid, half a cell high (cut out with a mask).
  const slitOf = (d) => {
    const r = [...String(d).matchAll(/M(-?[\d.]+) (-?[\d.]+)h([\d.]+)v([\d.]+)/g)].map((m) => m.slice(1).map(Number));
    if (!r.length) return "";
    const yb = Math.max(...r.map((q) => q[1]));
    return r.filter((q) => q[1] === yb).map(([x, y, w, h]) => `M${x} ${y + h * .3}h${w}v${h * .5}h-${w}Z`).join("");
  };
  const catSvg = (m, cls, sc) => {
    const p = MASCOTS[m], u = cls + Math.random().toString(36).slice(2, 7);
    const X = -p.vbW, Y = -p.vbH, W3 = 3 * p.vbW, H3 = 3 * p.vbH, F = `url(#nl-f-${u})`;
    const g1 = FX.glow * 0.25 * sc, g2 = FX.glow * 0.5 * sc; // stdDeviation = CSS radius / 2
    const mk = (id, d) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="${X}" y="${Y}" width="${W3}" height="${H3}">` +
      `<rect x="${X}" y="${Y}" width="${W3}" height="${H3}" fill="#fff"/><path d="${d}" fill="#000"/></mask>`;
    let earDefs = "", earG = "";
    ["L", "R"].forEach((sd) => EARV.forEach((v) => {
      const e = p.ears[sd][v], id = `nl-e${sd}${v}-${u}`;
      earDefs += mk(id, e.hole);
      earG += `<g class="ear" data-s="${sd}" data-v="${v}" style="display:${v === "base" ? "inline" : "none"}" mask="url(#${id})">` +
        `<g filter="${F}"><path fill="currentColor" d="${e.fill}"/></g></g>`;
    }));
    return `<svg viewBox="0 0 ${p.vbW} ${p.vbH}" class="cat ${cls}" style="--nod:${NOD * p.cell}px"><defs>
      <clipPath id="nl-cut-${u}"><rect x="${-p.vbW * .4}" y="${-p.vbH * .5}" width="${p.vbW * 1.8}" height="${p.clipY + p.vbH * .5}"/></clipPath>
      <filter id="nl-f-${u}" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB">
        <feDropShadow dx="0" dy="0" stdDeviation="${g1}" flood-color="currentColor"/>
        <feDropShadow dx="0" dy="0" stdDeviation="${g2}" flood-color="currentColor"/></filter>
      ${mk(`nl-m-${u}`, p.lids + p.nose)}${mk(`nl-s-${u}`, slitOf(p.lid))}${mk(`nl-a-${u}`, p.around)}${mk(`nl-n-${u}`, p.notch)}${earDefs}</defs>
      <g mask="url(#nl-a-${u})"><g clip-path="url(#nl-cut-${u})"><g class="head">
        <g mask="url(#nl-m-${u})"><g filter="${F}"><path fill="currentColor" d="${p.head}"/></g></g>
        ${earG}
        <g mask="url(#nl-s-${u})"><g filter="${F}"><path class="lid" fill="currentColor" d="${p.lid}"/></g></g>
      </g></g></g>
      <g mask="url(#nl-n-${u})"><g filter="${F}"><path fill="currentColor" d="${p.fix}"/></g></g></svg>`;
  };

  // Ears: switch from one drawing to the next, cell by cell, on the 3 layers at once.
  // Timers only run while the veil is shown, and stop when the connection comes back.
  let earT = [];
  const earSet = (sd, v) => catbox.querySelectorAll(`.ear[data-s="${sd}"]`).forEach((g) => { g.style.display = g.dataset.v === v ? "inline" : "none"; });
  const earSeq = (seq) => seq.forEach(([ms, st]) => earT.push(setTimeout(() => Object.keys(st).forEach((sd) => earSet(sd, st[sd])), ms)));
  const earFx = (fx) => {
    const B = { L: "base", R: "base" };
    if (fx === "twitch") {
      const sd = Math.random() < 0.5 ? "L" : "R";
      earSeq([[0, { [sd]: "tw" }], [110, { [sd]: "base" }], [230, { [sd]: "tw" }], [340, { [sd]: "base" }]]);
    } else if (fx === "flat") earSeq([[0, { L: "flat", R: "flat" }], [1300, B]]);
    else if (fx === "swivel") {
      const v = Math.random() < 0.5 ? "swl" : "swr", w = v === "swl" ? "swr" : "swl";
      earSeq([[0, { L: v, R: v }], [800, B], [1000, { L: w, R: w }], [1700, B]]);
    } else earSeq([0, 180, 360, 540, 720, 900].map((ms, i) => [ms, i % 2 ? B : { L: "tf", R: "tf" }]).concat([[1080, B]]));
  };
  const earLoop = () => {
    earFx(EAR_FX[Math.floor(Math.random() * EAR_FX.length)]);
    earT.push(setTimeout(earLoop, 2500 + Math.random() * 3500));
  };
  const earStop = () => { earT.forEach(clearTimeout); earT = []; };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const CSS = `
  :host{all:initial}
  .veil{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;
    pointer-events:none;opacity:0;transition:opacity .5s;
    -webkit-backdrop-filter:blur(${FX.blur}px) grayscale(${FX.desat});backdrop-filter:blur(${FX.blur}px) grayscale(${FX.desat});
    background:rgba(var(--neo-rgb-bg,var(--rgb-primary-background-color,0,0,0)),${FX.dim});--c:var(--success-color,hsl(${FX.hue} 90% 62%));--g:${FX.glow}px;--s:${FX.split}px;color:var(--c);
    font-family:var(--primary-font-family,'Orbitron','Eurostile','Bahnschrift','DIN Alternate','Franklin Gothic Medium',system-ui,sans-serif)}
  .veil[hidden]{display:none}
  .on{opacity:1;animation:boot .9s steps(1) both}
  .veil::after{content:'';position:absolute;inset:0;pointer-events:none;opacity:${FX.scan};mix-blend-mode:overlay;
    background:repeating-linear-gradient(0deg,rgba(255,255,255,.9) 0 1px,transparent 1px 4px);background-size:100% 4px;animation:scan 7s linear infinite}
  @keyframes boot{0%{opacity:0}8%{opacity:.6}14%{opacity:.1}22%{opacity:.9}30%{opacity:.4}40%,100%{opacity:1}}
  @keyframes scan{to{background-position:0 160px}}
  .catbox{position:relative;width:min(${FX.size}px,45vw)}
  .cat{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .rd,.cy{mix-blend-mode:screen;opacity:.75}
  .rd{color:var(--error-color,#ff2d6b);animation:rd ${FX.cycle}s steps(1) infinite}
  .cy{color:var(--info-color,#00e5ff);animation:cy ${FX.cycle}s steps(1) infinite}
  .main{animation:jit ${FX.cycle}s steps(1) infinite}
  @keyframes rd{0%,100%{transform:translate(calc(var(--s)*-1),0)}17%{transform:translate(calc(var(--s)*-1.8),1px)}35%{transform:translate(calc(var(--s)*-.4),0)}61%{transform:translate(calc(var(--s)*-1.5),-1px)}82%{transform:translate(calc(var(--s)*-.8),0)}}
  @keyframes cy{0%,100%{transform:translate(var(--s),0)}22%{transform:translate(calc(var(--s)*.4),-1px)}44%{transform:translate(calc(var(--s)*1.7),0)}70%{transform:translate(calc(var(--s)*.9),1px)}88%{transform:translate(calc(var(--s)*1.4),0)}}
  @keyframes jit{0%,100%{transform:none;clip-path:none;opacity:1}12%{clip-path:inset(18% 0 52% 0);transform:translateX(3px)}15%{clip-path:none;transform:none}48%{opacity:.7}50%{opacity:1}63%{clip-path:inset(60% 0 8% 0);transform:translateX(-4px)}66%{clip-path:none;transform:none}}
  .head{animation:nod 7s ease-in-out infinite}
  @keyframes nod{0%,60%{transform:translateY(0)}72%{transform:translateY(var(--nod))}84%,100%{transform:translateY(0)}}
  .lid{transform-box:fill-box;transform-origin:center top;transform:scaleY(0)}
  .wink .lid{animation:wink .5s ease-in-out 2}
  @keyframes wink{0%,100%{transform:scaleY(0)}50%{transform:scaleY(1)}}
  .msg{text-align:center;text-shadow:0 0 calc(var(--g)*.4) var(--c),0 0 var(--g) var(--c)}
  .msg b{display:block;font-size:clamp(22px,6vw,44px);letter-spacing:.22em;font-weight:700;color:var(--primary-text-color,#fff)}
  .msg span{display:block;margin-top:10px;font:clamp(12px,2.6vw,18px) var(--ha-font-family-code,'JetBrains Mono','Cascadia Mono','Consolas','SF Mono',ui-monospace,monospace);letter-spacing:.18em;color:var(--c)}
  @media (prefers-reduced-motion:reduce){.veil *,.veil::after,.on{animation:none !important}}`;

  let host, veil, catbox, title, cnt, tick, outT, showT, t0;
  const build = () => {
    host = document.createElement("div");
    host.id = "theme-everywhere-lost";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${CSS}</style><div class="veil" hidden role="status" aria-live="polite">
      <div class="catbox"></div>
      <div class="msg"><b></b><span></span></div></div>`;
    document.body.appendChild(host);
    veil = root.querySelector(".veil");
    catbox = root.querySelector(".catbox");
    title = root.querySelector(".msg b");
    cnt = root.querySelector(".msg span");
  };
  const count = () => {
    const s = Math.floor((Date.now() - t0) / 1000);
    cnt.textContent = "reconnecting · " + String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  };
  const show = () => {
    if (!host) build();
    clearTimeout(outT);
    earStop();
    const m = pick(), p = MASCOTS[m];
    const w = Math.min(FX.size, innerWidth * 0.45);
    const sc = p.vbW / w; // viewBox units per displayed pixel, to size the glow in px
    catbox.style.aspectRatio = p.vbW + "/" + p.vbH;
    catbox.innerHTML = catSvg(m, "rd", sc) + catSvg(m, "cy", sc) + catSvg(m, "main", sc);
    if (!calm.matches) earT.push(setTimeout(earLoop, 1500));
    title.textContent = "SIGNAL LOST";
    count();
    tick = setInterval(count, 1000);
    veil.classList.remove("wink", "on");
    veil.hidden = false;
    void veil.offsetWidth;
    veil.classList.add("on");
  };
  const hide = () => {
    clearInterval(tick);
    earStop();
    title.textContent = "SIGNAL RESTORED";
    cnt.textContent = "connection · ok";
    veil.classList.add("wink");
    outT = setTimeout(() => {
      veil.classList.remove("on");
      outT = setTimeout(() => { veil.hidden = true; veil.classList.remove("wink"); }, 500);
    }, OUT);
  };

  // State read from hass.connected (set by the frontend on disconnected/ready): no listener to
  // re-attach if the connection object changes.
  let down = false, shown = false;
  setInterval(() => {
    const hass = document.querySelector("home-assistant")?.hass;
    if (!hass) return;
    if (hass.connected === false && !down) {
      down = true;
      t0 = Date.now();
      showT = setTimeout(() => { shown = true; show(); }, DELAY);
    } else if (hass.connected !== false && down) {
      down = false;
      clearTimeout(showT);
      if (shown) { shown = false; hide(); }
    }
  }, 250);
})();
