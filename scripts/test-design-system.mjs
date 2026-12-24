import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');
const app = read('app.js');
const engine = read('engine.js');
const play = read('play.js');
const css = read('style.css');
const palette = read('sami-color-icon.js');
const paletteCss = read('sami-color-icon.css');
const colorBridge = read('sami-colors.js');
const hubCss = read('digital-hub.css');
const middleware = read('functions/_middleware.js');
const nav = read('navgroups.js');
const navCss = read('navgroups.css');
const puzzles = read('puzzles.html');
const levelsIndex = read('levels/index.html');
const levelsRoot = read('levels.html');
const openings = read('openings.html');
const sw = read('sw.js');
const version = JSON.parse(read('version.json')).version;
const html = read('index.html');
const en = read('en/index.html');
const es = read('es/index.html');

for (const token of ['--ui-cyan','--ui-teal','--ui-gold','--ui-radius','--ui-focus','--ui-bg','--ui-panel','--ui-muted']) {
  assert.ok(css.includes(token), 'missing design token ' + token);
}
for (const selector of ['html[data-theme="dark"]','html[data-theme="light"]','html[data-jqt="olive"]','html[data-jqt="rose"]','body :where(.card,.panel,.tool-card','.dh-console','.dh-board','.dh-card:hover','prefers-reduced-motion']) {
  assert.ok(css.includes(selector), 'missing design rule ' + selector);
}
assert.ok(app.includes("root.setAttribute('data-theme', mode)") && app.includes("root.setAttribute('data-color-mode', mode)"), 'day/night controller must apply global appearance attributes');
assert.ok(app.includes("localStorage.getItem('sami.a11y.v2')") && app.includes('function byClock()'), 'appearance preference and automatic day/night fallback must remain available');
assert.ok(colorBridge.includes("document.addEventListener('sami:theme'") && colorBridge.includes("localStorage.getItem('sami:theme')"), 'digital palette selector must bridge and restore saved palette');
assert.ok(colorBridge.includes('var SITE_WIDE_THEME_LAYER') && colorBridge.includes('MODE + SITE_WIDE_THEME_LAYER'), 'live theme bridge must override legacy mode layer');
assert.ok(!colorBridge.includes('.dh-card:not(#sami-x)') && !colorBridge.includes('color:#eef6f8!important'), 'light mode must not inherit forced white text from legacy card overrides');
assert.ok(css.includes('IBM+Plex+Sans+Arabic') && css.includes('var(--font-ar)'), 'global Arabic typography must use IBM Plex Sans Arabic');
assert.ok(palette.includes('sc-digital-icon') && palette.includes('M11 13h18M11 20h18M11 27h18'), 'palette trigger must use the digital control icon');
assert.ok(!palette.includes('sc-wheel-icon') && !palette.includes('#54dfd2') && !palette.includes('#59bdf4'), 'legacy rainbow wheel icon must be removed');
assert.ok(palette.includes('أزرق ليلي') && palette.includes('محيطي عميق') && !palette.includes('#9a2a4c') && !palette.includes('#5a3eb6') && !palette.includes('#a64912'), 'palette must avoid rainbow-like pink, purple and orange accents');
assert.ok(palette.includes('١٦ سمة') && (palette.split('k:').length - 1) === 16, 'palette must retain sixteen coordinated themes');
assert.ok(palette.includes('document.dispatchEvent(new CustomEvent("sami:theme"'), 'first-load palette selection must synchronize the global theme bridge');
assert.ok(paletteCss.includes('.sc-digital-icon') && paletteCss.includes('.sc-menu-head') && paletteCss.includes('position:fixed'), 'digital icon and viewport-anchored palette panel styles must exist');
assert.ok(hubCss.includes('rgba(45,195,244') && hubCss.includes('.dh-card:hover'), 'live dashboard must use the Digital Arena cyan/navy system');
assert.ok(middleware.includes("host.endsWith('.mawso3at-alshatranj.pages.dev')") && middleware.includes('isProjectPreview'), 'branch preview hosts must bypass production redirect');
assert.ok(middleware.includes("host !== 'mawso3at-alshatranj.pages.dev'"), 'production Pages hostname must retain its existing redirect behavior');
assert.ok(css.includes('grid-template-areas:"top top" "clock board" "date board"'), 'clock and mini-board must not overlap');
const swVersion = (sw.match(/var VERSION = '([^']+)'/) || [])[1];
assert.equal(swVersion, version, 'service worker and app version must match');
for (const asset of ['/sami-colors.js','/sami-color-icon.js','/sami-color-icon.css','/digital-hub.js','/digital-hub.css']) {
  assert.ok(sw.includes("'" + asset + "'"), 'offline shell missing ' + asset);
}
for (const [locale, page] of [['Arabic',html],['English',en],['Spanish',es]]) {
  assert.ok(page.includes('style.css?v=96') && page.includes('sami-colors.js?v=101') && page.includes('sami-color-icon.js?v=10') && page.includes('sami-color-icon.css?v=9') && page.includes('digital-hub.css?v=6') && page.includes('digital-hub.js?v=5'), locale + ' homepage must load synchronized digital assets');
}
assert.ok(html.includes('data-dh-mini-board') && read('digital-hub.js').includes('function buildMiniBoard') && read('digital-hub.js').includes('buildMiniBoard();'), 'homepage must generate a complete 8x8 mini chessboard');
assert.ok(hubCss.includes('grid-template-columns:repeat(8,minmax(0,1fr))') && hubCss.includes('.dh-square.is-dark'), 'mini chessboard must render an aligned 8x8 grid');
assert.ok(hubCss.includes('arenaSweep') && hubCss.includes('.dh-square[data-signal="1"]') && read('digital-hub.js').includes("board.classList.toggle('is-flipped')") && read('digital-hub.js').includes("event.key==='Enter'||event.key===' '"), 'Digital Arena board must support mouse and keyboard orientation toggling');
assert.ok(hubCss.includes('linear-gradient(135deg,#06111e') && hubCss.includes('.dh-card:before'), 'Digital Arena must use the rebuilt cinematic interface system');
assert.ok(html.includes('class="lang-icon"') && css.includes('.lang-icon svg'), 'language selector must use a scalable digital globe icon');
assert.ok(!html.includes('data-page="mystats">إحصائياتي</a></div>'), 'stats navigation must not be duplicated outside the account group');
assert.ok(nav.includes("e.key === 'ArrowDown'") && nav.includes("e.key === 'Escape'") && nav.includes("e.key === 'Home'") && nav.includes("e.key === 'End'"), 'navigation menus must support keyboard open, escape, and positional navigation');
assert.ok(navCss.includes(':focus-visible') && navCss.includes('var(--ui-panel'), 'navigation menus must use theme tokens and visible keyboard focus');
assert.ok([levelsIndex,levelsRoot].every(page => page.includes('href="/style.css?v=96"') && page.includes('src="/engine.js"') && page.includes('src="/release.js"') && page.includes('sami-colors.js?v=101') && page.includes('sami-color-icon.js?v=10') && page.includes('sami-color-icon.css?v=9') && !page.includes('install-panel.js')), 'level pages must load root assets and current theme assets without missing scripts');
assert.ok(css.includes('body[data-page="puzzles"] .board-wrap') && css.includes('body[data-page="openings"] .op-grid>.panel'), 'Digital Arena workspace styling must cover puzzles and opening explorer');
assert.ok(puzzles.includes('style.css?v=96') && openings.includes('style.css?v=96'), 'puzzle and opening pages must load the current shared design system');
assert.ok(engine.includes("setAttribute('role', 'grid')") && engine.includes("setAttribute('role', 'gridcell')") && engine.includes("setAttribute('aria-label', sqName(i)"), 'chessboards must expose accessible grid and square semantics');
assert.ok(play.includes('Keyboard operation for the live game board') && play.includes("e.key === 'ArrowRight'") && play.includes("active.click()"), 'live game must support arrow navigation and keyboard square selection');
assert.ok(css.includes('#playBoard .sq:focus-visible'), 'keyboard focus must remain visible on the live board');
assert.ok(html.includes('engine.js?v=4') && html.includes('play.js?v=14') && en.includes('engine.js?v=4') && en.includes('play.js?v=14') && es.includes('engine.js?v=4') && es.includes('play.js?v=14'), 'homepage must load the current chessboard accessibility scripts');
assert.ok(html.includes('id="playMoveList"') && play.includes('function renderMoveList()') && play.includes('renderMoveList();') && play.includes("T('play_no_moves')"), 'live move history must render and synchronize with game state');
assert.ok([html,en,es].every(page => page.includes('id="playMoveList"') && page.includes('id="playResult"') && page.includes('id="playResultOutcome"') && page.includes('id="playResultMoves"')), 'live move history and post-game summary must exist in all three localized homepages');
assert.ok([html,en,es].every(page => /<p id="playStatus"[^>]*data-i18n="play_loading"/.test(page)), 'initial chess loading status must be localized in all three homepages');
assert.ok(css.includes('.play-move-list') && html.includes('data-i18n="play_move_history"'), 'move history must be styled and localized');
assert.ok(['lang/ar.json','lang/en.json','lang/es.json'].every(p => read(p).includes('play_move_history') && read(p).includes('play_no_moves')), 'move history labels must exist in all supported languages');
assert.ok(html.includes('id="playResult"') && html.includes('id="playResultOutcome"') && play.includes('function renderGameResult(key)') && play.includes('renderGameResult(key);'), 'post-game summary must report result and move count');
assert.ok(['lang/ar.json','lang/en.json','lang/es.json'].every(p => read(p).includes('play_result_title') && read(p).includes('play_result_moves')), 'post-game summary must be localized in all supported languages');
console.log('Digital design system, typography, navigation accessibility, puzzle/opening workspaces, keyboard chess play, live move history, post-game summary, preview routing and offline shell tests passed.');
