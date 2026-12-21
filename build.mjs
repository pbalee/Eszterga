// Webes rész fordítása: src -> www (Electron és Android is ezt használja)
import * as esbuild from 'esbuild';
import { writeNotices } from './scripts/notices.mjs';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'fs';

const watch = process.argv.includes('--watch');
mkdirSync('www', { recursive: true });
writeFileSync('src/samples.gen.js',
  '// automatikusan generált (build.mjs)\nexport const SAMPLES = ' + JSON.stringify({
    L: readFileSync('samples/pelda/bal.nc', 'utf8'),
    R: readFileSync('samples/pelda/jobb.nc', 'utf8'),
    MT: readFileSync('samples/pelda/esztergamaro.nc', 'utf8'),
    H: readFileSync('samples/pelda/tengely.nc', 'utf8'),
  }) + ';\n');
const copy = () => { copyFileSync('src/index.html', 'www/index.html'); copyFileSync('src/app.css', 'www/app.css'); copyFileSync('LICENSE', 'www/LICENSE.txt'); copyOcr(); };
// szövegfelismerő (Program fényképről): a Tesseract fájljai a www mellé – csak akkor töltődnek be, ha használod.
// A nyelvi adat base64-ben, hogy minden platformon szövegként (fetch / Electron readAppFile) betölthető legyen.
let ocrDone = false;
function copyOcr() {
  if (ocrDone) return; ocrDone = true;
  const src = {
    'ocr-main.js': 'node_modules/tesseract.js/dist/tesseract.min.js',
    'ocr-worker.js': 'node_modules/tesseract.js/dist/worker.min.js',
    'ocr-core.js': 'node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',
  };
  for (const [to, from] of Object.entries(src)) {
    if (!existsSync(from)) { console.warn('OCR: hiányzik ' + from + ' (npm install?)'); return; }
    // a forrástérkép-hivatkozást kivesszük (a .map nincs mellette)
    let txt = readFileSync(from, 'utf8').replace(/\n\/\/# sourceMappingURL=\S+\s*$/, '\n');
    // tesseract.js hiba: a nyelvi objektumnál ({ code, data }) az inicializálás a data-t adja át nyelvnévként – a code kell
    if (to === 'ocr-worker.js') {
      const bug = 'return"string"==typeof t?t:t.data})).join("+")';
      if (txt.includes(bug)) txt = txt.replace(bug, 'return"string"==typeof t?t:t.code})).join("+")');
      else console.warn('OCR: a worker javítása nem alkalmazható (új tesseract.js verzió?)');
    }
    writeFileSync('www/' + to, txt);
  }
  writeFileSync('www/ocr-eng.b64', readFileSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz').toString('base64'));
}
const opts = {
  entryPoints: ['src/app.js'], bundle: true, outfile: 'www/app.js', format: 'iife',
  target: ['chrome100'], minify: !watch, sourcemap: watch ? 'inline' : false, metafile: true,
  plugins: [{ name: 'copy', setup(b) { b.onEnd(() => copy()); } }],
};
if (watch) { const ctx = await esbuild.context(opts); await ctx.watch(); console.log('figyelés…'); }
else {
  const r = await esbuild.build(opts);
  const ver = JSON.parse(readFileSync('package.json', 'utf8')).version;
  const n = writeNotices(r.metafile, ver);
  console.log(`www/ kész (licencjegyzék: ${n.bundled} beépített csomag, ${n.runtime} futtatókörnyezet)`);
}
