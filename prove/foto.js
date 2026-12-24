// uso: node foto.js <file.html> <out.png> [larghezza] [altezza] [scuro] [fullPage]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [file, out, w = 960, h = 900, scuro = '', full = '1'] = process.argv.slice(2);
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, colorScheme: scuro ? 'dark' : 'light', deviceScaleFactor: 1 });
  const err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.goto('file://' + file); await p.waitForTimeout(1800);
  await p.screenshot({ path: out, fullPage: full === '1' });
  console.log('errori:', err.length ? err : 'nessuno');
  await b.close();
})();
