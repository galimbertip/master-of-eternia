/*
 * GPverse — Masters of Eternia TCG — build di rilascio
 * Unisce i sorgenti in un unico game.js, lo offusca e prepara la cartella dist/.
 * Il sorgente leggibile resta in src/; dist/ è quello che si pubblica.
 *   npm run build
 */
'use strict';
const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SOURCES = ['version.js', 'cards.js', 'art.js', 'engine.js', 'collection.js', 'ai.js', 'ui.js', 'main.js'];

const versionSrc = fs.readFileSync(path.join(ROOT, 'src/version.js'), 'utf8');
const VERSION = (versionSrc.match(/APP_VERSION\s*=\s*'([^']+)'/) || [])[1];
if (!VERSION) throw new Error('APP_VERSION non trovata in src/version.js');

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
if (pkg.version !== VERSION) {
  throw new Error('Versione diversa: package.json ' + pkg.version + ' / src/version.js ' + VERSION);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'css'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'icons'), { recursive: true });

// 1. bundle + offuscamento
const bundle = SOURCES.map((f) => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')).join('\n;\n');
const obf = JavaScriptObfuscator.obfuscate(bundle, {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.5,
  deadCodeInjection: false,
  identifierNamesGenerator: 'hexadecimal',
  renameGlobals: false,
  stringArray: true,
  stringArrayEncoding: ['base64'],
  stringArrayThreshold: 0.75,
  transformObjectKeys: false,
  unicodeEscapeSequence: false
}).getObfuscatedCode();

const banner =
  '/*! GPverse — Masters of Eternia TCG v' + VERSION + ' — (c) GP. Build offuscata. */\n' +
  'var GP_BRAND="GPverse",GP_APP_VERSION="' + VERSION + '";\n';
fs.writeFileSync(path.join(DIST, 'game.js'), banner + obf);

// 2. index.html con un solo script
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
html = html.replace(/<!-- BUILD:SCRIPTS -->[\s\S]*<!-- \/BUILD:SCRIPTS -->/, '<script src="game.js?v=' + VERSION + '"></script>');
html = html.replace('css/style.css', 'css/style.css?v=' + VERSION);
fs.writeFileSync(path.join(DIST, 'index.html'), html);

// 3. service worker con gli asset di build
let sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
sw = sw.replace(/moe-tcg-v[\d.]+/, 'moe-tcg-v' + VERSION);
sw = sw.replace(/\/\* BUILD:ASSETS \*\/[\s\S]*\/\* \/BUILD:ASSETS \*\//, "'./game.js?v=" + VERSION + "', './css/style.css?v=" + VERSION + "'");
fs.writeFileSync(path.join(DIST, 'sw.js'), sw);

// 4. file statici
fs.copyFileSync(path.join(ROOT, 'css/style.css'), path.join(DIST, 'css/style.css'));
fs.copyFileSync(path.join(ROOT, 'manifest.webmanifest'), path.join(DIST, 'manifest.webmanifest'));
for (const f of fs.readdirSync(path.join(ROOT, 'icons'))) {
  fs.copyFileSync(path.join(ROOT, 'icons', f), path.join(DIST, 'icons', f));
}

const kb = (fs.statSync(path.join(DIST, 'game.js')).size / 1024).toFixed(0);
console.log('GPverse build v' + VERSION + ' → dist/ (game.js ' + kb + ' KB offuscato)');
