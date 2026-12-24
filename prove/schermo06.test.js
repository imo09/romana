// prove in Chromium di quello che entra con la 0.6.0: altre valute, percentuali, "ho pagato"
// uso: node prove/schermo06.test.js app/index.html [cartella foto]; LARGHEZZA e TEMA come in schermo.test.js
const { chromium } = require('playwright'), path = require('path');
const FILE = 'file://' + path.resolve(process.argv[2]), FOTO = process.argv[3], V051 = 'file://' + path.join(__dirname, 'riferimento', 'romana-0.5.1.html');
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let ok = 0, ko = 0; const t = (nome, cond, extra = '') => { if (cond) ok++; else { ko++; console.log('NO  ' + nome, extra); } };
const MISURE = [[390, 844], [360, 640], [320, 568], [1280, 800]].filter(([w]) => !process.env.LARGHEZZA || process.env.LARGHEZZA.split(',').includes(String(w)));
const TEMI = [false, true].filter(s => !process.env.TEMA || process.env.TEMA === (s ? 'scuro' : 'chiaro'));
(async () => {
  const br = await chromium.launch({ channel: 'chrome' });
  const telefono = async (et, [w, h], scuro, file = FILE) => {
    const cx = await br.newContext({ viewport: { width: w, height: h }, colorScheme: scuro ? 'dark' : 'light', hasTouch: w < 1000, reducedMotion: 'reduce' });
    await cx.addInitScript(() => Object.defineProperty(navigator, 'share', { value: async (d) => { window.__sh = d; }, configurable: true }));
    const p = await cx.newPage(), err = []; p.setDefaultTimeout(5000);
    p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
    const testi = (sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].map(e => { const k = e.cloneNode(true); k.querySelectorAll('.av,.sr').forEach(x => x.previousElementSibling?.matches('svg.fr') ? x.textContent = ' a ' : x.remove()); return k.textContent.replace(/\s+/g, ' ').trim(); }), sel);
    const x = { p, cx, err, testi };
    x.tocca = async (sel, ms = 90) => { await p.click(sel); await p.waitForTimeout(ms); };
    x.scrivi = (k, v) => p.fill(`[data-k=${k}]`, v);
    x.uno = async (sel) => (await testi(sel))[0] || '';
    x.tit = () => p.evaluate(() => document.querySelector('.foglio:not(.via) #tf')?.textContent || '');
    x.toast = () => p.evaluate(() => document.querySelector('.toast span')?.textContent || '');
    x.esc = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(280); };
    x.dati = () => p.evaluate(() => { const S = JSON.parse(localStorage.getItem('pari.v1')); return S.conti[S.ultimo]; });
    x.saldi = () => p.evaluate(() => { const S = JSON.parse(localStorage.getItem('pari.v1')); return Object.fromEntries(P.saldi(S.conti[S.ultimo]).map(s => [s.nome, s.saldo])); });
    x.largo = async (dove) => { const d = await p.evaluate(() => { const c = document.querySelector('.foglio:not(.via) .corpo'); return Math.max(document.documentElement.scrollWidth - innerWidth, c ? c.scrollWidth - c.clientWidth : 0); }); t(`${et}: nessuno scorrimento orizzontale (${dove})`, d <= 0, d); };
    x.foto = async (nome) => { if (FOTO) await p.screenshot({ path: `${FOTO}/${nome}-${w}${scuro ? '-scuro' : ''}.png` }); };
    x.link = async (sel) => { await p.evaluate(() => { window.__sh = null; }); await x.tocca(sel, 250); return p.evaluate(() => window.__sh?.url || ''); };
    x.manda = async (m) => { await x.tocca('[data-a=condividi]', 250); const u = await x.link(`[data-a=link][data-m=${m}]`); await x.esc(); return u; };
    x.apriLink = async (url) => { await p.evaluate((u) => { location.hash = u.split('#')[1]; }, url); await p.waitForTimeout(400); };
    x.reg = async (n) => { await x.tocca('[data-a=contoMenu] >> nth=0', 250); await x.tocca('[data-a=registro]', 250); const r = (await testi('.log .lx')).slice(0, n); await x.esc(); await x.esc(); return r; };
    x.tab = (v) => x.tocca(`[data-a=tab][data-v=${v}]`, 150);
    x.totale = () => p.evaluate(() => { const k = document.querySelector('.big').cloneNode(true); k.querySelector('.sr').remove(); return k.textContent; });
    await p.goto(file); await p.waitForTimeout(300); return x;
  };
  const zero = (s) => Object.values(s).reduce((a, b) => a + b, 0) === 0;
  for (const scuro of TEMI) for (const mis of MISURE) {
    const et = `${mis[0]} ${scuro ? 'scuro' : 'chiaro'} 0.6`, A = await telefono(et, mis, scuro);
    // ---- valuta alla creazione
    await A.tocca('[data-a=nuovoConto]', 200); t(`${et}: valute pronte`, eq(await A.testi('[data-a=valuta]'), ['€', 'USD', 'GBP', 'CHF', 'Altra']));
    await A.scrivi('nome', 'Danimarca'); for (const n of ['Anna', 'Luca']) { await A.scrivi('np', n); await A.tocca('[data-a=addP]'); }
    await A.tocca('[data-a=valuta][data-v=altra]'); await A.tocca('[data-a=creaConto]', 200); t(`${et}: "Altra" vuole una sigla`, (await A.toast()) === 'Manca la valuta');
    await A.scrivi('altra', 'dkk'); await A.largo('nuovo conto'); await A.tocca('[data-a=creaConto]', 250); t(`${et}: conto in un'altra valuta`, (await A.dati()).valuta === 'DKK' && (await A.totale()) === '0,00DKK', await A.totale());
    await A.tocca('[data-a=conti]', 200); await A.tocca('[data-a=nuovoConto]', 200);
    await A.scrivi('nome', 'Londra'); for (const n of ['Anna', 'Luca', 'Marta']) { await A.scrivi('np', n); await A.tocca('[data-a=addP]'); } await A.tocca('[data-a=creaConto]', 250);
    // ---- spesa in un'altra valuta: il cambio si scrive la prima volta
    await A.tocca('[data-a=nuovoMov]', 250); await A.scrivi('imp', '80'); await A.scrivi('desc', 'Cena'); await A.tocca('[data-a=vals]'); await A.largo('scelta della valuta');
    t(`${et}: la valuta del conto è scelta in partenza`, (await A.uno('[data-a=setVal].on')) === '€');
    t(`${et}: i comandi nuovi sono alti almeno 44 px`, await A.p.evaluate(() => [...document.querySelectorAll('[data-a=vals],[data-a=setVal],[data-a=altraVal]')].every(b => b.getBoundingClientRect().height >= 44)));
    await A.tocca('[data-a=setVal][data-v=GBP]'); t(`${et}: chiede il cambio e ci mette il cursore`, await A.p.evaluate(() => document.activeElement.dataset.k === 'x' && document.querySelector('[data-k=imp]').value === '80'));
    await A.tocca('[data-a=salvaMov]', 150); t(`${et}: senza cambio non si salva`, (await A.toast()) === 'Manca il cambio' && (await A.tit()) === 'Nuovo movimento');
    await A.scrivi('x', '1.085'); await A.tocca('[data-a=salvaMov]', 150); t(`${et}: "1.085" è ambiguo: non passa`, (await A.toast()).startsWith('Cambio non valido') && (await A.uno('#conv')) === '');
    await A.scrivi('x', '0,8'); t(`${et}: si legge quanto fa nella valuta del conto`, (await A.uno('#conv')) === '= 100,00 €' && (await A.uno('#inv')) === '1 GBP = 1,25 €' && (await A.uno('.resto')) === 'circa 26,67 GBP a testa', [await A.uno('#conv'), await A.uno('#inv'), await A.uno('.resto')]);
    await A.largo('spesa in GBP'); await A.foto('60-spesa-gbp');
    // ---- percentuali: 50, 30, 20
    await A.tocca('[data-a=div][data-v=quote]'); t(`${et}: "Quote o %" sta nel pulsante`, await A.p.evaluate(() => [...document.querySelectorAll('.seg button')].every(b => b.scrollWidth <= b.clientWidth + 1)));
    t(`${et}: tre parti uguali fanno 100,00%`, (await A.testi('.pz')).map(x => +x.split('%')[0].replace(',', '')).reduce((a, b) => a + b, 0) === 10000, await A.testi('.pz'));
    for (const [i, n] of [50, 30, 20].entries()) await A.p.fill(`[data-p] >> nth=${i}`, String(n));
    t(`${et}: percentuale e parte di ognuno`, eq(await A.testi('.pz'), ['50,00% - 40,00', '30,00% - 24,00', '20,00% - 16,00']), await A.testi('.pz')); await A.largo('percentuali'); await A.foto('61-percentuali');
    await A.p.fill('[data-p] >> nth=2', ''); await A.p.focus('[data-k=desc]'); t(`${et}: una quota vuota torna 1`, await A.p.evaluate(() => document.querySelectorAll('[data-p]')[2].value === '1' && document.querySelectorAll('.conta button')[4].disabled));
    await A.p.fill('[data-p] >> nth=2', '20'); await A.tocca('[data-a=salvaMov]', 250); // il tocco su Salva esce dal campo e deve valere
    t(`${et}: salvata: totale convertito, importo originale nella riga`, (await A.totale()) === '100,00€' && (await A.uno('main [data-a=mov] .t2')).startsWith('Anna - 80,00 GBP') && (await A.uno('main [data-a=mov] .am > span')) === '100,00', await A.uno('main [data-a=mov]'));
    t(`${et}: l'importo originale si legge tutto`, await A.p.evaluate(() => { const e = document.querySelector('main [data-a=mov] .tr'); return e.scrollWidth <= e.clientWidth + 1; }));
    t(`${et}: saldi giusti e a somma zero`, eq(await A.saldi(), { Anna: 5000, Luca: -3000, Marta: -2000 }), await A.saldi());
    let d = await A.dati(); t(`${et}: nei dati resta l'importo scritto`, d.v === 4 && d.mov[0].imp === 8000 && d.mov[0].val === 'GBP' && d.cambi.GBP.x === .8);
    t(`${et}: Registro con il cambio`, (await A.reg(1))[0] === 'Ha aggiunto Cena 80,00 GBP (Anna) - cambio 1 € = 0,80 GBP', await A.reg(1));
    // ---- seconda spesa nella stessa valuta, a importi: il cambio c'è già, le parti sono in GBP
    await A.tocca('[data-a=nuovoMov]', 250); await A.scrivi('imp', '10'); await A.tocca('[data-a=vals]'); t(`${et}: le valute del conto vengono prima`, (await A.testi('[data-a=setVal]')).slice(0, 2).join() === '€,GBP'); await A.tocca('[data-a=setVal][data-v=GBP]');
    t(`${et}: il cambio non si chiede più`, await A.p.evaluate(() => !document.querySelector('[data-k=x]') && document.querySelector('.conv').textContent.includes('1 € = 0,80 GBP') && !!document.querySelector('.conv [data-a=cambio]')));
    await A.tocca('[data-a=div][data-v=importi]'); await A.p.fill('[data-q] >> nth=0', '3'); await A.p.fill('[data-q] >> nth=1', '3'); t(`${et}: a importi quello che manca è in GBP`, (await A.uno('.resto')) === 'mancano 4,00 GBP', await A.uno('.resto'));
    await A.p.fill('[data-q] >> nth=2', '4'); await A.scrivi('desc', 'Bus'); await A.tocca('[data-a=salvaMov]', 250); t(`${et}: parti convertite a somma zero`, (await A.totale()) === '112,50€' && zero(await A.saldi()), await A.saldi());
    // ---- riaprire, e tornare alla valuta del conto
    await A.tocca('main [data-a=mov]:has-text("Bus")', 250); t(`${et}: riaprendola si rivede com'era scritta`, await A.p.evaluate(() => document.querySelector('[data-k=imp]').value === '10,00' && document.querySelector('[data-a=vals]').textContent.trim() === 'GBP' && document.querySelectorAll('[data-q]')[2].value === '4,00'));
    await A.tocca('[data-a=vals]'); await A.tocca('[data-a=setVal][data-v="€"]'); await A.tocca('[data-a=salvaMov]', 250); d = await A.dati(); t(`${et}: da GBP a €`, !('val' in d.mov[1]) && (await A.totale()) === '110,00€' && (await A.reg(1))[0] === 'Ha modificato Bus: importo 10,00 GBP a 10,00 €', await A.reg(1));
    // ---- il cambio si corregge dal conto: si ricalcola tutto
    await A.tocca('[data-a=contoMenu] >> nth=0', 250); t(`${et}: la valuta del conto è ferma`, await A.p.evaluate(() => document.querySelector('[data-ch=valuta]').disabled)); await A.largo('conto con i cambi');
    await A.tocca('[data-a=cambio][data-v=GBP]', 250); await A.scrivi('x', '1'); t(`${et}: prima si vede l'effetto`, (await A.uno('.eff')).startsWith('Totale spese110,00 a 90,00'), await A.uno('.eff')); await A.largo('cambio'); await A.foto('62-cambio');
    await A.scrivi('x', 'abc'); await A.tocca('[data-a=salvaCambio]', 150); t(`${et}: un cambio sbagliato non passa`, (await A.tit()) === 'Cambio GBP');
    await A.scrivi('x', '1'); await A.tocca('[data-a=salvaCambio]', 250); await A.esc(); t(`${et}: cambiato il cambio, cambia tutto`, (await A.totale()) === '90,00€' && zero(await A.saldi()) && (await A.reg(1))[0] === 'Ha cambiato il cambio: 1 € = 0,80 a 1,00 GBP', await A.reg(1));
    // ---- testo veloce
    await A.tocca('[data-a=veloce]', 250); await A.scrivi('txt', 'Luca 30 benzina, Anna 54 usd museo, Luca a Marta 20 sterline'); t(`${et}: testo veloce: chiede il cambio che manca`, (await A.uno('.prev .neg')) === 'manca il cambio USD' && (await A.uno('#addv')) === 'Aggiungi 2');
    await A.largo('testo veloce'); await A.tocca('.prev [data-a=cambio]', 250); await A.scrivi('x', '1,08'); await A.tocca('[data-a=salvaCambio]', 250); t(`${et}: scritto il cambio, entra anche quella`, (await A.uno('#addv')) === 'Aggiungi 3' && (await A.testi('.prev .am')).join() === '30,00,50,00,20,00', await A.testi('.prev .am'));
    await A.tocca('[data-a=aggiungiVeloce]', 250); t(`${et}: tre movimenti, due valute in più`, (await A.totale()) === '170,00€' && zero(await A.saldi()) && (await A.dati()).cambi.USD.x === 1.08); await A.foto('63-elenco');
    // ---- quello che non entra resta nel foglio; una valuta scritta a mano vale anche toccando subito Salva
    const nm = (await A.dati()).mov.length; await A.tocca('[data-a=veloce]', 250); await A.scrivi('txt', 'Anna 10 pane\nMarta 3000 yen sushi'); await A.tocca('[data-a=aggiungiVeloce]', 250); t(`${et}: testo veloce: la riga senza cambio resta da sistemare`, (await A.dati()).mov.length === nm + 1 && (await A.p.inputValue('[data-k=txt]')) === 'Marta 3000 yen sushi' && (await A.uno('.prev .neg')) === 'manca il cambio JPY', await A.uno('.prev')); await A.esc();
    await A.tocca('main [data-a=mov]:has-text("Pane")', 250); await A.tocca('[data-a=vals]'); await A.tocca('[data-a=altraVal]'); await A.scrivi('altra', 'dkk'); await A.tocca('[data-a=salvaMov]', 200); t(`${et}: "Altra" e subito Salva: chiede il cambio, non salva in euro`, (await A.tit()) === 'Spesa' && (await A.uno('[data-a=vals]')) === 'DKK' && await A.p.evaluate(() => document.activeElement.dataset.k === 'x'));
    await A.tocca('[data-a=vals]'); await A.tocca('[data-a=setVal][data-v="€"]'); t(`${et}: tornando a € il cursore resta sulla valuta`, await A.p.evaluate(() => document.activeElement.dataset.a === 'vals')); await A.tocca('.foglio [data-a=elimMov]', 250);
    await A.tocca('[data-a=condividi]', 250); await A.tocca('[data-a=testo]', 250); t(`${et}: nel testo c'è l'importo originale`, (await A.uno('.testo')).includes('50,00 € (54,00 USD)') && (await A.uno('.testo')).includes('1 € = 1,08 USD')); await A.esc(); await A.esc();
    const prima = await A.saldi(); await A.p.reload(); await A.p.waitForTimeout(300); t(`${et}: dopo la ricarica i conti sono gli stessi`, eq(await A.saldi(), prima) && (await A.totale()) === '170,00€');
    // ---- chi partecipa propone in una valuta che il conto non ha
    const B = await telefono(et, mis, scuro); await B.apriLink(await A.manda('v')); t(`${et}: chi partecipa vede gli stessi saldi`, eq(await B.saldi(), prima));
    await B.tocca('[data-a=contoMenu] >> nth=0', 250); t(`${et}: chi partecipa legge i cambi e non li tocca`, (await B.uno('.corpo')).includes('1 € = 1,08 USD') && await B.p.evaluate(() => !document.querySelector('.foglio [data-a=cambio]'))); await B.tocca('[data-a=me] >> nth=2'); await B.esc();
    await B.tocca('[data-a=nuovoMov]', 250); await B.scrivi('imp', '47'); await B.scrivi('desc', 'Treno'); await B.tocca('[data-a=vals]'); await B.tocca('[data-a=setVal][data-v=CHF]'); await B.scrivi('x', '0,94'); await B.tocca('[data-a=setDa] >> nth=0'); await B.tocca('[data-a=salvaMov]', 250);
    t(`${et}: la proposta non tocca saldi e cambi`, eq(await B.saldi(), prima) && !(await B.dati()).cambi.CHF && (await B.uno('main [data-a=proposta] .am')) === '50,00');
    await B.tocca('[data-a=nuovoMov]', 250); await B.tocca('[data-a=vals]'); await B.tocca('[data-a=setVal][data-v=CHF]'); t(`${et}: alla seconda proposta il cambio è già scritto`, await B.p.evaluate(() => document.querySelector('[data-k=x]').value === '0,94')); await B.tocca('.fh [data-a=chiudi]', 300);
    await A.apriLink(await B.link('main [data-a=inviaProposte]')); await A.tocca('main [data-a=proposta]', 250); t(`${et}: chi approva vede il cambio nuovo e l'effetto`, (await A.uno('.corpo')).includes('Porta con sé il cambio 1 € = 0,94 CHF') && (await A.uno('.eff')).includes('170,00') && (await A.uno('.eff')).includes('220,00'), await A.uno('.corpo')); await A.largo('proposta in CHF'); await A.foto('64-proposta-chf');
    await A.tocca('[data-a=approva]', 250); t(`${et}: approvata: entra con il suo cambio`, (await A.totale()) === '220,00€' && (await A.dati()).cambi.CHF.x === .94 && zero(await A.saldi()));
    // ---- "ho pagato": conto chiuso
    await A.tab('saldi'); await A.tocca('[data-a=chiudiMovimenti]', 200); await A.tocca('[data-a=confOk]', 250); await B.apriLink(await A.manda('v')); if ((await B.tit()) === 'Cosa cambia') await B.tocca('[data-a=accetta]', 300); await B.tab('saldi');
    await B.tab('mov'); t(`${et}: chi partecipa vede che è chiuso`, (await B.testi('main .pill')).includes('Partecipi') && (await B.testi('main .pill')).includes('Chiuso'), await B.testi('main .pill')); await B.largo('partecipa, chiuso'); await B.tab('saldi');
    const piano = await B.testi('[data-a=hoPagato]'); t(`${et}: a conto chiuso chi partecipa può toccare i pagamenti`, piano.length > 0 && await B.p.evaluate(() => !document.querySelector('[data-a=segna],[data-a=riapri]')), piano);
    const miei = piano.findIndex(x => x.startsWith('Marta a ')), saldiB = await B.saldi(), quanti = piano.length;
    await B.tocca(`[data-a=hoPagato] >> nth=${Math.max(0, miei)}`, 250); t(`${et}: segnato: in attesa, i saldi non cambiano`, (await B.testi('main .riga [class="tr va"]')).includes('Segnato, da inviare') && (await B.uno('main [data-a=inviaProposte]')) === 'Invia a chi conferma' && await B.p.evaluate(() => document.activeElement.dataset.a === 'proposta') && eq(await B.saldi(), saldiB) && (await B.toast()).startsWith('Segnato')); await B.largo('segnato'); await B.foto('65-segnato');
    await B.tab('mov'); t(`${et}: a conto chiuso non si propone altro`, await B.p.evaluate(() => !document.querySelector('[data-a=nuovoMov],[data-a=veloce]'))); await B.tab('saldi');
    const inviato = await B.link('main [data-a=inviaProposte]'); t(`${et}: inviato: in attesa di conferma`, (await B.testi('main .riga [class="tr va"]')).includes('In attesa di conferma'));
    await A.apriLink(inviato); t(`${et}: arriva a chi conferma`, (await A.toast()) === '1 proposta ricevuta' && (await A.dati()).stato === 'chiuso', await A.toast());
    await A.tocca('[data-a=avvisi]', 250); t(`${et}: la campanella dice chi, quanto e a chi`, /^Marta ha segnato \d+,\d\d a (Anna|Luca)$/.test(await A.uno('.foglio [data-a=proposta] .t1')), await A.uno('.foglio [data-a=proposta] .t1')); t(`${et}: e di che pagamento si tratta`, (await A.uno('.foglio [data-a=proposta] .t2')).startsWith('pagamento Marta'), await A.uno('.foglio [data-a=proposta] .t2')); await A.foto('66-avvisi');
    await A.tocca('.foglio [data-a=proposta]', 250); t(`${et}: il foglio del pagamento`, (await A.tit()) === 'Pagamento' && (await A.uno('[data-a=approva]')) === 'Conferma'); await A.largo('pagamento'); await A.scrivi('nota', 'Non arrivati'); await A.tocca('[data-a=rifiuta]', 250); await A.esc();
    t(`${et}: rifiutato: i saldi restano`, eq(await A.saldi(), saldiB) && (await A.reg(1))[0].startsWith('Ha rifiutato il pagamento Marta'), await A.reg(1));
    await B.apriLink(await A.manda('v')); if ((await B.tit()) === 'Cosa cambia') await B.tocca('[data-a=accetta]', 300); t(`${et}: chi l'aveva segnato legge il rifiuto`, (await B.uno('main .striscia')).includes('Non arrivati'), await B.uno('main .striscia')); await B.tab('saldi');
    await B.tocca('[data-a=hoPagato]:has-text("Marta") >> nth=0', 250); await A.apriLink(await B.link('main [data-a=inviaProposte]')); await A.tab('saldi');
    t(`${et}: la riga del pareggio dice da confermare`, (await A.testi('[data-a=segna] .t2')).join() === 'Segnato da Marta, da confermare', await A.testi('[data-a=segna] .t2')); await A.foto('67-da-confermare');
    await A.tocca('[data-a=segna]:has-text("da confermare")', 250); t(`${et}: toccandola si conferma`, (await A.toast()) === 'Pagamento confermato' && (await A.saldi()).Marta === 0 && (await A.dati()).mov.filter(m => m.pg && !m.del).length === 1 && (await A.dati()).prop.every(p => p.stato !== 'attesa'));
    for (let i = 1; i < quanti; i++) await A.tocca('[data-a=segna]:not(.fatto) >> nth=0', 200); t(`${et}: spuntati tutti, siete pari`, (await A.testi('.pari b')).join() === 'Siete pari' && Object.values(await A.saldi()).every(x => x === 0), await A.saldi());
    await B.apriLink(await A.manda('v')); if ((await B.tit()) === 'Cosa cambia') await B.tocca('[data-a=accetta]', 300); await B.tab('saldi'); t(`${et}: anche chi partecipa è in pari`, eq(await B.saldi(), await A.saldi()) && (await B.testi('.pari b')).join() === 'Siete pari'); await B.tocca('[data-a=avvisi]', 250); t(`${et}: e legge che è stato confermato`, (await B.testi('.foglio [data-a=proposta] .t1')).includes('Anna ha confermato'), await B.testi('.foglio [data-a=proposta] .t1')); await B.esc();
    // ---- proposte spente: a conto chiuso non si segna
    await B.p.evaluate(() => { const S = JSON.parse(localStorage.getItem('pari.v1')), c = S.conti[S.ultimo]; c.noprop = true; c.mov.filter(m => m.pg).forEach(m => { m.del = true; }); localStorage.setItem('pari.v1', JSON.stringify(S)); }); await B.p.reload(); await B.p.waitForTimeout(300); await B.tab('saldi');
    t(`${et}: con le proposte spente i pagamenti si leggono soltanto`, await B.p.evaluate(() => !document.querySelector('[data-a=hoPagato],[data-a=inviaProposte]') && document.querySelectorAll('.riga .chk').length > 0));
    t(`${et}: nessun errore`, !A.err.length && !B.err.length, [A.err, B.err]); await A.cx.close(); await B.cx.close();
  }
  if (MISURE.some(([w]) => w === 390) && TEMI.includes(false)) { // ---- con la 0.5.1: i suoi conti si aprono uguali; un conto con altre valute lì viene rifiutato
    const et = '0.5.1', mis = [390, 844], V = await telefono(et, mis, false, V051), N = await telefono(et, mis, false);
    await V.tocca('[data-a=esempio][data-v=cassa]', 300); await V.tocca('[data-a=nuovoMov]', 250); await V.scrivi('imp', '33,30'); await V.tocca('[data-a=div][data-v=quote]'); await V.tocca('[data-a=peso][data-v="1"] >> nth=0'); await V.tocca('[data-a=salvaMov]', 250);
    const salvati = await V.p.evaluate(() => localStorage.getItem('pari.v1')), sv = await V.saldi(), link = await V.manda('e');
    await N.p.evaluate((s) => localStorage.setItem('pari.v1', s), salvati); await N.p.reload(); await N.p.waitForTimeout(300); t('dalla 0.5.1: dati salvati, saldi identici', eq(await N.saldi(), sv) && (await N.totale()) === (await V.totale()));
    await N.p.evaluate(() => localStorage.clear()); await N.p.reload(); await N.p.waitForTimeout(300); await N.apriLink(link); t('dalla 0.5.1: link di modifica, saldi identici', eq(await N.saldi(), sv)); if (await N.tit()) await N.tocca('.foglio .chip >> nth=0');
    await V.apriLink(await N.manda('e')); t('verso la 0.5.1: senza novità il conto resta leggibile', (await N.dati()).v === 2 && (await V.toast()) === 'Conto già aggiornato', await V.toast());
    await N.tocca('[data-a=nuovoMov]', 250); await N.scrivi('imp', '10'); await N.tocca('[data-a=vals]'); await N.tocca('[data-a=setVal][data-v=USD]'); await N.scrivi('x', '1,1'); await N.tocca('[data-a=salvaMov]', 250);
    await V.apriLink(await N.manda('e')); t('verso la 0.5.1: con altre valute chiede di aggiornare e non tocca nulla', (await V.toast()).startsWith('Aggiorna romana') && eq(await V.saldi(), sv), await V.toast());
    t('0.5.1: nessun errore', !V.err.length && !N.err.length, [V.err, N.err]); await V.cx.close(); await N.cx.close();
  }
  if (MISURE.some(([w]) => w === 390) && TEMI.includes(false)) { // ---- un conto guasto non blocca gli altri
    const A = await telefono('guasto', [390, 844], false), { p } = A; await A.tocca('[data-a=esempio]:not([data-v])', 250); const buono = await A.dati(), manda = (x, m = 'e') => A.apriLink('#' + m + '=j' + Buffer.from(JSON.stringify(x)).toString('base64url'));
    const mov = { ...buono.mov[0], id: 'zz1' }, b = (id, x, y = {}) => ({ ...buono, id, prop: [], mov: [{ ...mov, ...x }], ...y });
    for (const [nome, x] of [['importo enorme', b('g1', { imp: 1e17 + 16 })], ['chi divide non esiste', b('g2', { per: ['nessuno'] })]]) { await manda(x); t(`link ostile: ${nome}`, (await A.toast()) === 'Link non valido' && (await A.dati()).id === buono.id, await A.toast()); }
    await manda(b('g3', { data: ['2026-12-01'], div: 'quote', pesi: Object.fromEntries(mov.per.map(k => [k, 1e308])) })); t('link ostile: date e quote impossibili si leggono pulite', (await A.toast()) === 'Conto aperto'); await A.esc();
    await manda(b('g4', {}, { valuta: '<style>', nome: 'Strano' })); await A.esc(); await A.tocca('[data-a=conti]', 250); t('link ostile: una sigla con codice non rompe l\'elenco', await p.evaluate(() => document.querySelectorAll('[data-a=apri]').length === 3 && !document.querySelector('#app style') && !!document.querySelector('[data-a=nuovoConto]')));
    await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('pari.v1')); S.conti.g4.mov.push(null); S.ultimo = 'g4'; localStorage.setItem('pari.v1', JSON.stringify(S)); }); await p.reload(); await p.waitForTimeout(300);
    t('avvio con un conto guasto: gli altri ci sono, quello è nel cestino', await p.evaluate(() => document.querySelectorAll('[data-a=apri]').length === 2 && 'g4' in JSON.parse(localStorage.getItem('pari.v1')).cestino) && (await A.toast()).startsWith('Un conto non si apre'), await A.toast());
    t('conto guasto: nessun errore', !A.err.length, A.err); await A.cx.close();
  }
  await br.close(); console.log(`schermo 0.6: ${ok} controlli passati, ${ko} falliti`); process.exit(ko ? 1 : 0);
})().catch(e => { console.log('NO  interrotto: ' + e.message.split('\n').slice(0, 4).join(' ')); console.log(`schermo 0.6: ${ok} controlli passati, ${ko + 1} falliti`); process.exit(1); });
