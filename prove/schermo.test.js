// prove in Chromium di romana 0.6.0: misure di telefono e computer, chiaro e scuro
const { chromium } = require('playwright');
const FILE = 'file://' + process.argv[2], FOTO = process.argv[3];
const b64u = (s) => Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let ok = 0, ko = 0; const t = (nome, cond, extra = '') => { if (cond) ok++; else { ko++; console.log('NO  ' + nome, extra); } };
const MISURE = [[390, 844], [360, 640], [320, 568], [1280, 800]].filter(([w]) => !process.env.LARGHEZZA || process.env.LARGHEZZA.split(',').includes(String(w))); // LARGHEZZA=390 per un giro breve
const TEMI = [false, true].filter(s => !process.env.TEMA || process.env.TEMA === (s ? 'scuro' : 'chiaro')), fa = (b) => !process.env.BLOCCO || process.env.BLOCCO.split(',').includes(b); // BLOCCO: 03, 05, casi

function contiDoppi() { // due telefoni: stessa base, ognuno aggiunge "Marta"
  const p = (id, nome, u) => ({ id, nome, u }), m = (id, t, da, imp, desc, per, altro = {}) => ({ id, c: t, u: t, tipo: 'spesa', imp, da, desc, data: '2026-12-21', div: 'uguale', per, quote: null, ...altro });
  const base = { id: 'contoprova1', v: 1, nome: 'Weekend', valuta: '€', arr: 1, stato: 'aperto', creato: 1, uf: { nome: 1, valuta: 1, arr: 1, stato: 1 }, persone: [p('a1', 'Anna', 1), p('b1', 'Luca', 1)], mov: [m('m1', 2, 'a1', 3000, 'Benzina', ['a1', 'b1'])], log: [{ id: 'l1', t: 2, a: 'Anna', x: 'ha creato il conto' }] };
  const A = JSON.parse(JSON.stringify(base)), B = JSON.parse(JSON.stringify(base));
  A.persone.push(p('x2', 'Marta', 10)); A.mov.push(m('m2', 11, 'x2', 9000, 'Cena', ['a1', 'b1', 'x2'])); A.log.push({ id: 'l2', t: 11, a: 'Anna', x: 'ha aggiunto Cena 90,00 € (Marta)' });
  B.persone.push(p('x1', 'Marta', 12)); B.mov.push(m('m3', 13, 'b1', 6000, 'Museo', ['a1', 'b1', 'x1'])); B.log.push({ id: 'l3', t: 13, a: 'Luca', x: 'ha aggiunto Museo 60,00 € (Luca)' });
  return { A, B };
}

(async () => {
  const br = await chromium.launch({ channel: 'chrome' });
  if (fa('03')) for (const scuro of TEMI) for (const [w, h] of MISURE) {
    const et = `${w}x${h} ${scuro ? 'scuro' : 'chiaro'}`;
    const cx = await br.newContext({ viewport: { width: w, height: h }, colorScheme: scuro ? 'dark' : 'light', deviceScaleFactor: w > 1000 ? 1 : 2, hasTouch: w < 1000 });
    const p = await cx.newPage(); const err = [];
    p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
    const largo = async (dove) => { const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); t(`${et}: nessuno scorrimento orizzontale (${dove})`, d <= 0, d); };
    const foto = async (nome) => { if (FOTO && ((w === 390) || (w === 320 && !scuro))) await p.screenshot({ path: `${FOTO}/${nome}-${w}${scuro ? '-scuro' : ''}.png` }); };
    const tit = () => p.evaluate(() => document.querySelector('.foglio:not(.via) #tf')?.textContent || '');
    const fogli = () => p.evaluate(() => document.querySelectorAll('.foglio:not(.via)').length);
    const tocca = async (sel) => { await p.click(sel); await p.waitForTimeout(60); };

    await p.goto(FILE); await p.waitForTimeout(900);
    t(`${et}: avvio con il nome nuovo`, await p.evaluate(() => document.querySelector('#splash .wm')?.textContent) === 'romana' && await p.title() === 'romana');
    await foto('01-avvio'); await p.waitForTimeout(1100);
    t(`${et}: lo splash se ne va`, await p.evaluate(() => !document.querySelector('#splash')));
    t(`${et}: schermata vuota`, await p.evaluate(() => document.querySelector('.vuoto p').textContent === 'Facciamo alla romana?' && document.querySelector('.top .wm').textContent === 'romana'));
    t(`${et}: marchio 1.0 in testa, senza riquadro e nelle proporzioni giuste`, await p.evaluate(() => { const s = document.querySelector('.top .wm svg'), r = s.getBoundingClientRect(), m = document.querySelector('.top .tit').getBoundingClientRect(); return !document.querySelector('.q') && s.querySelectorAll('path').length === 3 && Math.abs(r.width / r.height - 129.15 / 28) < .02 && r.right <= m.right && getComputedStyle(s.querySelector('.scr')).fill === getComputedStyle(document.body).color; }));
    t(`${et}: tema`, await p.evaluate(() => document.documentElement.dataset.tema) === (scuro ? 'scuro' : 'chiaro'));
    t(`${et}: fondo caldo`, await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === (scuro ? 'rgb(28, 24, 20)' : 'rgb(243, 238, 226)'));
    await largo('vuoto'); await foto('02-vuoto');

    // esempio
    await tocca('[data-a=esempio]'); await p.waitForTimeout(300);
    t(`${et}: totale dell'esempio`, (await p.evaluate(() => document.querySelector('.big').textContent)).includes('207,40'));
    t(`${et}: importo grande in Space Grotesk`, (await p.evaluate(() => getComputedStyle(document.querySelector('.big')).fontFamily)).includes('Space Grotesk'));
    t(`${et}: l'importo grande sta nella scheda`, await p.evaluate(() => { const b = document.querySelector('.big'), c = b.closest('.gr'); return b.scrollWidth <= c.clientWidth + 1; }));
    await largo('movimenti'); await foto('03-movimenti');

    // saldi, parole, categorie
    await tocca('[data-a=tab][data-v=saldi]'); await p.waitForTimeout(300);
    const s = await p.evaluate(() => ({ h: [...document.querySelectorAll('main h2')].map(x => x.textContent), par: [...document.querySelectorAll('.riga.sal .t2')].map(x => x.textContent.trim()), col: getComputedStyle(document.querySelector('.riga.sal .sd .mono')).color, ink: getComputedStyle(document.body).color, pg: document.querySelectorAll('.ante').length }));
    t(`${et}: titoli nuovi`, s.h.includes('A che punto siamo') && s.h.includes('Chi dà a chi'), s.h);
    t(`${et}: parole accanto ai saldi`, s.par.includes('deve avere') && s.par.includes('deve dare'), s.par);
    t(`${et}: cifre dei saldi in inchiostro, non verde o rosso`, s.col === s.ink, s.col);
    t(`${et}: pagamenti in anteprima`, s.pg === 3, s.pg);
    await tocca('[data-a=togCat]'); await p.waitForTimeout(250);
    const cat = await p.evaluate(() => [...document.querySelectorAll('.fetta')].map(f => f.closest('.riga').querySelector('.t1').textContent + ' ' + f.closest('.riga').querySelector('.r1 .mono').textContent));
    t(`${et}: categorie dalla più grande`, cat[0] === 'Ristorante 96,00' && cat.length === 5, cat);
    await largo('saldi con categorie'); await foto('04-saldi');
    await p.evaluate(() => scrollTo(0, 9999)); await p.waitForTimeout(100); await foto('05-categorie'); await p.evaluate(() => scrollTo(0, 0));

    // 50: persona nuova a conto avviato
    await tocca('[data-a=contoMenu]'); await p.waitForTimeout(250);
    await p.fill('[data-k=np]', 'Marta'); await tocca('[data-a=addPConto]'); await p.waitForTimeout(350);
    t(`${et}: aggiungendo Marta si apre la scelta`, await tit() === 'Spese già segnate');
    t(`${et}: cinque spese proposte, nessuna spuntata`, await p.evaluate(() => document.querySelectorAll('[data-a=ingTog]').length === 5 && !document.querySelector('[data-a=ingTog][aria-checked=true]') && document.querySelector('[data-a=ingOk]').disabled));
    await p.click('[data-a=ingTog] >> nth=0'); await p.click('[data-a=ingTog] >> nth=2'); await p.waitForTimeout(100);
    const es = await p.evaluate(() => ({ b: document.querySelector('[data-a=ingOk]').textContent.trim(), e: document.querySelector('.esito').textContent.replace(/\s+/g, ' ').trim(), dis: document.querySelector('[data-a=ingOk]').disabled }));
    t(`${et}: il pulsante conta le spese scelte`, es.b === 'Entra in 2' && !es.dis, es.b);
    t(`${et}: anteprima del saldo`, /Saldo di Marta\s*0,00\s*a\s*-\d+,\d\d/.test(es.e), es.e);
    t(`${et}: i pulsanti del foglio non si tagliano`, await p.evaluate(() => [...document.querySelectorAll('.piede .btn')].every(b => b.scrollWidth <= b.clientWidth + 1)));
    await largo('ingresso'); await foto('06-ingresso');
    await tocca('[data-a=ingOk]'); await p.waitForTimeout(350);
    t(`${et}: avviso con Annulla`, (await p.evaluate(() => document.querySelector('.toast')?.textContent || '')).includes('Marta entra in 2 spese'));
    t(`${et}: si torna al foglio del conto`, await tit() === 'Conto');
    await p.click('[data-a=registro]'); await p.waitForTimeout(300);
    const reg = await p.evaluate(() => [...document.querySelectorAll('.log .lx')].map(x => x.textContent));
    t(`${et}: la scelta è nel Registro`, reg[0].startsWith('Ha fatto entrare Marta in 2 spese già segnate: ') && reg[1] === 'Ha aggiunto la persona Marta', reg.slice(0, 2));
    await largo('registro');

    // 52: Indietro chiude un foglio alla volta
    t(`${et}: due fogli aperti`, await tit() === 'Registro');
    await p.goBack(); await p.waitForTimeout(350);
    t(`${et}: Indietro chiude il Registro`, await tit() === 'Conto' && await fogli() === 1);
    await p.goBack(); await p.waitForTimeout(350);
    t(`${et}: Indietro chiude il foglio del conto`, await fogli() === 0 && p.url().startsWith('file://'));
    const saldoM = await p.evaluate(() => [...document.querySelectorAll('.riga.sal')].find(r => r.querySelector('.t1').textContent === 'Marta')?.querySelector('.t2').textContent.trim());
    t(`${et}: Marta ora deve dare`, saldoM === 'deve dare', saldoM);
    // chiusura con la X, poi un altro foglio: la cronologia resta allineata
    await tocca('[data-a=contoMenu]'); await p.waitForTimeout(250); await tocca('.fh [data-a=chiudi]'); await p.waitForTimeout(350);
    await tocca('[data-a=condividi]'); await p.waitForTimeout(300); t(`${et}: dopo la X si apre un altro foglio`, await tit() === 'Condividi');
    await p.goBack(); await p.waitForTimeout(350); t(`${et}: Indietro lo chiude e l'app resta aperta`, await fogli() === 0 && await p.evaluate(() => !!document.querySelector('#app main')));
    // seconda persona: "Solo da ora"
    await tocca('[data-a=contoMenu]'); await p.waitForTimeout(250); await p.fill('[data-k=np]', 'Gino'); await tocca('[data-a=addPConto]'); await p.waitForTimeout(350);
    await tocca('.piede [data-a=chiudi]'); await p.waitForTimeout(350); await p.click('[data-a=registro]'); await p.waitForTimeout(300);
    t(`${et}: "Solo da ora" resta nel Registro`, (await p.evaluate(() => document.querySelector('.log .lx').textContent)) === 'Ha lasciato Gino fuori dalle spese già segnate');
    await p.keyboard.press('Escape'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(350);
    t(`${et}: Esc chiude i fogli`, await fogli() === 0);
    // Indietro senza fogli: dal conto all'elenco
    await p.goBack(); await p.waitForTimeout(350);
    t(`${et}: Indietro dal conto torna all'elenco`, await p.evaluate(() => document.querySelector('.top .wm')?.textContent === 'romana') && p.url().startsWith('file://'));
    await tocca('[data-a=apri]'); await p.waitForTimeout(300);
    t(`${et}: si rientra nel conto`, await p.evaluate(() => document.querySelector('.top h1')?.textContent) === 'Gita di esempio');
    await tocca('[data-a=contoMenu]'); await p.waitForTimeout(250); await p.goBack(); await p.waitForTimeout(350);
    t(`${et}: con un foglio aperto Indietro chiude solo il foglio`, await fogli() === 0 && await p.evaluate(() => document.querySelector('.top h1')?.textContent) === 'Gita di esempio');

    // nuova spesa: importo, foglio
    await tocca('[data-a=tab][data-v=mov]'); await p.waitForTimeout(250); await tocca('[data-a=nuovoMov]'); await p.waitForTimeout(300);
    await p.fill('[data-k=imp]', '1.234,56'); await p.fill('[data-k=desc]', 'Traghetto'); await p.waitForTimeout(80);
    t(`${et}: campo importo in Space Grotesk`, (await p.evaluate(() => getComputedStyle(document.querySelector('[data-k=imp]')).fontFamily)).includes('Space Grotesk'));
    await largo('nuova spesa'); await foto('07-spesa');
    await tocca('[data-a=salvaMov]'); await p.waitForTimeout(350);
    t(`${et}: spesa salvata e totale aggiornato`, (await p.evaluate(() => document.querySelector('.big').textContent)).includes('1.441,96'));
    await largo('dopo la spesa');

    // 48: arriva la copia di un altro telefono con la stessa persona
    const { A, B } = contiDoppi();
    for (const [x, attesa] of [[A, 'Conto aperto'], [B, 'Conto aggiornato']]) {
      await tocca('[data-a=conti]'); await p.waitForTimeout(250); await tocca('[data-a=apriLink]'); await p.waitForTimeout(250);
      await p.fill('[data-k=txt]', 'https://romana.nautargo.com/#e=j' + b64u(JSON.stringify(x))); await tocca('[data-a=apriTesto]'); await p.waitForTimeout(400);
      if (x === B) {
        t(`${et}: un conto che c'è già mostra prima cosa cambia`, await tit() === 'Cosa cambia' && await p.evaluate(() => { const x = document.querySelector('.corpo').textContent; return x.includes('Museo') && x.includes('Marta: due persone con lo stesso nome diventano una') && document.querySelector('.eff').textContent.replace(/\s+/g, ' ').startsWith('Totale spese120,00a180,00'); }), await p.evaluate(() => document.querySelector('.corpo')?.textContent.replace(/\s+/g, ' ')));
        await largo('anteprima'); await tocca('[data-a=accetta]'); await p.waitForTimeout(400);
      }
      t(`${et}: ${attesa}`, (await p.evaluate(() => document.querySelector('.toast')?.textContent || '')).startsWith(attesa), await p.evaluate(() => document.querySelector('.toast')?.textContent));
      if (await tit() === 'Chi sei?') { await p.click('.foglio .chip >> nth=0'); await p.waitForTimeout(300); }
    }
    await tocca('[data-a=tab][data-v=saldi]'); await p.waitForTimeout(300);
    const un = await p.evaluate(() => [...document.querySelectorAll('.riga.sal')].map(r => r.querySelector('.t1').textContent + ' ' + (r.querySelector('.sd .mono')?.textContent || '0')));
    t(`${et}: una sola Marta, con il saldo sommato`, un.filter(x => x.startsWith('Marta')).length === 1 && un.includes('Marta +40,00') && un.length === 3, un);
    await foto('08-unione');
    await tocca('[data-a=contoMenu]'); await p.waitForTimeout(250); await p.click('[data-a=registro]'); await p.waitForTimeout(300);
    t(`${et}: l'unione è nel Registro`, (await p.evaluate(() => [...document.querySelectorAll('.log .lx')].map(x => x.textContent))).includes('Ha unito due persone con lo stesso nome: Marta'));
    await p.goBack(); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(350);

    // elenco dei conti, impostazioni, informazioni
    await tocca('[data-a=conti]'); await p.waitForTimeout(300); await largo('conti'); await foto('09-conti');
    // icone dei conti: alla creazione, dall'elenco e dal conto
    const ico = () => p.evaluate(() => document.querySelector('.riga.due .ico').innerHTML);
    await tocca('[data-a=nuovoConto]'); await p.waitForTimeout(250); await tocca('[data-a=icone]');
    t(`${et}: venti icone fra cui scegliere`, await p.evaluate(() => document.querySelectorAll('.scelte .ico').length) === 20);
    t(`${et}: le icone hanno un'area di tocco di almeno 44 px`, await p.evaluate(() => [...document.querySelectorAll('.scelte .ico')].every(b => b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44)));
    await largo('scelta icona'); await foto('11-icone');
    await p.click('[data-a=iconaConto][data-v=pizza]'); await p.waitForTimeout(120);
    t(`${et}: l'icona scelta va nel pulsante e la griglia si chiude`, await p.evaluate(() => document.querySelector('.cosa .ico').innerHTML.includes('13.75 18.25') && !document.querySelector('.scelte')));
    await p.fill('[data-k=nome]', 'Pizzata'); await p.fill('[data-k=np]', 'Io'); await tocca('[data-a=addP]'); await p.fill('[data-k=np]', 'Tu'); await tocca('[data-a=addP]'); await tocca('[data-a=creaConto]'); await p.waitForTimeout(350);
    t(`${et}: il + poggia sulla barra senza anello`, await p.evaluate(() => getComputedStyle(document.querySelector('.fab')).boxShadow === 'none'));
    t(`${et}: conto creato con la sua icona`, await p.evaluate(() => document.querySelector('.top h1')?.textContent) === 'Pizzata');
    await tocca('[data-a=contoMenu]'); await p.waitForTimeout(250); await tocca('[data-a=icone]'); await p.click('[data-a=iconaConto][data-v=tenda]'); await p.waitForTimeout(200);
    t(`${et}: icona cambiata dal conto`, await p.evaluate(() => document.querySelector('.cosa .ico').innerHTML.includes('3.5 21 14 3')));
    await p.goBack(); await p.waitForTimeout(350); await p.goBack(); await p.waitForTimeout(350);
    t(`${et}: nell'elenco c'è l'icona nuova`, (await ico()).includes('3.5 21 14 3'));
    await p.click('[data-a=menuC] >> nth=0'); await p.waitForTimeout(250); await tocca('[data-a=icone]'); await p.click('[data-a=iconaConto][data-v=barca]'); await p.waitForTimeout(200);
    await p.goBack(); await p.waitForTimeout(350);
    t(`${et}: icona cambiata dall'elenco`, (await ico()).includes('M10 2v15'));
    await tocca('[data-a=imp]'); await p.waitForTimeout(250); await p.click('[data-a=foglio][data-v=chi]'); await p.waitForTimeout(300);
    t(`${et}: informazioni`, await p.evaluate(() => document.querySelector('.chi .wm').textContent === 'romana' && document.querySelector('.chi .mono').textContent === '0.6.0'));
    await foto('10-informazioni'); await p.goBack(); await p.waitForTimeout(300);
    await p.click('[data-a=foglio][data-v=guida]'); await p.waitForTimeout(300); await largo('guida');
    t(`${et}: la Guida non parla più di "pari" come app`, !(await p.evaluate(() => document.querySelector('.corpo').textContent)).includes('usi pari'));
    await p.goBack(); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(350);
    t(`${et}: dati salvati sotto la chiave di sempre`, await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('pari.v1')).conti).length === 3));
    await p.reload(); await p.waitForTimeout(500);
    t(`${et}: dopo la ricarica niente splash e si riapre l'ultimo conto`, await p.evaluate(() => !document.querySelector('#splash') && !!document.querySelector('#app main') && document.querySelector('.top h1').textContent === 'Pizzata'));
    await p.goBack(); await p.waitForTimeout(350);
    t(`${et}: dopo la ricarica Indietro porta all'elenco`, await p.evaluate(() => document.querySelector('.top .wm')?.textContent === 'romana'));
    t(`${et}: nessun errore`, err.length === 0, err);
    await cx.close();
  }
  // ================= 0.5.0: i sette lavori =================
  // due telefoni: Anna crea il conto e ha il link di modifica, Marta apre il link "partecipa" e propone
  if (fa('05')) for (const scuro of TEMI) for (const [w, h] of MISURE) {
    const et = `${w}x${h} ${scuro ? 'scuro' : 'chiaro'} 0.5`;
    const telefono = async () => {
      const cx = await br.newContext({ viewport: { width: w, height: h }, colorScheme: scuro ? 'dark' : 'light', deviceScaleFactor: w > 1000 ? 1 : 2, hasTouch: w < 1000, reducedMotion: 'reduce' });
      await cx.addInitScript(() => {
        Object.defineProperty(navigator, 'share', { value: async (d) => { window.__sh = d; }, configurable: true }); // la condivisione finisce in una variabile, così le prove leggono il link
        window.nomi = (sel) => [...document.querySelectorAll(sel)].map(b => [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim() + (b.classList.contains('on') ? '*' : '')).join(); // testo dei chip senza l'iniziale dell'avatar
      });
      const p = await cx.newPage(); const err = [];
      p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
      const x = { p, cx, err };
      x.tocca = async (sel, ms = 90) => { await p.click(sel); await p.waitForTimeout(ms); };
      x.tit = () => p.evaluate(() => document.querySelector('.foglio:not(.via) #tf')?.textContent || '');
      x.fogli = () => p.evaluate(() => document.querySelectorAll('.foglio:not(.via)').length);
      x.toast = () => p.evaluate(() => document.querySelector('.toast span')?.textContent || '');
      x.largo = async (dove) => { const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); t(`${et}: nessuno scorrimento orizzontale (${dove})`, d <= 0, d); };
      x.foto = async (nome) => { if (FOTO && ((w === 390) || (w === 320 && !scuro))) await p.screenshot({ path: `${FOTO}/${nome}-${w}${scuro ? '-scuro' : ''}.png` }); };
      x.esc = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(300); };
      x.apriLink = async (url) => { await p.evaluate((u) => { location.hash = u.split('#')[1]; }, url); await p.waitForTimeout(450); };
      x.link = async (sel) => { await p.evaluate(() => { window.__sh = null; }); await x.tocca(sel, 250); return p.evaluate(() => window.__sh?.url || ''); };
      x.veloce = async (testo) => { await x.tocca('[data-a=veloce]', 250); await p.fill('[data-k=txt]', testo); await p.waitForTimeout(100); };
      x.pillole = () => p.evaluate(() => [...document.querySelectorAll('.hero .pill')].map(e => e.textContent.trim()));
      x.totale = () => p.evaluate(() => document.querySelector('.big').textContent);
      x.movimenti = () => p.evaluate(() => [...document.querySelectorAll('main [data-a=mov]')].map(r => r.querySelector('.t1').textContent.replace(/\s+/g, ' ').trim() + ' ' + r.querySelector('.am > span').textContent + (r.querySelector('svg.sp') ? ' ✓' : '')));
      x.proposte = () => p.evaluate(() => [...document.querySelectorAll('main [data-a=proposta]')].map(r => r.querySelector('.t1').textContent.replace(/\s+/g, ' ').trim() + ' | ' + r.querySelector('.t2 .tr').textContent.trim() + ' | ' + (r.querySelector('.am')?.textContent || '')));
      await p.goto(FILE); await p.waitForTimeout(350);
      return x;
    };
    const A = await telefono();
    const corpo = (x) => x.p.evaluate(() => document.querySelector('.foglio:not(.via) .corpo')?.textContent.replace(/\s+/g, ' ').trim() || '');
    const eff = (x) => x.p.evaluate(() => [...document.querySelectorAll('.foglio:not(.via) .eff > div')].map(r => [...r.querySelector('.nm').childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim() + ' ' + r.querySelector('.mono').textContent.replace(/\s+/g, '')));
    const reg = async (x, n = 1) => { await x.tocca('[data-a=contoMenu]', 300); await x.tocca('[data-a=registro]', 300); const r = await x.p.evaluate((n) => [...document.querySelectorAll('.log .lx')].slice(0, n).map(e => e.textContent.replace(/\s+/g, ' ')), n); await x.esc(); await x.esc(); return r; };
    const manda = async (x, m) => { await x.tocca('[data-a=condividi]', 300); const u = await x.link(`[data-a=link][data-m=${m}]`); await x.esc(); return u; };
    const avv = (x) => x.p.evaluate(() => document.querySelector('[data-a=avvisi]')?.getAttribute('aria-label') || '');

    // ---- 5. Cassa: un solo interruttore, quota iniziale, nomi vietati, due esempi
    t(`${et}: due esempi nella schermata vuota`, await A.p.evaluate(() => [...document.querySelectorAll('[data-a=esempio]')].map(b => b.textContent.trim()).join() === 'Alla romana,Con Cassa'));
    await A.foto('20-vuoto'); await A.tocca('[data-a=esempio][data-v=cassa]', 300);
    t(`${et}: esempio con la Cassa`, (await A.pillole()).join() === 'In cassa56,00' && (await A.totale()).includes('208,00') && !(await A.movimenti()).some(x => x.endsWith('✓')), await A.pillole());
    await A.largo('esempio con Cassa'); await A.tocca('[data-a=conti]', 300);
    await A.tocca('[data-a=nuovoConto]', 250);
    t(`${et}: alla creazione un interruttore "Cassa comune", spento`, await A.p.evaluate(() => document.querySelector('[data-a=modo]').getAttribute('aria-checked') === 'false' && document.querySelector('[data-a=modo]').textContent.trim() === 'Cassa comune' && !document.querySelector('[data-k=quota]')));
    await A.p.fill('[data-k=nome]', 'Montagna');
    for (const n of ['Anna', 'Luca', 'Marta']) { await A.p.fill('[data-k=np]', n); await A.tocca('[data-a=addP]'); }
    for (const n of ['Cassa', 'fondo comune', 'TUTTI']) { await A.p.fill('[data-k=np]', n); await A.tocca('[data-a=addP]'); t(`${et}: "${n}" non può essere una persona`, (await A.toast()).includes('scegli un altro nome') && await A.p.evaluate(() => document.querySelectorAll('[data-a=togliP]').length === 3)); }
    await A.p.fill('[data-k=np]', ''); await A.tocca('[data-a=modo]', 150);
    await A.p.fill('[data-k=quota]', '50'); await A.p.fill('[data-q] >> nth=1', '40');
    t(`${et}: quota a testa per tutti, e una diversa per Luca`, await A.p.evaluate(() => document.querySelectorAll('[data-q]')[0].placeholder === '50,00' && document.querySelector('#totq').textContent === 'In cassa 140,00'), await A.p.evaluate(() => document.querySelector('#totq').textContent));
    await A.p.fill('[data-q] >> nth=1', 'x'); await A.tocca('[data-a=creaConto]', 200); t(`${et}: una quota sbagliata non passa`, (await A.toast()) === 'Una quota non è valida' && await A.tit() === 'Nuovo conto');
    await A.p.fill('[data-q] >> nth=1', '50'); await A.p.evaluate(() => document.querySelector('#totq').scrollIntoView({ block: 'center' })); await A.largo('nuovo conto con la Cassa'); await A.foto('21-nuovo-cassa');
    await A.tocca('[data-a=creaConto]', 350);
    t(`${et}: conto con Cassa: tre versamenti, tre persone e non quattro`, (await A.pillole()).join() === 'In cassa150,00' && (await A.movimenti()).length === 3 && (await A.totale()).startsWith('Totale spese0') && await A.p.evaluate(() => document.querySelector('.hero [aria-label$=partecipanti]').textContent === '3'), await A.movimenti());
    t(`${et}: la quota iniziale è nel Registro`, eq(await reg(A, 2), ['Ha acceso la Cassa: 150,00 € versati', 'Ha creato il conto']));
    await A.tocca('[data-a=nuovoMov]', 300);
    t(`${et}: con la Cassa accesa è lei a pagare in partenza`, await A.p.evaluate(() => nomi('[data-a=setDa]') === 'Cassa*,Anna,Luca,Marta' && nomi('[data-a=togP]') === 'Anna*,Luca*,Marta*'));
    await A.esc();
    await A.veloce('cassa 90 spesa, cassa 30 benzina, Anna 12 caffè'); await A.tocca('[data-a=aggiungiVeloce]', 350);
    t(`${et}: totale 132,00 e in cassa 30,00`, (await A.totale()).includes('132,00') && (await A.pillole()).join() === 'In cassa30,00', await A.pillole());
    t(`${et}: chi modifica non mette spunte`, !(await A.movimenti()).some(x => x.endsWith('✓')));

    // ---- 6. elenco dei movimenti: autore e ora, ultimi tre, giorni, vista
    t(`${et}: sotto l'importo chi l'ha aggiunto e quando`, await A.p.evaluate(() => [...document.querySelectorAll('main .cq')].every(x => /^Anna ?\d\d:\d\d$/.test(x.textContent.trim()))), await A.p.evaluate(() => document.querySelector('main .cq').textContent));
    t(`${et}: sei movimenti: i tre più recenti e "Altri 3"`, eq((await A.movimenti()).map(x => x.split(' ')[0]), ['Caffè', 'Benzina', 'Spesa']) && await A.p.evaluate(() => document.querySelector('[data-a=altri]').textContent.trim()) === 'Altri 3', await A.movimenti());
    await A.largo('ultimi tre'); await A.foto('22-elenco');
    await A.tocca('[data-a=altri]', 250); t(`${et}: "Altri" apre i seguenti`, (await A.movimenti()).length === 6 && !(await A.p.$('[data-a=altri]')));
    t(`${et}: la data porta il totale del giorno`, await A.p.evaluate(() => document.querySelector('[data-a=gruppo] .mono').textContent) === '132,00');
    await A.tocca('[data-a=gruppo]', 250); t(`${et}: toccando la data il giorno si chiude`, (await A.movimenti()).length === 0 && await A.p.evaluate(() => document.querySelector('[data-a=gruppo]').getAttribute('aria-expanded')) === 'false');
    await A.tocca('[data-a=gruppo]', 250); t(`${et}: e si riapre`, (await A.movimenti()).length === 6);
    await A.tocca('[data-a=vedi]', 300); t(`${et}: "Vedi" di partenza: giorno e data`, await A.tit() === 'Vedi' && await A.p.evaluate(() => nomi('[data-a=vista][data-n=per]').startsWith('Giorno*,Tipo,') && nomi('[data-a=vista][data-n=ord]').startsWith('Data*,') && !document.querySelector('.foglio [data-a=azzera]')));
    await A.largo('Vedi'); await A.foto('23-vedi');
    await A.tocca('[data-a=vista][data-v=giu]', 200);
    t(`${et}: per importo l'elenco diventa unico`, await A.p.evaluate(() => nomi('[data-a=vista][data-n=per].on') === 'Nessuno*' && !document.querySelector('main .giorno')) && (await A.movimenti())[0] === 'Spesa 90,00', await A.movimenti());
    await A.tocca('[data-a=vista][data-v=cat]', 200); t(`${et}: per categoria, con i totali`, await A.p.evaluate(() => [...document.querySelectorAll('main .giorno button')].map(b => b.textContent.trim()).join()) === 'Versamenti150,00,Spesa90,00,Carburante30,00,Bar12,00', await A.p.evaluate(() => [...document.querySelectorAll('main .giorno button')].map(b => b.textContent.trim()).join()));
    await A.p.click('[data-k=cerca]'); await A.p.keyboard.type('caffe'); await A.p.waitForTimeout(100);
    t(`${et}: la ricerca conta mentre scrivi e non perde il campo`, await A.p.evaluate(() => document.querySelector('.piede .btn').textContent.trim() === 'Mostra 1 movimento' && document.activeElement.dataset.k === 'cerca' && document.activeElement.value === 'caffe'));
    await A.tocca('.piede [data-a=chiudi]', 350); t(`${et}: vista ristretta, con "Azzera"`, eq(await A.movimenti(), ['Caffè 12,00']) && await A.p.evaluate(() => !!document.querySelector('main [data-a=azzera]') && document.querySelector('[data-a=vedi]').classList.contains('dot')));
    await A.largo('vista ristretta'); await A.foto('24-vista');
    await A.p.reload(); await A.p.waitForTimeout(350); t(`${et}: la vista resta sul telefono`, eq(await A.movimenti(), ['Caffè 12,00']));
    const conVista = await manda(A, 'e'); t(`${et}: la vista non viaggia nel link`, await A.p.evaluate(async (u) => { const b = u.split('=')[1], s = atob(b.slice(1).replace(/-/g, '+').replace(/_/g, '/')), z = Uint8Array.from(s, c => c.charCodeAt(0)); const x = await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); return x.includes('Montagna') && !x.includes('"vista"') && !x.includes('caffe"'); }, conVista));
    await A.tocca('main [data-a=azzera]', 250); t(`${et}: "Azzera" torna alla vista di partenza`, (await A.movimenti()).length === 3 && !(await A.p.$('[data-a=azzera]')));

    // ---- 1. ruoli: il link decide
    await A.tocca('[data-a=contoMenu]', 300);
    t(`${et}: nel conto niente più "Chi approva"; ci sono proposte, link e Cassa comune`, await A.p.evaluate(() => { const x = document.querySelector('.corpo').textContent; return !x.includes('Chi approva') && [...document.querySelectorAll('.corpo .sw')].map(b => b.textContent.trim()).slice(0, 3).join() === 'Accetta proposte,Rinnova i link,Cassa comune' && document.querySelector('[data-a=togProp]').getAttribute('aria-checked') === 'true'; }));
    await A.p.evaluate(() => document.querySelector('[data-a=togProp]').scrollIntoView({ block: 'center' })); await A.largo('conto'); await A.foto('25-conto'); await A.esc();
    const linkV = await manda(A, 'v'), linkE = await manda(A, 'e');
    const B = await telefono(); await B.apriLink(linkV);
    t(`${et}: Marta partecipa; al primo arrivo nessuna anteprima e nessun avviso`, (await B.toast()) === 'Conto aperto' && await B.fogli() === 0 && (await B.pillole()).includes('Partecipi') && (await avv(B)) === '', await B.toast());
    const L = await telefono(); await L.apriLink(linkE);
    t(`${et}: chi ha il link di modifica modifica, chiunque sia`, await L.tit() === 'Chi sei?'); await L.tocca('.foglio [data-a=me]:has-text("Luca")', 350);
    t(`${et}: Luca non partecipa: modifica`, !(await L.pillole()).includes('Partecipi') && await L.p.evaluate(() => document.querySelector('.fab').getAttribute('aria-label')) === 'Nuovo movimento');
    await B.tocca('[data-a=contoMenu]', 300);
    t(`${et}: chi partecipa non tocca nomi, link e Cassa`, await B.p.evaluate(() => ['togProp', 'rinnova', 'togCassa'].every(a => !document.querySelector(`[data-a=${a}]`)) && !document.querySelector('[data-ch]') && !!document.querySelector('[data-a=me]')));
    await B.esc();

    // ---- 2. proposte: spesa con una persona nuova, modifica, eliminazione, persona da sola, testo veloce
    await B.tocca('[data-a=nuovoMov]', 300); t(`${et}: prima di proporre l'app chiede chi sei`, await B.tit() === 'Chi sei?');
    await B.tocca('.foglio [data-a=me]:has-text("Marta")', 500);
    await B.p.fill('[data-k=imp]', '12'); await B.tocca('[data-a=setDa]:has-text("Marta")'); await B.tocca('[data-a=npMov]', 150);
    await B.p.fill('[data-k=np]', 'anna'); await B.tocca('[data-a=addPMov]'); t(`${et}: una persona che c'è già non si raddoppia`, (await B.toast()) === 'Nome già presente');
    await B.p.fill('[data-k=np]', 'Gino'); await B.tocca('[data-a=addPMov]', 150);
    t(`${et}: la persona nuova entra nella divisione`, await B.p.evaluate(() => nomi('[data-a=togP]') === 'Anna*,Luca*,Marta*,Gino*' && nomi('[data-a=tutti]') === 'Tutti*'));
    await B.p.fill('[data-k=desc]', 'Gelati'); await B.largo('proponi con persona'); await B.foto('30-proponi'); await B.tocca('[data-a=salvaMov]', 350);
    t(`${et}: la persona proposta non è ancora nel conto`, await B.p.evaluate(() => document.querySelector('.hero [aria-label$=partecipanti]').textContent === '3') && eq(await B.proposte(), ['Gelati | Marta propone | 12,00']));
    await B.tocca('main [data-a=mov]:has-text("Benzina")', 300); await B.p.fill('[data-k=imp]', '36'); await B.tocca('[data-a=salvaMov]', 350);
    await B.tocca('main [data-a=mov]:has-text("Caffè")', 300); await B.tocca('[data-a=elimMov]', 350);
    await B.tocca('[data-a=contoMenu]', 300); await B.p.fill('[data-k=np]', 'Pia'); await B.tocca('[data-a=addPConto]', 300); await B.esc();
    await B.veloce('Marta 8 pane, Ugo 6 birra per Ugo e Marta'); await B.tocca('[data-a=addNome]', 200);
    t(`${et}: testo veloce: il nome sconosciuto si aggiunge alla proposta`, await B.p.evaluate(() => document.querySelector('#addv').textContent.trim()) === 'Proponi 2'); await B.tocca('[data-a=aggiungiVeloce]', 350);
    const PR = ['Gelati | Marta propone | 12,00', 'Benzina | Marta propone una modifica | 36,00', 'Caffè | Marta propone di eliminare | 12,00', 'Pia | Marta propone una persona | ', 'Pane | Marta propone | 8,00', 'Birra | Marta propone | 6,00'];
    t(`${et}: sei proposte in attesa, i conti fermi`, eq(await B.proposte(), PR) && (await B.totale()).includes('132,00'), await B.proposte());
    await B.tocca('main [data-a=proposta] >> nth=0', 300); t(`${et}: anche chi propone vede l'effetto`, (await eff(B))[0] === 'Totale spese 132,00a144,00' && (await corpo(B)).includes('In attesa di chi ha il link di modifica'), await eff(B)); await B.esc();
    await B.largo('proposte in attesa'); await B.foto('31-attesa');
    const linkP = await B.link('[data-a=inviaProposte]'); t(`${et}: link breve`, linkP.includes('#p=') && linkP.length < linkV.length);

    await A.apriLink(linkP);
    t(`${et}: arrivano sei proposte, senza anteprima`, (await A.toast()) === '6 proposte ricevute' && eq(await A.proposte(), PR) && await A.fogli() === 0 && (await avv(A)) === 'Avvisi, 6 non letti', await A.toast());
    await A.apriLink(linkP); t(`${et}: lo stesso link due volte non raddoppia`, (await A.toast()) === 'Proposte già ricevute' && (await A.proposte()).length === 6);
    await A.largo('proposte arrivate'); await A.foto('32-arrivate');
    await A.tocca('main [data-a=proposta]:has-text("Gelati")', 300);
    t(`${et}: impatto della spesa con la persona nuova`, eq(await eff(A), ['Totale spese 132,00a144,00', 'In cassa 30,00', 'Anna +18,00a+15,00', 'Luca +6,00a+3,00', 'Marta +6,00a+15,00', 'Gino 0,00a-3,00']) && (await corpo(A)).includes('Entra anche Gino'), JSON.stringify(await eff(A)));
    await A.largo('impatto'); await A.foto('33-impatto'); await A.tocca('[data-a=approva]', 350);
    t(`${et}: approvata: movimento con la spunta e Gino nel conto`, (await A.movimenti()).includes('Gelati 12,00 ✓') && (await A.totale()).includes('144,00') && await A.p.evaluate(() => document.querySelector('.hero [aria-label$=partecipanti]').textContent === '4'), await A.movimenti());
    await A.tocca('main [data-a=proposta]:has-text("Benzina")', 300);
    t(`${et}: impatto della modifica, con le differenze e la Cassa`, (await corpo(A)).includes('Importo 30,00a36,00 €') && (await eff(A)).slice(0, 2).join() === 'Totale spese 144,00a150,00,In cassa 30,00a24,00', await eff(A)); await A.foto('34-impatto-modifica');
    await A.tocca('[data-a=approva]', 350);
    await A.tocca('main [data-a=proposta]:has-text("Caffè")', 300); await A.p.fill('[data-k=nota]', 'Era giusto'); await A.tocca('[data-a=rifiuta]', 350);
    t(`${et}: rifiutata: il movimento resta`, (await A.toast()) === 'Proposta rifiutata' && (await A.movimenti()).includes('Caffè 12,00'));
    await A.tocca('main [data-a=proposta]:has-text("Pia")', 300); t(`${et}: persona da sola: i conti non cambiano`, eq(await eff(A), ['Totale spese 150,00', 'In cassa 24,00'])); await A.foto('35-persona'); await A.tocca('[data-a=approva]', 400);
    t(`${et}: approvata la persona, si sceglie in quali spese già segnate entra`, await A.tit() === 'Spese già segnate'); await A.tocca('.piede [data-a=chiudi]', 350);
    t(`${et}: nel Registro chi ha proposto e chi ha deciso`, eq(await reg(A, 3), ['Ha lasciato Pia fuori dalle spese già segnate', 'Ha approvato la proposta di Marta: la persona Pia', 'Ha rifiutato la proposta di Marta: eliminazione di Caffè 12,00 € (Anna) - Era giusto']));

    // spunta e provenienza
    await A.tocca('main [data-a=mov]:has-text("Benzina")', 300); await A.tocca('.foglio [data-a=origine]', 300);
    const or = await A.p.evaluate(() => [...document.querySelectorAll('.foglio .eff > div')].map(r => r.textContent.replace(/\s+/g, ' ').trim()));
    t(`${et}: la "i" dice chi ha proposto, chi ha approvato e quando`, or.length === 2 && /^Proposta da ?Marta ?oggi \d\d:\d\d$/.test(or[0]) && /^Approvata da ?Anna ?oggi \d\d:\d\d$/.test(or[1]) && !(await corpo(A)).includes('Modificato'), or);
    await A.largo('provenienza'); await A.foto('36-provenienza'); await A.esc();
    await A.p.waitForTimeout(120); await A.p.fill('[data-k=imp]', '37'); await A.tocca('[data-a=salvaMov]', 350); await A.tocca('main [data-a=mov]:has-text("Benzina")', 300); await A.tocca('.foglio [data-a=origine]', 300);
    t(`${et}: corretta dopo: la spunta resta e lo dice`, /Modificato dopo l'approvazione, oggi \d\d:\d\d/.test(await corpo(A)) && (await A.movimenti()).includes('Benzina 37,00 ✓'), await corpo(A)); await A.esc(); await A.esc();

    // ---- 3. sicurezza: anteprima all'arrivo, proposte spente
    const v1 = await manda(A, 'v'); await B.apriLink(v1);
    t(`${et}: anteprima: totale, saldi, nuovi, modificati, conto`, await B.tit() === 'Cosa cambia' && (await eff(B))[0] === 'Totale spese 132,00a151,00' && await corpo(B).then(c => ['Nuovi 1', 'Modificati 1', 'Importo 30,00a37,00 €', 'Entra Gino', 'Entra Pia', '3 proposte approvate', '1 proposta rifiutata'].every(x => c.includes(x))), await corpo(B));
    await B.largo('anteprima'); await B.foto('37-anteprima');
    await B.tocca('.piede [data-a=chiudi]', 350); t(`${et}: rifiutando non cambia nulla`, (await B.totale()).includes('132,00') && (await B.proposte()).length === 6);
    await B.apriLink(v1); await B.tocca('[data-a=accetta]', 400);
    t(`${et}: accettando si aggiorna`, (await B.totale()).includes('151,00') && (await B.proposte()).length === 2 && (await B.toast()) === 'Conto aggiornato', await B.toast());
    t(`${et}: la proposta rifiutata resta con la nota`, (await B.p.evaluate(() => document.querySelector('main .striscia.err span')?.textContent.replace(/\s+/g, ' '))) === 'Rifiutata da Anna: eliminazione di Caffè 12,00 € (Anna) - Era giusto');
    await B.apriLink(v1); t(`${et}: un conto uguale non chiede nulla`, (await B.toast()) === 'Conto già aggiornato' && await B.fogli() === 0);

    // ---- 4. campanella: esiti e novità dagli altri, una volta sola
    await B.tocca('[data-a=avvisi]', 300);
    const av1 = await B.p.evaluate(() => [...document.querySelectorAll('.foglio .riga')].map(r => (r.querySelector('.t1') || r.querySelector('.lx')).textContent.replace(/\s+/g, ' ')));
    t(`${et}: avvisi: quattro esiti e le novità, senza doppioni`, av1.filter(x => x === 'Anna ha approvato').length === 3 && av1.filter(x => x === 'Anna ha rifiutato').length === 1 && av1.includes('Anna ha modificato Benzina: importo 36,00a37,00 €') && !av1.some(x => x.includes('ha approvato la proposta')), JSON.stringify(av1));
    t(`${et}: tutti non letti`, await B.p.evaluate(() => document.querySelectorAll('.foglio .punto').length === document.querySelectorAll('.foglio .riga').length)); await B.largo('avvisi'); await B.foto('38-avvisi'); await B.esc();
    t(`${et}: aprendo l'elenco risultano letti`, (await avv(B)) === 'Avvisi');
    await L.tocca('[data-a=tab][data-v=mov]', 200); await L.veloce('Luca 20 taxi'); await L.tocca('[data-a=aggiungiVeloce]', 350);
    const e1 = await manda(A, 'e'); await L.apriLink(e1); await L.tocca('[data-a=accetta]', 400);
    t(`${et}: due telefoni che modificano: le spese di Luca restano`, (await L.totale()).includes('171,00') && (await L.movimenti()).length === 3, await L.totale());
    t(`${et}: la campanella di Luca non ha le sue voci`, await L.p.evaluate(() => { document.querySelector('[data-a=avvisi]').click(); return true; }) && await L.p.waitForTimeout(300) === undefined && await L.p.evaluate(() => { const x = [...document.querySelectorAll('.foglio .lx')].map(e => e.textContent); return x.length > 4 && x.every(y => y.startsWith('Anna ')) && !x.some(y => y.includes('Taxi')); }), await corpo(L)); await L.esc();
    const e2 = await manda(L, 'e'); await A.apriLink(e2); await A.tocca('[data-a=accetta]', 400);
    await A.tocca('[data-a=conti]', 300); t(`${et}: il punto dei non letti nell'elenco dei conti`, await A.p.evaluate(() => !!document.querySelector('.riga.due .t1 .punto'))); await A.tocca('[data-a=apri]:has-text("Montagna")', 300);

    // proposte spente
    await A.tocca('[data-a=contoMenu]', 300); await A.tocca('[data-a=togProp]', 250); await A.esc();
    t(`${et}: spente: quelle già arrivate restano da decidere`, (await A.proposte()).length === 2);
    await B.tocca('[data-a=nuovoMov]', 300); await B.p.fill('[data-k=imp]', '5'); await B.p.fill('[data-k=desc]', 'Chewing gum'); await B.tocca('[data-a=salvaMov]', 350);
    const lp2 = await B.link('[data-a=inviaProposte]'); await A.apriLink(lp2);
    t(`${et}: spente: il link delle proposte resta fuori`, (await A.toast()) === 'Proposte spente: non sono entrate' && (await A.proposte()).length === 2, await A.toast());
    await A.apriLink(await manda(B, 'v')); t(`${et}: spente: fuori anche dal link "partecipa"`, (await A.proposte()).length === 2 && await A.fogli() === 0);
    await B.apriLink(await manda(A, 'v')); t(`${et}: l'anteprima dice che le proposte sono spente`, (await corpo(B)).includes('Proposte spente')); await B.tocca('[data-a=accetta]', 400);
    t(`${et}: chi partecipa non propone più`, await B.p.evaluate(() => !document.querySelector('.fab') && !document.querySelector('[data-a=veloce]') && !document.querySelector('[data-a=inviaProposte]') && document.querySelector('main').textContent.includes('Le proposte sono spente')));
    await B.tocca('main [data-a=mov]:has-text("Taxi")', 250); t(`${et}: toccando un movimento lo dice`, (await B.toast()) === 'Le proposte sono spente' && await B.fogli() === 0);
    await B.largo('proposte spente'); await B.foto('39-spente');
    await A.tocca('[data-a=contoMenu]', 300); await A.tocca('[data-a=togProp]', 250); await A.esc();

    // ---- rinnova i link: Luca (modifica, con una spesa non inviata), Marta (partecipa), un vecchio link
    const vecchioE = await manda(A, 'e'); await L.apriLink(vecchioE); if (await L.tit() === 'Cosa cambia') await L.tocca('[data-a=accetta]', 400);
    await L.veloce('Luca 7 giornale'); await L.tocca('[data-a=aggiungiVeloce]', 350);
    const M = await telefono(); await M.apriLink(vecchioE); await M.tocca('.foglio [data-a=me]:has-text("Pia")', 300); await M.veloce('Pia 3 acqua, Pia 4 mappa'); await M.tocca('[data-a=aggiungiVeloce]', 350); // Pia aveva la modifica e riceverà "partecipa"
    await A.tocca('[data-a=contoMenu]', 300); await A.tocca('[data-a=rinnova]', 300); await A.largo('rinnova'); await A.foto('40-rinnova'); await A.tocca('[data-a=confOk]', 400);
    t(`${et}: rinnovati: si apre Condividi`, await A.tit() === 'Condividi' && (await A.toast()).startsWith('Link rinnovati') && await A.p.evaluate(() => { const s = JSON.parse(localStorage.getItem('pari.v1')), c = Object.values(s.conti).find(x => x.nome === 'Montagna'); return c.ex.length === 1 && !s.conti[c.ex[0]] && !!s.me[c.id] && c.v === 3; }));
    const nE = await A.link('[data-a=link][data-m=e]'), nV = await A.link('[data-a=link][data-m=v]'); await A.esc();
    await A.apriLink(vecchioE); t(`${et}: il link vecchio non si unisce e non crea un doppione`, (await A.toast()) === 'Link vecchio: questo conto è stato rinnovato' && await A.p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('pari.v1')).conti).filter(x => x.nome === 'Montagna').length === 1 && document.querySelector('.top h1').textContent === 'Montagna'), await A.toast());
    await A.apriLink(lp2); t(`${et}: neanche le proposte da un link vecchio`, (await A.toast()) === 'Link vecchio: questo conto è stato rinnovato');
    await L.apriLink(nE); t(`${et}: Luca vede che il conto è stato rinnovato`, await L.tit() === 'Cosa cambia' && (await corpo(L)).includes('sono stati rinnovati') && !(await L.p.$('.foglio .striscia.err'))); await L.tocca('[data-a=accetta]', 400);
    t(`${et}: di modifica: la spesa non inviata resta, un conto solo, "Tu sei" passa`, (await L.movimenti()).some(x => x.startsWith('Giornale')) && !(await L.pillole()).includes('Partecipi') && await L.p.evaluate(() => { const s = JSON.parse(localStorage.getItem('pari.v1')); return Object.keys(s.conti).length === 1 && Object.keys(s.me).length === 1; }) && await L.p.evaluate(() => document.querySelector('[data-a=condividi]').classList.contains('dot')), await L.movimenti());
    await M.apriLink(nV); const cm = await corpo(M);
    t(`${et}: a chi aveva la modifica e riceve "partecipa" l'app dice cosa perde`, cm.includes('Perdi 2 modifiche non inviate') && cm.includes('non modifichi più'), cm); await M.largo('rinnovo partecipa'); await M.foto('41-perdi'); await M.tocca('[data-a=accetta]', 400);
    t(`${et}: ora partecipa e la copia è quella nuova`, (await M.pillole()).includes('Partecipi') && !(await M.movimenti()).some(x => x.startsWith('Acqua')));
    await B.apriLink(nV); await B.tocca('[data-a=accetta]', 400);
    t(`${et}: Marta tiene le sue proposte in attesa e può rimandarle`, (await B.proposte()).some(x => x.startsWith('Chewing gum')) && await B.p.evaluate(() => document.querySelector('[data-a=inviaProposte]')?.classList.contains('acc')), await B.proposte());
    await A.apriLink(await B.link('[data-a=inviaProposte]')); t(`${et}: e stavolta arrivano`, (await A.toast()) === '1 proposta ricevuta' && (await A.proposte()).length === 3, await A.toast());

    // chiusura: rifiuta le proposte in sospeso e lo dice
    await A.tocca('[data-a=tab][data-v=saldi]', 300); await A.tocca('[data-a=chiudiMovimenti]', 300);
    t(`${et}: la conferma di chiusura dice quante proposte rifiuti`, (await corpo(A)).endsWith('Rifiuti anche 3 proposte in sospeso.'), await corpo(A)); await A.foto('42-chiudi'); await A.tocca('[data-a=confOk]', 350);
    await A.tocca('[data-a=segna] >> nth=0', 350); await A.tocca('[data-a=tab][data-v=mov]', 250);
    t(`${et}: chiuso: nessuna proposta, e il pagamento non porta la spunta`, (await A.proposte()).length === 0 && await A.p.evaluate(() => { const r = [...document.querySelectorAll('main [data-a=mov]')].find(x => x.textContent.includes('Pareggio')); return !!r && !r.querySelector('svg.sp'); }));
    t(`${et}: la chiusura è nel Registro`, (await reg(A, 2))[1] === 'Ha chiuso i movimenti e rifiutato 3 proposte in sospeso');
    await B.apriLink(await manda(A, 'v')); t(`${et}: a chi ha proposto tornano rifiutate`, (await corpo(B)).includes('3 proposte rifiutate') && (await corpo(B)).includes('Conto chiuso')); await B.tocca('[data-a=accetta]', 400);
    t(`${et}: con la nota "Conto chiuso"`, await B.p.evaluate(() => [...document.querySelectorAll('main .striscia.err')].filter(x => x.textContent.includes('Conto chiuso')).length === 3));
    await B.apriLink('x#p=j' + b64u(JSON.stringify({ id: 'boh', prop: [] }))); 
    while (await A.p.$('[data-a=altri]')) await A.tocca('[data-a=altri]', 150);
    await A.tocca('main [data-a=mov]:has-text("Benzina")', 300); t(`${et}: a conto chiuso la provenienza si legge ancora`, await A.tit() === 'Proposta approvata'); await A.esc();

    // ---- 5. Cassa accesa su un conto con spese
    await A.tocca('[data-a=conti]', 300); await A.tocca('[data-a=imp]', 300); await A.tocca('[data-a=foglio][data-v=guida]', 300); await A.p.evaluate(() => document.querySelector('.foglio [data-a=esempio]').scrollIntoView()); await A.tocca('.foglio [data-a=esempio]:not([data-v])', 350);
    t(`${et}: gli esempi si aprono anche dalla Guida`, await A.p.evaluate(() => document.querySelector('.top h1').textContent) === 'Gita di esempio' && await A.fogli() === 0);
    await A.tocca('[data-a=contoMenu]', 300); await A.tocca('[data-a=togCassa]', 300);
    t(`${et}: accendendo la Cassa si sceglie cosa ci passa, con l'avvertenza`, await A.tit() === 'Cassa comune' && (await corpo(A)).includes('toglie il credito a chi risulta averla pagata') && await A.p.evaluate(() => document.querySelectorAll('[data-a=ingTog]').length === 5));
    await A.p.fill('[data-k=quota]', '50'); await A.tocca('[data-a=ingTog]:has-text("Cena")', 150); await A.largo('accendi la Cassa'); await A.foto('43-accendi');
    t(`${et}: anteprima dei saldi prima della conferma`, eq(await eff(A), ['Totale spese 207,40', 'In cassa 0,00a104,00', 'Anna +21,90a-24,10', 'Luca -14,10a+35,90', 'Sara -0,70a+49,30', 'Paolo -7,10a+42,90']), JSON.stringify(await eff(A)));
    await A.p.evaluate(() => document.querySelector('#effc').scrollIntoView()); await A.foto('44-effetto');
    await A.tocca('[data-a=accendi]', 400); await A.esc(); t(`${et}: Cassa accesa`, (await A.pillole()).join() === 'In cassa104,00', await A.pillole());
    t(`${et}: nel Registro quote e spese passate`, (await reg(A))[0] === 'Ha acceso la Cassa: 200,00 € versati, 1 spesa passata alla Cassa (Cena)', await reg(A));
    // spegnere: solo senza movimenti; su un conto senza nulla da passare
    await A.tocca('[data-a=contoMenu]', 300); await A.tocca('[data-a=togCassa]', 200); t(`${et}: la Cassa con movimenti resta accesa`, (await A.toast()).includes('resta accesa')); await A.esc();
    await A.tocca('[data-a=tab][data-v=saldi]', 300); await A.tocca('[data-a=estratto][data-id=cassa]', 300); t(`${et}: il foglio della Cassa`, (await A.p.evaluate(() => document.querySelector('.somma').textContent.replace(/\s+/g, ' ').trim())) === 'Versato+200,00Speso-96,00In cassa104,00 €'); await A.largo('foglio Cassa'); await A.esc();

    // versioni
    await B.apriLink('x#e=j' + b64u(JSON.stringify({ id: 'futuro1', v: 5, persone: [], mov: [] })));
    t(`${et}: conto di una versione più nuova: "Aggiorna romana"`, (await B.toast()) === 'Aggiorna romana per aprire questo conto' && await B.p.evaluate(() => !JSON.parse(localStorage.getItem('pari.v1')).conti.futuro1));
    await B.apriLink('x#p=j' + b64u(JSON.stringify({ id: 'nonho1', prop: [{ id: 'p1', tipo: 'elimina', rif: 'm1' }] }))); t(`${et}: proposte senza il conto`, (await B.toast()) === 'Sono solo proposte: apri prima il conto');
    for (const [n, x] of [['Anna', A], ['Marta', B], ['Luca', L], ['Pia', M]]) { t(`${et}: nessun errore (${n})`, x.err.length === 0, x.err); await x.cx.close(); }
  }
  if (fa('casi')) { // ================= compatibilità: quello che la 0.3.2 ha salvato e condiviso si apre nella 0.5.0 senza perdere nulla =================
    const V032 = 'file://' + (process.argv[4] || require('path').join(__dirname, 'riferimento', 'romana-0.3.2.html'));
    const nuovo = async (url) => { const cx = await br.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await cx.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: async (d) => { window.__sh = d; }, configurable: true }); }); const p = await cx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message)); await p.goto(url); await p.waitForTimeout(350); return { p, cx, err }; };
    const tocca = async (p, sel, ms = 300) => { await p.click(sel); await p.waitForTimeout(ms); };
    const leggi = async (p) => { // quello che si vede del conto: totale, saldi, pagamenti, registro
      await tocca(p, '[data-a=tab][data-v=mov]'); while (await p.$('[data-a=altri]')) await tocca(p, '[data-a=altri]', 60); await p.evaluate(() => document.querySelectorAll('.cq').forEach(x => x.remove())); const tot = await p.evaluate(() => document.querySelector('.big').textContent), mov = await p.evaluate(() => [...document.querySelectorAll('main .lista .riga')].map(r => r.textContent.replace(/\s+/g, ' ').trim()));
      await tocca(p, '[data-a=tab][data-v=saldi]'); const sal = await p.evaluate(() => [...document.querySelectorAll('main .lista .riga')].map(r => r.textContent.replace(/\s+/g, ' ').trim()));
      await tocca(p, '[data-a=contoMenu]'); await tocca(p, '[data-a=registro]'); const reg = await p.evaluate(() => [...document.querySelectorAll('.log .lx')].map(x => x.textContent));
      await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      return { tot, mov, sal, reg };
    };
    const v0 = await nuovo(V032), p0 = v0.p;
    await tocca(p0, '[data-a=esempio]'); await tocca(p0, '[data-a=contoMenu]'); await p0.fill('[data-k=np]', 'Marta'); await tocca(p0, '[data-a=addPConto]', 350); await tocca(p0, '[data-a=ingTog] >> nth=0', 100); await tocca(p0, '[data-a=ingOk]', 350); await p0.keyboard.press('Escape'); await p0.waitForTimeout(300);
    await tocca(p0, '[data-a=nuovoMov]'); await p0.fill('[data-k=imp]', '33,30'); await p0.fill('[data-k=desc]', 'Taxi'); await tocca(p0, '[data-a=div][data-v=quote]', 100); await tocca(p0, '[data-a=peso][data-v="1"] >> nth=0', 100); await tocca(p0, '[data-a=salvaMov]', 350);
    await tocca(p0, '[data-a=tab][data-v=saldi]'); await tocca(p0, '[data-a=chiudiMovimenti]'); await tocca(p0, '[data-a=confOk]', 350); await tocca(p0, '[data-a=segna]', 350);
    const prima = await leggi(p0), dati = await p0.evaluate(() => localStorage.getItem('pari.v1'));
    const link = async (m) => { await tocca(p0, '[data-a=condividi]'); await tocca(p0, `[data-a=link][data-m=${m}]`); const u = await p0.evaluate(() => window.__sh.url); await p0.keyboard.press('Escape'); await p0.waitForTimeout(300); return u; };
    const linkE = await link('e'), linkV = await link('v');
    t('compatibilità: la 0.3.2 di confronto è proprio la 0.3.2', await p0.evaluate(() => !document.querySelector('[data-a=avvisi]')) && prima.mov.length === 8 && prima.reg.length >= 6, JSON.stringify([prima.mov.length, prima.reg.length]));
    // 1) stesso telefono: i dati salvati dalla 0.3.2, letti dalla 0.5.0
    const a = await nuovo(FILE); await a.p.evaluate((d) => localStorage.setItem('pari.v1', d), dati); await a.p.reload(); await a.p.waitForTimeout(400);
    const dopo = await leggi(a.p);
    t('compatibilità: dati della 0.3.2 sullo stesso telefono, tutto uguale', eq(dopo, prima), JSON.stringify([dopo.tot, prima.tot]));
    t('compatibilità: nessun ruolo, nessuna Cassa e nessuna spunta acquistati', await a.p.evaluate(() => { const c = Object.values(JSON.parse(localStorage.getItem('pari.v1')).conti)[0]; return !document.querySelector('.hero .pill:not(.acc):not(.ok)') && !document.querySelector('svg.sp') && !document.querySelector('[data-a=avvisi]') && !c.persone.some(p => p.id === 'cassa') && !c.prop && !c.ex && !c.noprop && !c.mov.some(m => m.pr); }));
    await tocca(a.p, '[data-a=tab][data-v=saldi]'); await tocca(a.p, '[data-a=segna]', 350);
    t('compatibilità: il conto della 0.3.2 si continua a usare e resta alla versione 1', await a.p.evaluate(() => document.querySelectorAll('.riga.fatto').length === 2 && Object.values(JSON.parse(localStorage.getItem('pari.v1')).conti)[0].v === 1));
    // 2) link di modifica e 3) link di sola lettura creati dalla 0.3.2
    const b = await nuovo(FILE); await b.p.evaluate((u) => { location.hash = u.split('#')[1]; }, linkE); await b.p.waitForTimeout(450);
    if (await b.p.evaluate(() => document.querySelector('.foglio:not(.via) #tf')?.textContent) === 'Chi sei?') { await b.p.keyboard.press('Escape'); await b.p.waitForTimeout(300); }
    t('compatibilità: link di modifica della 0.3.2, tutto uguale', eq(await leggi(b.p), prima) && await b.p.evaluate(() => !!document.querySelector('[data-a=riapri]')));
    const c = await nuovo(FILE); await c.p.evaluate((u) => { location.hash = u.split('#')[1]; }, linkV); await c.p.waitForTimeout(450);
    const vis = await leggi(c.p);
    t('compatibilità: link di sola lettura della 0.3.2, stessi conti', vis.tot === prima.tot && eq(vis.reg, prima.reg) && vis.mov.length === prima.mov.length && vis.sal.length === prima.sal.length);
    t('compatibilità: il vecchio link di sola lettura si apre come "partecipa"', await c.p.evaluate(() => { document.querySelector('[data-a=tab][data-v=mov]').click(); return true; }) && await c.p.waitForTimeout(250) === undefined && await c.p.evaluate(() => [...document.querySelectorAll('.hero .pill')].some(x => x.textContent.trim() === 'Partecipi')));
    t('compatibilità: nessun errore', !v0.err.length && !a.err.length && !b.err.length && !c.err.length, JSON.stringify([v0.err, a.err, b.err, c.err]));
    for (const x of [v0, a, b, c]) await x.cx.close();
  }
  if (fa('casi')) { // ================= 0.5.0, casi a parte (una misura sola): chi partecipa ritira e a conto chiuso non propone; Cassa in rosso; file, cestino e chi non ha detto chi è =================
    const cx = await br.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const p = await cx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(FILE); await p.waitForTimeout(300);
    const metti = (stato) => p.evaluate((stato) => {
      const c = P.nuovoConto('Mare', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'm1', nome: 'Marta' }]); c.stato = stato;
      c.mov.push({ id: 's1', c: 5, u: 5, tipo: 'spesa', imp: 3000, da: 'a1', per: ['a1', 'm1'], div: 'uguale', quote: null, desc: 'Cena', data: '2026-12-22' });
      localStorage.setItem('pari.v1', JSON.stringify({ conti: { [c.id]: c }, me: { [c.id]: 'm1' }, ro: { [c.id]: true }, ultimo: c.id, imp: { tema: 'chiaro', splash: false, info: true } }));
    }, stato).then(() => p.reload()).then(() => p.waitForTimeout(350));
    const tocca = async (sel, ms = 300) => { await p.click(sel); await p.waitForTimeout(ms); }, toast = () => p.evaluate(() => document.querySelector('.toast span')?.textContent || '');
    const prop = () => p.evaluate(() => [...document.querySelectorAll('main [data-a=proposta]')].map(r => r.querySelector('.t1').textContent.replace(/\s+/g, ' ').trim() + ' ' + r.querySelector('.am').textContent));
    await metti('aperto');
    await tocca('main [data-a=veloce]'); await p.fill('[data-k=txt]', 'Marta 8 caffè, Anna 20 taxi, Gino 5 pane'); await p.waitForTimeout(120);
    t('partecipa: il testo veloce propone', await p.evaluate(() => document.querySelector('#addv').textContent.trim()) === 'Proponi 2');
    await tocca('[data-a=aggiungiVeloce]', 350);
    t('partecipa: due proposte dal testo veloce, nessun movimento in più', (await toast()) === '2 proposte in attesa' && eq(await prop(), ['Caffè 8,00', 'Taxi 20,00']) && await p.evaluate(() => document.querySelectorAll('main [data-a=mov]').length === 1 && document.querySelector('.big').textContent.includes('30,00')), JSON.stringify(await prop()));
    t('partecipa: la riga non riconosciuta resta nel foglio', await p.evaluate(() => document.querySelector('.foglio [data-k=txt]')?.value === 'Gino 5 pane')); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await tocca('main [data-a=proposta] >> nth=0'); await tocca('[data-a=togliProp]', 350);
    t('partecipa: una proposta in attesa si ritira', (await toast()) === 'Proposta ritirata' && eq(await prop(), ['Taxi 20,00']));
    t('partecipa: versione 3 e proposta ritirata fuori dai conti', await p.evaluate(() => { const c = Object.values(JSON.parse(localStorage.getItem('pari.v1')).conti)[0]; return c.v === 3 && c.prop.length === 2 && c.prop.filter(x => x.del).length === 1 && c.mov.length === 1 && c.log.length === 0; }));
    await tocca('[data-a=contoMenu]'); t('partecipa: nel conto "Tu sei", una persona da proporre, Registro ed Elimina', await p.evaluate(() => !!document.querySelector('[data-a=me]') && !document.querySelector('[data-ch=nomeConto]') && document.querySelector('[data-k=np]').placeholder === 'Proponi una persona' && !document.querySelector('[data-a=arr]')));
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await tocca('[data-a=tab][data-v=saldi]'); t('partecipa: non chiude i movimenti e non spunta', await p.evaluate(() => !document.querySelector('[data-a=chiudiMovimenti]') && !document.querySelector('[data-a=segna]')));
    await metti('chiuso');
    t('conto chiuso: chi partecipa non propone', await p.evaluate(() => !document.querySelector('.fab') && !document.querySelector('main [data-a=veloce]')));
    await tocca('main [data-a=mov]', 250); t('conto chiuso: toccando un movimento solo l\'avviso', (await toast()) === 'Conto chiuso' && await p.evaluate(() => !document.querySelector('.toast button') && !document.querySelector('.foglio:not(.via)')));
    // Cassa: versare, rosso, chi la tiene, testo esportato, chiusura
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(350); await tocca('[data-a=esempio][data-v=cassa]'); await tocca('[data-a=tab][data-v=saldi]');
    t('cassa: in Saldi sta a parte', await p.evaluate(() => [...document.querySelectorAll('main h2')].map(x => x.textContent).join() === 'Cassa,A che punto siamo,Chi dà a chi' && document.querySelectorAll('.riga.sal').length === 4));
    await tocca('[data-a=versaCassa]'); t('cassa: "Versa in cassa" apre un versamento da me alla Cassa', await p.evaluate(() => document.querySelector('[data-a=tipoMov].on').dataset.v === 'versa' && document.querySelector('[data-a=setDa].on').textContent.includes('Anna') && document.querySelector('[data-a=togP].on').textContent.trim() === 'Cassa'));
    await p.fill('[data-k=imp]', '4'); await tocca('[data-a=salvaMov]', 350); const inCassa = () => p.evaluate(() => document.querySelector('[data-a=estratto][data-id=cassa] .r1 .mono').textContent);
    t('cassa: 60,00 in cassa', await inCassa() === '60,00 €', await inCassa());
    await tocca('[data-a=tab][data-v=mov]'); await tocca('main [data-a=veloce]'); await p.fill('[data-k=txt]', 'cassa 100 cena, Luca 5 in cassa'); await p.waitForTimeout(100); await tocca('[data-a=aggiungiVeloce]', 350); await tocca('[data-a=tab][data-v=saldi]');
    t('cassa in rosso: solo avviso, con la quota per ricaricare', await p.evaluate(() => document.querySelector('main .striscia.err').textContent.trim()) === 'Le spese superano i versamenti di 35,00 €. Per ricaricare: 8,75 € a testa.', await p.evaluate(() => document.querySelector('main .striscia.err')?.textContent));
    await tocca('[data-a=contoMenu]'); await tocca('[data-a=tiene]:has-text("Luca")', 200); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    t('cassa: chi la tiene si vede in Saldi', await p.evaluate(() => document.querySelector('[data-a=estratto][data-id=cassa] .t2').textContent.trim()) === 'La tiene Luca');
    await tocca('[data-a=condividi]'); await tocca('[data-a=testo]'); t('cassa: a parte nel testo esportato', (await p.evaluate(() => document.querySelector('.testo').textContent)).includes('\nCassa: -35,00 €\n')); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    // spegnere le spese passate: Annulla
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(350); await tocca('[data-a=esempio]:not([data-v])'); await tocca('[data-a=contoMenu]'); await tocca('[data-a=togCassa]'); await tocca('[data-a=ingTutte]', 150); await tocca('[data-a=accendi]', 250);
    await tocca('.toast button', 300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    t('cassa: Annulla rimette le spese com\'erano', await p.evaluate(() => !document.querySelector('.hero .pill') && document.querySelector('.mio .mono').textContent === '+21,90'));
    // chi modifica senza aver detto chi è: approva lo stesso, senza nome
    const dati = await p.evaluate(() => {
      const c = P.nuovoConto('Senza nome', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'm1', nome: 'Marta' }]), d = P.nuovoConto('Altro', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'm1', nome: 'Marta' }]);
      P.proponi(c, { tipo: 'nuova', mov: { id: 'g1', tipo: 'spesa', imp: 900, da: 'm1', per: ['a1', 'm1'], div: 'uguale', quote: null, desc: 'Pane', data: '2026-12-22' } }, 'm1', 5); c.log.push({ id: 'l1', t: 6, a: 'Marta', x: 'ha creato il conto' }); d.log.push({ id: 'l2', t: 6, a: 'Anna', x: 'ha creato il conto' }); c.v = 3;
      localStorage.setItem('pari.v1', JSON.stringify({ conti: { [c.id]: c, [d.id]: d }, me: {}, ultimo: c.id, imp: { tema: 'chiaro', splash: false, info: true } })); return { c, d };
    }); await p.reload(); await p.waitForTimeout(350);
    await tocca('main [data-a=proposta]'); await tocca('[data-a=approva]', 350); await tocca('main [data-a=mov]'); await tocca('.foglio [data-a=origine]');
    t('senza "Tu sei": si approva lo stesso, la "i" dice "Qualcuno"', await p.evaluate(() => { const x = document.querySelector('.foglio .eff').textContent.replace(/\s+/g, ' '); return /Proposta da ?Marta/.test(x) && /Approvata da ?Qualcuno/.test(x); })); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    // file: un conto solo ha l'anteprima, un backup si unisce e salta i conti rinnovati
    const importa = async (o) => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), (async () => { await tocca('[data-a=conti]'); await tocca('[data-a=imp]'); await p.click('[data-a=importa]'); })()]); await fc.setFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'romana', v: 1, ...o })) }); await p.waitForTimeout(450); };
    const agg = JSON.parse(JSON.stringify(dati.d)); agg.nome = 'Altro 2'; agg.uf.nome = Date.now() + 5; await importa({ conti: [agg] });
    t('file con un conto: prima l\'anteprima', await p.evaluate(() => document.querySelector('#tf').textContent === 'Cosa cambia' && document.querySelector('.nov').textContent.replace(/\s+/g, '').includes('Nome:AltroaAltro2'))); await tocca('[data-a=accetta]', 400);
    if (await p.evaluate(() => document.querySelector('.foglio:not(.via) #tf')?.textContent) === 'Chi sei?') { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
    t('file accettato', await p.evaluate(() => document.querySelector('.top h1').textContent) === 'Altro 2');
    await tocca('[data-a=contoMenu]'); await tocca('[data-a=rinnova]'); await tocca('[data-a=confOk]', 400); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await importa({ conti: [dati.c, dati.d] }); t('backup vecchio: il conto rinnovato non si raddoppia', await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('pari.v1')).conti).map(c => c.nome).sort().join() === 'Altro 2,Senza nome'));
    // cestino: un conto rinnovato e buttato riconosce il link vecchio; lo stesso conto torna dal cestino
    await tocca('[data-a=menuC]:right-of(:text("Altro 2")) >> nth=0'); await tocca('[data-a=elimConto]'); await tocca('[data-a=confOk]', 350);
    await p.evaluate((d) => { location.hash = 'e=j' + btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, dati.d); await p.waitForTimeout(400);
    t('cestino: un link vecchio non riapre un doppione', (await toast()) === 'Link vecchio: questo conto è stato rinnovato');
    t('casi a parte: nessun errore', err.length === 0, err); await cx.close();
  }
  // senza animazioni: "riduci movimento"
  if (fa('casi')) { const cx = await br.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const p = await cx.newPage(); await p.goto(FILE); await p.waitForTimeout(300);
    t('riduci movimento: nessuno splash', await p.evaluate(() => !document.querySelector('#splash'))); await cx.close(); }
  await br.close();
  console.log(`schermo: ${ok} controlli passati, ${ko} falliti`);
  process.exit(ko ? 1 : 0);
})();
