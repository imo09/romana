// verifica dei contrasti a schermo: ogni testo visibile contro il suo fondo reale, in chiaro e in scuro
const { chromium } = require('playwright');
const FILE = 'file://' + process.argv[2], SOLO = process.argv[3];
const misura = () => {
  const rgb = (s) => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; };
  const sopra = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = (c) => { const v = [c.r, c.g, c.b].map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const fondo = (el) => { const pila = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.a > 0) { pila.push(c); if (c.a === 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (const c of pila.reverse()) b = sopra(c, b); return b; };
  const opac = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const out = [], visti = new Set();
  const vede = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.sr,[inert]') ; };
  const prova = (el, testo, col, tipo, min) => {
    if (!vede(el) || el.closest('[disabled]')) return;
    const b = fondo(el), f = sopra({ ...col, a: col.a * opac(el) }, b), k = cr(f, b);
    const chi = (el.className && String(el.className.baseVal ?? el.className).trim().split(/\s+/)[0]) || el.tagName.toLowerCase(), id = tipo + chi + Math.round(k * 10);
    if (k < min && !visti.has(id)) { visti.add(id); out.push(`${tipo} ${k.toFixed(2)} < ${min}  .${chi}  "${testo.trim().slice(0, 28)}"`); }
  };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { if (!n.textContent.trim()) continue; const el = n.parentElement, s = getComputedStyle(el), px = parseFloat(s.fontSize), grande = px >= 24 || (px >= 18.66 && +s.fontWeight >= 600); prova(el, n.textContent, rgb(s.color), 'testo', grande ? 3 : 4.5); }
  document.querySelectorAll('input,textarea').forEach(el => { const s = getComputedStyle(el); if (el.value) prova(el, el.value, rgb(s.color), 'campo', 4.5); else if (el.placeholder) { const p = getComputedStyle(el, '::placeholder'); prova(el, el.placeholder, { ...rgb(p.color), a: rgb(p.color).a * +p.opacity }, 'segnaposto', 4.5); } });
  document.querySelectorAll('svg.i').forEach(el => prova(el, el.closest('[aria-label]')?.getAttribute('aria-label') || 'icona', rgb(getComputedStyle(el).color), 'icona', 3));
  // contorni che servono a riconoscere un controllo
  document.querySelectorAll('.in,.chip:not(.on),.seg,.chk,.tog,.conta,.tile,.ico.tocca').forEach(el => { const s = getComputedStyle(el), bw = parseFloat(s.borderTopWidth); const c = bw ? rgb(s.borderTopColor) : rgb(s.backgroundColor); if (!vede(el)) return; const b = fondo(el.parentElement), k = cr(sopra(c, b), b), chi = String(el.className).split(/\s+/).slice(0, 2).join('.'), id = 'bordo' + chi + Math.round(k * 10); if (k < 3 && !visti.has(id)) { visti.add(id); out.push(`contorno ${k.toFixed(2)} < 3  .${chi}`); } });
  return out;
};
(async () => {
  const br = require('./rete.js').isola(await chromium.launch({ channel: 'chrome' })); let tot = 0, schermate = 0;
  for (const scuro of [true, false]) {
    if (SOLO && SOLO !== (scuro ? 'scuro' : 'chiaro')) continue;
    const cx = await br.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scuro ? 'dark' : 'light', reducedMotion: 'reduce' }); const p = await cx.newPage(); await cx.route('https://romana.nautargo.workers.dev/**', r => r.abort());
    const guarda = async (nome) => { await p.waitForTimeout(250); const r = await p.evaluate(misura); schermate++; tot += r.length; if (r.length) console.log(`${scuro ? 'scuro' : 'chiaro'} / ${nome}\n   ` + r.join('\n   ')); };
    const t = async (s) => { await p.click(s); await p.waitForTimeout(120); }, esc = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(280); };
    await p.goto(FILE); await p.waitForTimeout(300); await guarda('schermata vuota');
    await t('[data-a=nuovoConto]'); await guarda('nuovo conto'); await esc();
    await t('[data-a=apriLink]'); await guarda('apri link'); await esc();
    await t('[data-a=esempio]'); await guarda('movimenti');
    await t('[data-a=nuovoMov]'); await guarda('nuova spesa'); await p.fill('[data-k=imp]', '90'); await t('[data-a=div][data-v=quote]'); await guarda('spesa a quote'); await t('[data-a=div][data-v=importi]'); await guarda('spesa a importi'); await t('[data-a=cats]'); await guarda('categorie della spesa'); await esc(); await p.waitForTimeout(300); await guarda('avviso bozza');
    await t('[data-a=veloce]'); await p.fill('[data-k=txt]', 'Anna 30 benzina, Gino 5 caffè'); await guarda('testo veloce'); await esc();
    await t('[data-a=tab][data-v=saldi]'); await guarda('saldi'); await t('[data-a=tab][data-v=ana]'); await guarda('analisi'); await t('[data-a=anaPer][data-v=anno]'); await t('.col:has(i:not([style="height:0%"])) >> nth=0'); await guarda('analisi, una barra scelta'); await t('.passo [data-a=anaCol]');
    for (const d of ['cat', 'chi']) { await t(`main [data-a=anaDist][data-v=${d}]`); for (const g of ['torta', 'barre', 'linee']) if (await p.$(`main [data-a=anaTipo][data-v=${g}]`)) { await t(`main [data-a=anaTipo][data-v=${g}]`); await guarda(`analisi, ${d}, ${g}`); } }
    await t('main [data-a=anaDist][data-v=cat]'); await t('main .lista [data-a=anaDett] >> nth=0'); await guarda('spese di una categoria'); await esc(); await t('[data-a=filtri]'); await guarda('vista e filtri'); await t('.foglio [data-a=anaF][data-n=cat] >> nth=0'); await esc(); await guarda('analisi con un filtro'); await t('main [data-a=anaAzzera]'); await t('[data-a=anaPer][data-v=date]'); await t('main [data-a=blocco]'); await guarda('spese dell\'analisi'); await esc();
    await t('[data-a=nuovoMov]'); await p.fill('[data-k=imp]', '30'); await p.fill('[data-k=desc]', 'Internet'); await p.selectOption('[data-ch=rip]', '1'); await p.selectOption('[data-ch=cpN]', '2'); await p.evaluate(() => { document.querySelector('.foglio .corpo').scrollTop = 9999; }); await guarda('spesa che si ripete'); await t('[data-a=salvaMov]'); await p.waitForTimeout(250); await t('main [data-a=ricorrenti]'); await guarda('ricorrenti'); await t('.foglio [data-a=regola]'); await guarda('una ricorrente'); await esc(); await esc();
    await t('[data-a=tab][data-v=saldi]');
    await t('.riga.sal'); await guarda('estratto'); await esc();
    await t('[data-a=condividi]'); await guarda('condividi'); await esc();
    await t('[data-a=contoMenu]'); await guarda('conto'); await p.fill('[data-k=np]', 'Marta'); await t('[data-a=addPConto]'); await p.waitForTimeout(200); await t('[data-a=ingTog]'); await guarda('spese già segnate'); await t('[data-a=ingOk]'); await guarda('conto con avviso');
    await t('.foglio [data-a=registro]'); await guarda('registro'); await esc(); await esc();
    await t('[data-a=chiudiMovimenti]'); await guarda('conferma'); await t('[data-a=confOk]'); await guarda('conto chiuso'); await t('[data-a=segna]'); await guarda('pagamento spuntato');
    await t('[data-a=conti]'); await guarda('elenco conti'); await t('[data-a=imp]'); await guarda('impostazioni'); await t('[data-a=foglio][data-v=guida]'); await guarda('guida'); await esc(); await t('[data-a=foglio][data-v=chi]'); await guarda('informazioni'); await esc(); await t('[data-a=foglio][data-v=cestino]'); await guarda('cestino'); await esc(); await esc();
    // 0.5.0: un conto con Cassa in rosso e proposte, visto prima da chi modifica e poi da chi partecipa
    const prepara = (me, altro = {}) => p.evaluate(([me, altro]) => {
      const c = P.nuovoConto('Montagna', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }, { id: 'm1', nome: 'Marta' }], true), tutti = ['a1', 'b1', 'm1'], oggi = new Date().toISOString().slice(0, 10), ora = Date.now() - 9e5;
      const mv = (id, t, tipo, da, imp, per, desc = '', aut = 'a1') => ({ id, c: ora + t, u: ora + t, tipo, imp, da, per, div: 'uguale', quote: null, desc, data: oggi, aut });
      c.tiene = 'b1';
      c.mov.push(mv('v1', 2, 'versa', 'a1', 5000, ['cassa']), mv('v2', 3, 'versa', 'b1', 5000, ['cassa']), mv('s1', 4, 'spesa', 'cassa', 9000, tutti, 'Spesa'), mv('s2', 5, 'spesa', 'cassa', 4000, tutti, 'Benzina'), mv('s3', 6, 'spesa', 'm1', 1500, tutti, 'Pane', 'm1'));
      P.proponi(c, { tipo: 'nuova', mov: mv('g1', 0, 'spesa', 'n1', 1200, [...tutti, 'n1'], 'Gelati'), pers: [{ id: 'n1', nome: 'Nina' }] }, 'm1', ora + 10);
      P.proponi(c, { tipo: 'modifica', rif: 's2', mov: { tipo: 'spesa', imp: 4600, da: 'cassa', desc: 'Benzina', data: oggi, div: 'uguale', per: ['a1', 'b1'], quote: null, pesi: null, cat: null } }, 'm1', ora + 11);
      P.proponi(c, { tipo: 'persona', per: { id: 'n2', nome: 'Pia' } }, 'm1', ora + 12);
      const no = P.proponi(c, { tipo: 'elimina', rif: 's3' }, 'm1', ora + 13), si = P.proponi(c, { tipo: 'nuova', mov: mv('g2', 0, 'versa', 'm1', 2000, ['cassa']) }, 'm1', ora + 14);
      P.decidi(c, no.id, false, 'a1', 'Il pane resta', ora + 20); P.decidi(c, si.id, true, 'a1', '', ora + 21); c.mov.find(m => m.id === 'g2').u += 5e5;
      c.log.push({ id: 'l1', t: ora + 20, a: 'Anna', p: 'a1', x: 'ha rifiutato la proposta di Marta: eliminazione di Pane 15,00 € (Marta) - Il pane resta' }, { id: 'l2', t: ora + 21, a: 'Luca', p: 'b1', x: 'ha modificato Benzina: importo 30,00 → 40,00 €' }, { id: 'l3', t: ora + 22, a: 'Luca', p: 'b1', x: 'ha acceso la Cassa: 100,00 € versati' });
      Object.assign(c, altro); c.v = 3; localStorage.setItem('pari.v1', JSON.stringify({ conti: { [c.id]: c }, me: { [c.id]: me }, rete: { [c.id]: { cod: 'c'.repeat(22), kc: 'k'.repeat(43), kp: 'p'.repeat(22), ...(me !== 'm1' && { km: 'm'.repeat(22) }), ver: 1, np: 0, h: '' } }, nov: { [c.id]: ['l2', 'l3'] }, ultimo: c.id, imp: { tema: 'auto', splash: false, info: true } }));
    }, [me, altro]).then(() => p.reload()).then(() => p.waitForTimeout(350));
    // un file con lo stesso conto e qualcosa di diverso: si apre l'anteprima
    const arriva = async () => {
      const c = await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('pari.v1')), c = Object.values(S.conti)[0], t = Date.now(); c.mov.push({ ...c.mov[4], id: 'z1', c: t, u: t, desc: 'Taxi', imp: 2200 }); Object.assign(c.mov[2], { imp: 9900, u: t }); Object.assign(c.mov[3], { del: true, u: t }); c.nome = 'Montagna 2'; c.uf.nome = t; c.noprop = true; c.uf.noprop = t; return c; });
      const [fc] = await Promise.all([p.waitForEvent('filechooser'), (async () => { await t('[data-a=conti]'); await t('[data-a=imp]'); await p.waitForTimeout(200); await t('[data-a=importa]'); })()]);
      await fc.setFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'romana', v: 1, conti: [c] })) }); await p.waitForTimeout(450);
    };
    const rete = (st) => p.evaluate((st) => { const S = JSON.parse(localStorage.getItem('pari.v1')); Object.assign(S.rete[S.ultimo], st); localStorage.setItem('pari.v1', JSON.stringify(S)); }, st).then(() => p.reload()).then(() => p.waitForTimeout(350));
    await prepara('a1'); await guarda('cassa e proposte, chi modifica');
    await t('main [data-a=vedi]'); await guarda('vedi'); await t('[data-a=vista][data-v=chi]'); await p.fill('[data-k=cerca]', 'a'); await guarda('vedi, vista cambiata'); await esc(); await guarda('elenco raggruppato'); await t('main [data-a=azzera]'); await t('[data-a=gruppo]'); await guarda('giorno chiuso'); await t('[data-a=gruppo]');
    await t('[data-a=avvisi]'); await guarda('avvisi di chi modifica'); await t('.foglio [data-a=proposta] >> nth=1'); await guarda('proposta di modifica con effetto'); await esc(); await esc();
    await t('main [data-a=proposta] >> nth=0'); await guarda('proposta con persona nuova'); await esc(); await t('main [data-a=proposta] >> nth=2'); await guarda('proposta di una persona'); await esc();
    await t('main [data-a=altri]'); await guarda('tutti i movimenti del giorno'); await t('main [data-a=mov]:has(svg.sp)'); await p.evaluate(() => document.querySelector('.foglio [data-a=origine]').scrollIntoView()); await guarda('movimento nato da una proposta'); await t('.foglio [data-a=origine]'); await guarda('provenienza'); await esc(); await esc();
    await t('[data-a=tab][data-v=saldi]'); await guarda('saldi con cassa in rosso'); await t('[data-a=estratto][data-id=cassa]'); await guarda('foglio della Cassa'); await esc(); await t('[data-a=chiudiMovimenti]'); await guarda('chiusura con proposte'); await esc();
    await t('[data-a=contoMenu]'); await guarda('conto con proposte e link'); await t('[data-a=foglio][data-v=rinnova]'); await guarda('rinnova i link'); await esc(); await t('[data-a=togliOnline]'); await guarda('togli dall\'online'); await esc(); await t('[data-a=togProp]'); await guarda('proposte spente'); await t('.foglio [data-a=registro]'); await guarda('registro con approvazioni'); await esc(); await esc();
    await t('[data-a=condividi]'); await guarda('condividi, chi modifica'); await t('[data-a=qr]'); await guarda('codice QR'); await esc(); await esc();
    await rete({ sp: Date.now() - 9e5 }); await p.waitForTimeout(900); await guarda('non ancora aggiornato'); await rete({ st: 'chiave' }); await guarda('link rinnovato da altri'); await rete({ st: 'assente' }); await guarda('non è più online'); await rete({ st: 'vecchia' }); await guarda('versione più nuova'); await prepara('a1');
    await arriva(); await guarda('anteprima all\'arrivo'); await p.evaluate(() => { document.querySelector('.corpo').scrollTop = 9999; }); await guarda('anteprima, in fondo'); await esc();
    await t('[data-a=conti]'); await t('[data-a=nuovoConto]'); await p.fill('[data-k=np]', 'Anna'); await t('[data-a=addP]'); await t('[data-a=modo]'); await p.fill('[data-k=quota]', '50'); await guarda('nuovo conto con Cassa'); await p.fill('[data-k=quota]', 'x'); await guarda('quota non valida'); await esc(); await p.waitForTimeout(300);
    await prepara('m1'); await guarda('proposte ed esiti, chi partecipa');
    await t('[data-a=avvisi]'); await guarda('avvisi di chi partecipa'); await t('.foglio [data-a=proposta] >> nth=1'); await guarda('proposta decisa'); await esc(); await esc();
    await t('main [data-a=proposta] >> nth=0'); await guarda('proposta in attesa, chi partecipa'); await esc();
    await t('[data-a=nuovoMov]'); await t('[data-a=npMov]'); await guarda('proponi una spesa con persona nuova'); await esc(); await t('main [data-a=mov] >> nth=0'); await guarda('proponi una modifica'); await esc();
    await t('[data-a=condividi]'); await guarda('condividi, chi partecipa'); await esc(); await t('[data-a=contoMenu]'); await guarda('conto, chi partecipa'); await esc();
    await prepara('m1', { noprop: true }); await guarda('proposte spente, chi partecipa');
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(350); await t('[data-a=esempio]:not([data-v])'); await t('[data-a=contoMenu]'); await t('[data-a=togCassa]'); await p.fill('[data-k=quota]', '50'); await t('[data-a=ingTog]'); await guarda('accendi la Cassa'); await p.evaluate(() => { document.querySelector('.corpo').scrollTop = 9999; }); await guarda('accendi la Cassa, effetto'); await esc(); await esc();
    // 0.6.0: altre valute, percentuali, pagamenti segnati
    const valute = (me, chiuso) => prepara(me).then(() => p.evaluate((chiuso) => {
      const S = JSON.parse(localStorage.getItem('pari.v1')), c = Object.values(S.conti)[0], t = Date.now() - 1e5;
      P.segnaCambio(c, 'GBP', .83, t); Object.assign(c.mov[4], { val: 'GBP', div: 'quote', pesi: { a1: 50, b1: 30, m1: 20 }, u: t });
      if (chiuso) { c.stato = 'chiuso'; c.uf.stato = t; P.rifiutaTutte(c, 'a1', '', t); P.proponi(c, P.pagato(c, P.pagamenti(c)[0], t + 1, c.mov[4].data), P.pagamenti(c)[0].da === 'cassa' ? 'm1' : P.pagamenti(c)[0].da, t + 1); }
      localStorage.setItem('pari.v1', JSON.stringify(S));
    }, chiuso)).then(() => p.reload()).then(() => p.waitForTimeout(350));
    await valute('a1'); await t('[data-a=nuovoMov]'); await p.fill('[data-k=imp]', '80'); await t('[data-a=vals]'); await t('[data-a=altraVal]'); await guarda('scelta della valuta'); await t('[data-a=setVal][data-v=USD]'); await p.fill('[data-k=x]', '1,08'); await guarda('spesa con cambio nuovo'); await esc(); await p.waitForTimeout(300);
    await t('main [data-a=mov]:has-text("GBP")'); await guarda('spesa in altra valuta, a quote'); await t('.conv [data-a=cambio]'); await p.fill('[data-k=x]', '0,9'); await guarda('cambio con effetto'); await esc(); await esc();
    await t('[data-a=veloce]'); await p.fill('[data-k=txt]', 'Anna 30 usd benzina'); await guarda('testo veloce, manca il cambio'); await esc(); await t('[data-a=contoMenu]'); await p.evaluate(() => document.querySelector('[data-ch=valuta]').scrollIntoView()); await guarda('conto con i cambi'); await esc();
    // 0.8.0: foto e cambio BCE
    await prepara('a1'); await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('pari.v1')), c = Object.values(S.conti)[0]; c.mov.filter(m => m.tipo === 'spesa').forEach((m, i) => { m.foto = 'f' + i; }); S.bce = { data: '2026-12-23', x: { USD: 1.0834, GBP: .8312 }, t: Date.now() }; localStorage.setItem('pari.v1', JSON.stringify(S)); }); await p.reload(); await p.waitForTimeout(350); await guarda('elenco con le foto');
    await t('main [data-a=mov]:has(.sr:text("Con foto"))'); await p.evaluate(() => document.querySelector('[data-a=vediFoto]').scrollIntoView()); await guarda('spesa con foto'); await t('[data-a=vediFoto]'); await p.waitForTimeout(400); await guarda('foto che non si scarica'); await esc(); await esc();
    await t('[data-a=nuovoMov]'); await p.fill('[data-k=imp]', '10'); await t('[data-a=vals]'); await t('[data-a=setVal][data-v=USD]'); await guarda('cambio BCE proposto'); await esc(); await p.waitForTimeout(300);
    await valute('a1', true); await t('[data-a=tab][data-v=saldi]'); await guarda('pagamento da confermare'); await t('[data-a=avvisi]'); await guarda('avvisi con un pagamento'); await t('.foglio [data-a=proposta] >> nth=0'); await guarda('foglio del pagamento'); await esc(); await esc();
    await valute('m1', true); await t('[data-a=tab][data-v=saldi]'); await guarda('pagamento segnato, chi partecipa');
    await cx.close();
  }
  await br.close(); console.log(`contrasti: ${schermate} schermate guardate, ${tot} punti sotto soglia`); process.exit(0);
})();
