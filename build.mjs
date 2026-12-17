// Webes rész fordítása: src -> www (Electron és Android is ezt használja)
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'fs';

const watch = process.argv.includes('--watch');
mkdirSync('www', { recursive: true });
writeFileSync('src/samples.gen.js',
  '// automatikusan generált (build.mjs)\nexport const SAMPLES = ' + JSON.stringify({
    L: readFileSync('samples/pelda/bal.nc', 'utf8'),
    R: readFileSync('samples/pelda/jobb.nc', 'utf8'),
    MT: readFileSync('samples/pelda/esztergamaro.nc', 'utf8'),
  }) + ';\n');
const copy = () => { copyFileSync('src/index.html', 'www/index.html'); copyFileSync('src/app.css', 'www/app.css'); };
const opts = {
  entryPoints: ['src/app.js'], bundle: true, outfile: 'www/app.js', format: 'iife',
  target: ['chrome100'], minify: !watch, sourcemap: watch ? 'inline' : false,
  plugins: [{ name: 'copy', setup(b) { b.onEnd(() => copy()); } }],
};
if (watch) { const ctx = await esbuild.context(opts); await ctx.watch(); console.log('figyelés…'); }
else { await esbuild.build(opts); console.log('www/ kész'); }
