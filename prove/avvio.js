const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: 300, height: 360 }, deviceScaleFactor: 1 });
  await p.goto('file://' + process.argv[2]);
  // fermo l'animazione ai tempi scelti
  for (const ms of [100, 400, 700, 800, 900, 1250]) {
    await p.evaluate((t) => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; }), ms);
    await p.screenshot({ path: `${process.argv[3]}/avvio-${String(ms).padStart(4, '0')}.png`, clip: { x: 0, y: 60, width: 300, height: 240 } });
  }
  await b.close();
})();
