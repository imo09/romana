// prove del motore di romana; il motore 0.2.0 serve da confronto
const fs = require('fs'), vm = require('vm');
function carica(file) {
  const html = fs.readFileSync(file, 'utf8'), a = html.indexOf('<script>') + 8, b = html.indexOf('</script>', a);
  const m = { exports: {} }; vm.runInNewContext(html.slice(a, b), { module: m, console, Math, Date, JSON, Object, Array, String, Number, Map, Set, RegExp, Float64Array, Uint8Array });
  return m.exports;
}
const P = carica(process.argv[2]), P0 = carica(process.argv[3]);
let ok = 0, ko = 0;
const t = (nome, cond, extra = '') => { if (cond) ok++; else { ko++; console.log('NO  ' + nome, extra); } };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let seme = 12345; const rnd = () => (seme = (seme * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const clona = (x) => JSON.parse(JSON.stringify(x));
const norma = (c) => { const x = clona(c); x.persone.sort((a, b) => a.id < b.id ? -1 : 1); x.mov.sort((a, b) => a.id < b.id ? -1 : 1); x.log.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); return x; };
// quello che passa dalla cassetta del servizio: ogni proposta controllata da sola, poi accolta da chi modifica
const cass = (L) => ({ prop: L.map(p => P.controllaProposta(clona(p))).filter(p => p && p.stato === 'attesa' && !p.del) });
const arriva = (c, l) => { const d = P.cassetta(clona(c), clona(l.prop), 1e13), era = (id) => (c.prop || []).find(p => p.id === id), n = (st) => (d.prop || []).filter(p => p.stato === st && l.prop.some(x => x.id === p.id) && !eq(era(p.id), p)).length; return { c: d, pr: { nuove: n('attesa'), ok: n('ok'), no: n('no') } }; };
const saldoNomi = (c) => Object.fromEntries(P.saldi(c).map(s => [s.nome, s.saldo]).sort());

// ---- importi e divisioni
t('fmt', P.fmt(123456) === '1.234,56' && P.fmt(-5) === '-0,05');
t('parse', P.parseImporto('1.234,56') === 123456 && P.parseImporto('12,5') === 1250 && isNaN(P.parseImporto('abc')));
let somme = true, zero = true;
for (let i = 0; i < 20000; i++) {
  const n = ri(1, 9), per = Array.from({ length: n }, (_, k) => 'p' + k), imp = ri(1, 500000), div = rnd() < .5 ? 'uguale' : 'quote';
  const m = { id: 'm' + i, imp, per, div, pesi: Object.fromEntries(per.map(k => [k, ri(1, 5)])) };
  const q = P.quoteDi(m); if (Object.values(q).reduce((a, b) => a + b, 0) !== imp) somme = false;
  if (!eq(q, P0.quoteDi(m))) somme = false;
}
t('20.000 divisioni: la somma torna e coincide con la 0.2', somme);

// ---- conti casuali
function contoCasuale(np, nm) {
  const c = P.nuovoConto('Prova', '€', Array.from({ length: np }, (_, i) => ({ id: 'p' + String(i).padStart(2, '0'), nome: 'N' + i })));
  for (let i = 0; i < nm; i++) {
    const da = c.persone[ri(0, np - 1)].id, tipo = rnd() < .85 ? 'spesa' : 'versa';
    let per = c.persone.map(p => p.id).filter(() => rnd() < .7); if (tipo === 'versa') per = per.filter(x => x !== da).slice(0, 1); if (!per.length) per = [c.persone.find(p => p.id !== da).id];
    const m = { id: 'm' + String(i).padStart(3, '0'), c: i + 1, u: i + 1, tipo, imp: ri(100, 20000), da, per, div: rnd() < .3 ? 'quote' : 'uguale', quote: null, desc: ['Cena', 'Benzina', 'Museo', 'Casello', 'Hotel', 'Spesa'][ri(0, 5)], data: '2026-12-2' + ri(0, 2) };
    if (m.div === 'quote') m.pesi = Object.fromEntries(per.map(k => [k, ri(1, 3)]));
    c.mov.push(m);
  }
  return c;
}
for (let i = 0; i < 300; i++) {
  const c = contoCasuale(ri(2, 9), ri(1, 25)), s = P.saldi(c);
  if (s.reduce((a, x) => a + x.saldo, 0) !== 0) zero = false;
  if (!eq(s, P0.saldi(c))) zero = false;
}
t('saldi a somma zero e uguali alla 0.2', zero);

// ---- pareggio: salda tutti, è il minimo, è lo stesso con le persone in altro ordine
function minimo(v) { // ricerca completa, indipendente dal motore
  v = v.filter(x => x); let best = Infinity;
  (function vai(i, n) { while (i < v.length && !v[i]) i++; if (i === v.length) { best = Math.min(best, n); return; } if (n >= best) return;
    for (let j = i + 1; j < v.length; j++) if (v[i] * v[j] < 0) { v[j] += v[i]; vai(i + 1, n + 1); v[j] -= v[i]; } })(0, 0);
  return best;
}
let salda = true, min = true, stesso = true, meglio = 0, casi = 0, peggio = 0;
for (let i = 0; i < 1500; i++) {
  const n = ri(2, 10), v = Array.from({ length: n - 1 }, () => ri(-40, 40) * (rnd() < .5 ? 50 : 1)); v.push(-v.reduce((a, b) => a + b, 0));
  const sal = v.map((x, k) => ({ id: 'q' + String(k).padStart(2, '0'), saldo: x }));
  const pg = P.pareggio(sal), r = Object.fromEntries(sal.map(s => [s.id, s.saldo]));
  pg.forEach(p => { r[p.da] += p.imp; r[p.a] -= p.imp; if (p.imp <= 0) salda = false; });
  if (Object.values(r).some(x => x)) salda = false;
  const m = minimo(v.slice()); if (pg.length !== m) min = false;
  const vecchio = P0.pareggio(sal).length; casi++; if (vecchio > pg.length) meglio++; if (vecchio < pg.length) peggio++;
  const misto = sal.slice().sort(() => rnd() - .5); if (!eq(P.pareggio(misto), pg)) stesso = false;
}
t('pareggio: porta tutti a zero', salda); t('pareggio: numero minimo di pagamenti (ricerca completa fino a 10 persone)', min);
t('pareggio: stesso piano con le persone in altro ordine', stesso); t('pareggio: mai più pagamenti della 0.2', peggio === 0);
console.log(`    pareggio: in ${meglio} casi su ${casi} un pagamento in meno rispetto alla 0.2`);
{ // 12 persone: sei coppie nascoste, servono 6 pagamenti; 13: si torna al metodo semplice senza errori
  const v = [100, -100, 250, -250, 37, -37, 999, -999, 5, -5, 420, -420], sal = v.map((x, k) => ({ id: 'z' + String(11 - k).padStart(2, '0'), saldo: x }));
  t('pareggio a 12: sei coppie, sei pagamenti', P.pareggio(sal).length === 6, P.pareggio(sal).length);
  const t0 = Date.now(); for (let i = 0; i < 50; i++) P.pareggio(sal); const ms = (Date.now() - t0) / 50; t('pareggio a 12: veloce', ms < 30, ms + ' ms'); console.log(`    pareggio a 12 persone: ${ms.toFixed(1)} ms`);
  const s13 = [...sal, { id: 'z99', saldo: 70 }, { id: 'z98', saldo: -70 }], p13 = P.pareggio(s13), r = Object.fromEntries(s13.map(s => [s.id, s.saldo]));
  p13.forEach(p => { r[p.da] += p.imp; r[p.a] -= p.imp; }); t('pareggio a 14: torna comunque a zero', !Object.values(r).some(x => x));
  t('arrotondamento: sotto mezzo passo nessun pagamento', P.pareggio([{ id: 'a', saldo: 50 }, { id: 'b', saldo: -50 }], 100).length === 0 && P.pareggio([{ id: 'a', saldo: 51 }, { id: 'b', saldo: -51 }], 100)[0].imp === 100);
}
{ // piano fermo a conto chiuso (decisione 23)
  const c = contoCasuale(5, 14); c.arr = 100; c.stato = 'chiuso'; c.uf.stato = 1000;
  const piano = P.pagamenti(c); let fermo = true, resto = piano.slice();
  for (let i = 0; resto.length; i++) { const p = resto[0]; P.spunta(c, p, 2000 + i, '2026-12-22'); const dopo = P.pagamenti(c); if (!eq(dopo, resto.slice(1))) fermo = false; resto = dopo; }
  t('conto chiuso: il piano non cambia mentre si spunta', fermo && piano.length > 0);
}

// ---- 48: due telefoni aggiungono la stessa persona
function dueTelefoni() {
  const base = P.nuovoConto('Gita', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }]); base.creato = 1; base.persone.forEach(p => p.u = 1);
  base.mov.push({ id: 'm1', c: 2, u: 2, tipo: 'spesa', imp: 3000, da: 'a1', per: ['a1', 'b1'], div: 'uguale', quote: null, desc: 'Benzina', data: '2026-12-20' });
  const A = clona(base), B = clona(base);
  A.persone.push({ id: 'x2', nome: 'Marta', u: 10 }); A.mov.push({ id: 'm2', c: 11, u: 11, tipo: 'spesa', imp: 9000, da: 'x2', per: ['a1', 'b1', 'x2'], div: 'uguale', quote: null, desc: 'Cena', data: '2026-12-21' });
  B.persone.push({ id: 'x1', nome: 'marta ', u: 12 }); B.mov.push({ id: 'm3', c: 13, u: 13, tipo: 'spesa', imp: 6000, da: 'b1', per: ['a1', 'b1', 'x1'], div: 'quote', pesi: { a1: 1, b1: 1, x1: 2 }, quote: null, desc: 'Museo', data: '2026-12-21' });
  B.mov.push({ id: 'm4', c: 14, u: 14, tipo: 'versa', imp: 1000, da: 'x1', per: ['a1'], div: 'uguale', quote: null, desc: '', data: '2026-12-21' });
  return { A, B };
}
{
  const { A, B } = dueTelefoni(), ab = P.unisci(A, B), ba = P.unisci(B, A);
  const vive = P.persone(ab.c);
  t('48: una sola Marta', vive.filter(p => P.chiaveNome(p.nome) === 'marta').length === 1 && vive.length === 3, vive.map(p => p.nome));
  t('48: resta la persona con l\'id minore', vive.some(p => p.id === 'x1') && ab.c.persone.find(p => p.id === 'x2').in === 'x1');
  t('48: i movimenti passano alla persona rimasta', ab.c.mov.every(m => m.da !== 'x2' && !(m.per || []).includes('x2')) && ab.c.mov.find(m => m.id === 'm2').da === 'x1');
  const s = saldoNomi(ab.c); // Marta: pagato 9000 + versato 1000 - 3000 (cena) - 3000 (museo, 2 quote su 4)
  t('48: il saldo è la somma dei due', s['marta '] === 9000 + 1000 - 3000 - 3000, JSON.stringify(s));
  t('48: stesso risultato nei due versi', eq(norma(ab.c), norma(ba.c)));
  t('48: voce nel registro, una sola', ab.c.log.filter(l => l.x.startsWith('ha unito')).length === 1 && P.tipoVoce(ab.c.log.find(l => l.x.startsWith('ha unito')).x) === 'persone');
  t('48: l\'esito dice chi è stato unito', eq(ab.uniti, ['marta ']) || eq(ab.uniti, ['Marta']), ab.uniti);
  const due = P.unisci(ab.c, ba.c), tre = P.unisci(ab.c, B);
  t('48: riunire non cambia più nulla', eq(norma(due.c), norma(ab.c)) && eq(norma(tre.c), norma(ab.c)) && !due.uniti.length);
  t('48: canonica', P.canonica(ab.c, 'x2') === 'x1' && P.canonica(ab.c, 'a1') === 'a1');
  // il telefono A non ha ancora unito e segna un'altra spesa alla sua Marta
  const A2 = clona(A); A2.mov.push({ id: 'm5', c: 50, u: 50, tipo: 'spesa', imp: 1200, da: 'x2', per: ['x2', 'a1'], div: 'uguale', quote: null, desc: 'Bar', data: '2026-12-22' });
  const poi = P.unisci(ab.c, A2), poi2 = P.unisci(A2, ab.c);
  t('48: una spesa segnata dopo alla persona unita la segue', poi.c.mov.find(m => m.id === 'm5').da === 'x1' && eq(norma(poi.c), norma(poi2.c)) && P.persone(poi.c).length === 3);
  t('48: somma zero dopo l\'unione', P.saldi(poi.c).reduce((a, x) => a + x.saldo, 0) === 0);
  // tre telefoni, tre Marte
  const C3 = clona(A); C3.persone = C3.persone.filter(p => p.id !== 'x2'); C3.mov = C3.mov.filter(m => m.id !== 'm2'); C3.persone.push({ id: 'x0', nome: 'MARTA', u: 20 });
  const tre3 = P.unisci(ab.c, C3), tre4 = P.unisci(C3, ab.c);
  t('48: tre omonime diventano una, in ogni ordine', P.persone(tre3.c).length === 3 && P.canonica(tre3.c, 'x2') === 'x0' && eq(norma(tre3.c), norma(tre4.c)));
  // conto ricevuto per la prima volta con i doppioni dentro (dati della 0.2)
  const sporco = P.unisci(null, P0.unisci(A, B).c); t('48: un conto con doppioni viene sistemato all\'arrivo', P.persone(sporco.c).length === 3 && sporco.uniti.length === 1);
  t('0.2: lasciava due Marte', P0.persone(P0.unisci(A, B).c).length === 4);
}
{ // importi: le parti delle due omonime si sommano
  const { A, B } = dueTelefoni();
  A.mov.push({ id: 'm8', c: 30, u: 30, tipo: 'spesa', imp: 1000, da: 'a1', per: ['a1', 'x2'], div: 'importi', quote: { a1: 400, x2: 600 }, desc: 'Taxi', data: '2026-12-22' });
  const r = P.unisci(A, B).c, m = r.mov.find(x => x.id === 'm8');
  t('48: a importi la parte passa intera', m.quote.x1 === 600 && !m.quote.x2 && m.quote.a1 === 400 && P.saldi(r).reduce((a, x) => a + x.saldo, 0) === 0);
}
// ---- 49: persona tolta su un telefono, usata sull'altro
{
  const base = P.nuovoConto('Casa', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }, { id: 'c1', nome: 'Sara' }]); base.persone.forEach(p => p.u = 1);
  const A = clona(base), B = clona(base);
  A.persone.find(p => p.id === 'c1').del = true; A.persone.find(p => p.id === 'c1').u = 30;
  B.mov.push({ id: 'm1', c: 20, u: 20, tipo: 'spesa', imp: 3000, da: 'c1', per: ['a1', 'b1', 'c1'], div: 'uguale', quote: null, desc: 'Luce', data: '2026-12-21' });
  const ab = P.unisci(A, B), ba = P.unisci(B, A);
  t('49: torna attiva da sola', P.persone(ab.c).some(p => p.id === 'c1') && P.persone(ab.c).length === 3);
  t('49: stesso risultato nei due versi', eq(norma(ab.c), norma(ba.c)));
  t('49: voce nel registro', ab.c.log.filter(l => l.x.startsWith('ha rimesso Sara')).length === 1);
  t('0.2: restava tolta', !P0.persone(P0.unisci(A, B).c).some(p => p.id === 'c1'));
  // tolta e riaggiunta con un altro id, mentre l'altro telefono usa la vecchia
  A.persone.push({ id: 'c0', nome: 'Sara', u: 40 });
  const x = P.unisci(A, B), y = P.unisci(B, A);
  t('49 + 48: tolta, riaggiunta e usata: resta una Sara', P.persone(x.c).filter(p => p.nome === 'Sara').length === 1 && eq(norma(x.c), norma(y.c)) && P.saldi(x.c).length === 3);
}
// ---- 50: ingresso nelle spese già segnate
{
  const c = contoCasuale(4, 20); c.mov.push({ id: 'mi', c: 99, u: 99, tipo: 'spesa', imp: 1000, da: 'p00', per: ['p00', 'p01'], div: 'importi', quote: { p00: 300, p01: 700 }, desc: 'Taxi', data: '2026-12-22' });
  c.persone.push({ id: 'p99', nome: 'Marta', u: 500 });
  const prima = clona(c), L = P.entrabili(c, 'p99');
  t('50: le spese a importi e i versamenti non si propongono', L.length > 0 && L.every(m => m.tipo !== 'versa' && m.div !== 'importi'));
  t('50: persona nuova a zero', P.saldi(c).find(s => s.id === 'p99').saldo === 0);
  const scelte = L.filter((_, i) => i % 2 === 0).map(m => m.id), ind = P.entra(c, 'p99', scelte, 900);
  const attesa = -c.mov.filter(m => scelte.includes(m.id)).reduce((a, m) => a + P.quoteDi(m).p99, 0);
  t('50: entra solo in quelle scelte', c.mov.every(m => (m.per || []).includes('p99') === scelte.includes(m.id)) && ind.length === scelte.length);
  t('50: il saldo scende della sua parte', P.saldi(c).find(s => s.id === 'p99').saldo === attesa && attesa < 0);
  t('50: la somma torna al centesimo', c.mov.every(m => Object.values(P.quoteDi(m)).reduce((a, b) => a + b, 0) === m.imp) && P.saldi(c).reduce((a, x) => a + x.saldo, 0) === 0);
  t('50: a quote entra con 1 quota', c.mov.filter(m => scelte.includes(m.id) && m.div === 'quote').every(m => m.pesi.p99 === 1));
  t('50: le spese toccate portano l\'ora nuova', c.mov.filter(m => scelte.includes(m.id)).every(m => m.u === 900));
  P.esci(c, ind, 950); t('50: Annulla riporta le spese com\'erano', c.mov.every(m => eq({ ...m, u: 0 }, { ...prima.mov.find(x => x.id === m.id), u: 0 })));
  t('50: entrare due volte non raddoppia', (P.entra(c, 'p99', scelte, 1), P.entra(c, 'p99', scelte, 2)).length === 0);
}
const perCat = (c) => P.analisi(c, { per: 'tutto' }, '2026-12-24').cat;
// ---- 53: categorie
{
  let va = true;
  for (let i = 0; i < 100; i++) { const c = contoCasuale(4, 15), k = perCat(c); if (k.reduce((a, x) => a + x.tot, 0) !== P.totaleSpese(c)) va = false; if (k.some((x, j) => j && x.tot > k[j - 1].tot)) va = false; if (k.reduce((a, x) => a + x.n, 0) !== P.movimenti(c).filter(m => m.tipo !== 'versa').length) va = false; }
  t('53: le categorie sommano al totale spese, in ordine', va);
  const e = P.esempio('2026-12-22', '2026-12-21'), k = perCat(e);
  t('53: esempio', k[0].k === 'ristorante' && k[0].tot === 9600 && k.find(x => x.k === 'bar').tot === 2700 && !k.some(x => x.tot === 2000), JSON.stringify(k));
  const c = P.nuovoConto('Vuoto', '€', ['A', 'B']); t('53: nessuna spesa, nessuna categoria', perCat(c).length === 0);
}
// ---- dati ricevuti
{
  const e = P.esempio('2026-12-22', '2026-12-21'); e.persone[1].in = '<script>'; e.persone[2].in = e.persone[0].id;
  const k = P.controlla(clona(e)); t('controllo: un rimando non valido viene tolto', !('in' in k.persone[1]) && k.persone[2].in === e.persone[0].id);
  t('controllo: conto della 0.2 accettato', !!P.controlla(clona(P0.esempio('2026-12-22', '2026-12-21'))));
  t('testo: nome nuovo', P.testo(e).startsWith('romana - ') && P.prompt(e, '').includes("l'app romana"));
  t('csv: intestazione e BOM', P.csv(e).startsWith('\ufeffMovimenti'));
  const v = P.testoVeloce('Anna 30 benzina, Luca 16 casello', P.persone(e)); t('testo veloce invariato', eq(v, P0.testoVeloce('Anna 30 benzina, Luca 16 casello', P0.persone(e))) && v.length === 2 && !v[0].err);
}
// ================= 0.4.0 =================
const mv = (id, t, tipo, da, imp, per, altro = {}) => ({ id, c: t, u: t, tipo, imp, da, per, div: 'uguale', quote: null, desc: '', data: '2026-12-22', ...altro });
function contoCassa() { // storia d'uso: quattro amici mettono 50,00 a testa; la Cassa paga 120,00 di spesa e 40,00 di benzina
  const c = P.nuovoConto('Montagna', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }, { id: 'c1', nome: 'Sara' }, { id: 'd1', nome: 'Paolo' }], true);
  const tutti = ['a1', 'b1', 'c1', 'd1'];
  tutti.forEach((id, i) => c.mov.push(mv('v' + i, 10 + i, 'versa', id, 5000, [P.CASSA])));
  c.mov.push(mv('s1', 20, 'spesa', P.CASSA, 12000, tutti, { desc: 'Spesa' }), mv('s2', 21, 'spesa', P.CASSA, 4000, tutti, { desc: 'Benzina' }));
  return c;
}
{ // ---- Cassa
  const c = contoCassa(), k = P.cassa(c), sal = P.saldi(c);
  t('cassa: conto nuovo con la Cassa, versione 2', P.haCassa(c) && c.v === 2 && P.versione(c) === 2);
  t('cassa: non è fra le persone', P.persone(c).length === 4 && !P.persone(c).some(p => p.id === P.CASSA));
  t('cassa: in cassa restano 40,00', k.dentro === 4000 && k.versato === 20000 && k.speso === 16000 && k.reso === 0 && !k.rosso && k.ricarica === 0, JSON.stringify(k));
  t('cassa: per ognuno versato 50,00, parte 40,00, resto 10,00', k.righe.length === 4 && k.righe.every(r => r.versato === 5000 && r.parte === 4000 && r.resto === 1000));
  t('cassa: i saldi vanno a zero contando la Cassa', sal.reduce((a, x) => a + x.saldo, 0) === 0 && sal.find(s => s.id === P.CASSA).saldo === -4000 && sal.length === 5);
  const pg = P.pagamenti(c);
  t('cassa: il pareggio dice "Cassa a ognuno 10,00"', pg.length === 4 && pg.every(x => x.da === P.CASSA && x.imp === 1000), JSON.stringify(pg));
  t('cassa: nessuna parte per la Cassa nelle spese', c.mov.filter(m => m.tipo === 'spesa').every(m => !(P.CASSA in P.quoteDi(m))));
  t('cassa: il totale spese conta quelle pagate dalla Cassa', P.totaleSpese(c) === 16000);
  // chiusura: ogni spunta diventa un versamento dalla Cassa
  c.stato = 'chiuso'; c.uf.stato = 1000;
  P.pagamenti(c).slice().forEach((x, i) => P.spunta(c, x, 2000 + i, '2026-12-22'));
  const dopo = P.cassa(c);
  t('cassa: a chiusura spuntata la cassa è vuota e siete pari', dopo.dentro === 0 && dopo.reso === 4000 && P.pagamenti(c).length === 0 && P.saldi(c).every(s => s.saldo === 0));
  t('cassa: quanto reso scende dal versato di ognuno', dopo.righe.every(r => r.versato === 4000 && r.resto === 0));
}
{ // casi misti: una spesa di tasca propria dentro un conto con Cassa
  const c = contoCassa(); c.mov.push(mv('s3', 30, 'spesa', 'a1', 2000, ['a1', 'b1', 'c1', 'd1'], { desc: 'Pane' }));
  const k = P.cassa(c), r = Object.fromEntries(k.righe.map(x => [x.nome, x.resto]));
  t('cassa mista: la spesa di tasca non tocca la cassa', k.dentro === 4000);
  t('cassa mista: il resto finale ne tiene conto', r.Anna === 2500 && r.Luca === 500 && r.Sara === 500 && r.Paolo === 500, JSON.stringify(r));
  const pg = P.pagamenti(c), z = Object.fromEntries(P.saldi(c).map(s => [s.id, s.saldo])); pg.forEach(x => { z[x.da] += x.imp; z[x.a] -= x.imp; });
  t('cassa mista: il pareggio porta tutti a zero', !Object.values(z).some(x => x) && pg.filter(x => x.da === P.CASSA).reduce((a, x) => a + x.imp, 0) === 4000);
}
{ // cassa in rosso: solo avviso, con la quota per ricaricare
  const c = contoCassa(); c.mov.push(mv('s4', 40, 'spesa', P.CASSA, 5010, ['a1', 'b1', 'c1', 'd1'], { desc: 'Cena' }));
  let k = P.cassa(c);
  t('cassa in rosso: avviso e quota a testa', k.rosso && k.dentro === -1010 && k.ricarica === 253, JSON.stringify([k.dentro, k.ricarica]));
  c.arr = 100; k = P.cassa(c); t('cassa in rosso: la quota segue l\'arrotondamento del conto', k.ricarica === 300);
  c.arr = 1; const pg = P.pagamenti(c);
  t('cassa in rosso: a chiusura si versa ancora alla Cassa', pg.length > 0 && pg.every(x => x.a === P.CASSA) && pg.reduce((a, x) => a + x.imp, 0) === 1010, JSON.stringify(pg));
  // rendere soldi: versamento da Cassa a persona
  const d = contoCassa(); d.mov.push(mv('r1', 50, 'versa', P.CASSA, 1500, ['a1']));
  const kd = P.cassa(d); t('cassa: rendere soldi è un versamento da Cassa a persona', kd.dentro === 2500 && kd.reso === 1500 && kd.righe.find(r => r.id === 'a1').versato === 3500 && kd.righe.find(r => r.id === 'a1').resto === -500);
  d.tiene = 'b1'; t('cassa: chi la tiene è solo un\'informazione', P.cassa(d).tiene === 'b1' && P.cassa(d).dentro === 2500);
  d.tiene = 'zz'; t('cassa: chi la tiene deve essere una persona del conto', P.cassa(d).tiene === null);
}
{ // due telefoni accendono la Cassa insieme: una sola
  const base = P.nuovoConto('Casa', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }]); base.creato = 1; base.persone.forEach(p => p.u = 1);
  const A = clona(base), B = clona(base);
  A.persone.push({ id: P.CASSA, nome: 'Cassa', u: 10 }); A.mov.push(mv('m1', 11, 'versa', 'a1', 3000, [P.CASSA]));
  B.persone.push({ id: P.CASSA, nome: 'Cassa', u: 12 }); B.mov.push(mv('m2', 13, 'versa', 'b1', 2000, [P.CASSA]));
  const ab = P.unisci(A, B), ba = P.unisci(B, A);
  t('cassa: accesa su due telefoni, resta una sola', ab.c.persone.filter(p => p.id === P.CASSA).length === 1 && P.cassa(ab.c).dentro === 5000 && eq(norma(ab.c), norma(ba.c)));
  t('cassa: nessuna unione di omonimi con la Cassa', ab.uniti.length === 0);
  // una persona che si chiama Cassa non viene fusa con la Cassa
  const X = clona(A); X.persone.push({ id: 'aaa', nome: 'cassa', u: 20 });
  const x = P.unisci(X, B); t('cassa: una persona di nome "cassa" resta una persona', P.persone(x.c).some(p => p.id === 'aaa') && P.haCassa(x.c) && !x.uniti.length);
  // spenta su un telefono mentre l'altro versa: torna accesa
  const S1 = clona(base), S2 = clona(base); S1.persone.push({ id: P.CASSA, nome: 'Cassa', u: 10, del: true }); S1.persone[2].u = 30;
  S2.persone.push({ id: P.CASSA, nome: 'Cassa', u: 10 }); S2.mov.push(mv('m9', 20, 'versa', 'a1', 1000, [P.CASSA]));
  const s12 = P.unisci(S1, S2), s21 = P.unisci(S2, S1);
  t('cassa: spenta su un telefono ma usata sull\'altro, torna accesa', P.haCassa(s12.c) && eq(norma(s12.c), norma(s21.c)) && s12.c.log.some(l => l.x === 'ha riacceso la Cassa: ha dei movimenti'));
  t('cassa: senza Cassa non cambia nulla', P.cassa(base) === null && P.versione(base) === 1 && P.saldi(base).length === 2);
}
{ // testo veloce con la Cassa
  const c = contoCassa(), pers = P.persone(c), v = (s, k = true) => P.testoVeloce(s, pers, k);
  const a = v('Anna 50 in cassa')[0]; t('veloce: "Anna 50 in cassa" è un versamento alla Cassa', a.tipo === 'versa' && a.da === 'a1' && a.imp === 5000 && eq(a.per, [P.CASSA]) && !a.desc, JSON.stringify(a));
  const b = v('cassa 30 benzina')[0]; t('veloce: "cassa 30 benzina" è una spesa pagata dalla Cassa', b.tipo === 'spesa' && b.da === P.CASSA && b.imp === 3000 && b.per.length === 4 && !b.per.includes(P.CASSA) && b.desc === 'Benzina', JSON.stringify(b));
  const d = v('Cassa a Luca 10')[0]; t('veloce: "Cassa a Luca 10" rende soldi', d.tipo === 'versa' && d.da === P.CASSA && eq(d.per, ['b1']));
  const e = v('Anna versa 20 in cassa, Luca 20 in cassa'); t('veloce: più versamenti in una riga', e.length === 2 && e.every(x => x.tipo === 'versa' && eq(x.per, [P.CASSA]) && !x.desc) && e[1].da === 'b1', JSON.stringify(e));
  t('veloce: la Cassa non ha mai una parte', v('Anna 30 pizza per cassa')[0].err === 'nessuno con cui dividere');
  const f = v('cassa 12 gelati tranne Sara')[0]; t('veloce: spesa di cassa che esclude qualcuno', f.da === P.CASSA && f.per.length === 3 && !f.per.includes('c1'));
  const g = v('Anna 30 cena in centro')[0]; t('veloce: "in" davanti ad altro resta descrizione', g.tipo === 'spesa' && g.da === 'a1' && g.desc === 'Cena in centro', JSON.stringify(g));
  let uguali = true; for (const s of ['Anna 30 benzina, Luca 16 casello', 'Sara 12,50 gelati per Anna e Luca', 'Paolo a Anna 20', 'Anna 30 cena in centro', 'Luca 40 hotel tranne Sara', 'Cena in Trattoria 30'])
    if (!eq(v(s, false), P0.testoVeloce(s, pers))) uguali = false;
  t('veloce: senza Cassa il risultato è quello della 0.2', uguali);
  t('veloce: senza Cassa la parola "cassa" non è un nome', !!v('cassa 30 benzina', false)[0].err);
  t('prompt: regole della Cassa solo se c\'è', P.prompt(c, '').includes('in cassa') && !P.prompt(P.esempio('2026-12-22', '2026-12-21'), '').includes('in cassa'));
}
{ // esportazioni: la Cassa è una riga a parte
  const c = contoCassa(), T = P.testo(c), righe = T.split('\n'), iS = righe.indexOf('Saldi'), iC = righe.findIndex(r => r.startsWith('Cassa: '));
  t('testo: la Cassa non è fra i saldi delle persone', iS > 0 && iC > iS && righe.slice(iS + 1, iS + 5).every(r => !r.startsWith('Cassa')) && righe[iC] === 'Cassa: 40,00 €' && righe[iC + 1] === 'Versati 200,00 €, spesi 160,00 €', T);
  t('testo: il pareggio nomina la Cassa', T.includes('Cassa → Anna: 10,00 €'));
  const V = P.csv(c).split('\r\n');
  t('csv: colonna Cassa nei movimenti', V[1].endsWith(';Paolo;Cassa') && V[2].endsWith(';50,00'), V[1] + ' | ' + V[2]);
  t('csv: blocco Cassa a parte, non fra i saldi', V.includes('Cassa') && V.includes('Versato in cassa;Speso dalla cassa;Reso;In cassa') && V.includes('200,00;160,00;-;40,00') && !V.slice(V.indexOf('Saldi'), V.indexOf('Cassa')).some(r => r.startsWith('Cassa;')), V.join('|'));
  const e = P.esempio('2026-12-22', '2026-12-21'); t('csv e testo: senza Cassa come prima', !P.csv(e).includes('Cassa') && !P.testo(e).includes('Cassa'));
  const k = clona(c); k.mov[4].per.push(P.CASSA); k.persone.find(p => p.id === P.CASSA).nome = 'Fondo'; k.persone[0].ap = true; k.mov[0].ok = 'a1'; k.tiene = '<x>';
  const pul = P.controlla(k); t('controllo: la Cassa esce dalle divisioni e tiene il suo nome; segni e spunte della 0.4.0 si ignorano', !pul.mov[4].per.includes(P.CASSA) && pul.persone.find(p => p.id === P.CASSA).nome === 'Cassa' && !pul.persone.some(p => 'ap' in p) && !pul.mov.some(m => 'ok' in m) && !('tiene' in pul));
}
// ---- proposte con approvazione
function contoRuoli() {
  const c = P.nuovoConto('Mare', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }, { id: 'm1', nome: 'Marta' }]); c.creato = 1; c.persone.forEach(p => p.u = 1);
  c.mov.push(mv('s1', 5, 'spesa', 'a1', 9000, ['a1', 'b1', 'm1'], { desc: 'Cena' }), mv('s2', 6, 'spesa', 'b1', 3000, ['a1', 'b1', 'm1'], { desc: 'Benzina' }));
  return c;
}
const gelati = () => ({ tipo: 'nuova', mov: mv('g1', 0, 'spesa', 'm1', 1200, ['a1', 'b1', 'm1'], { desc: 'Gelati' }) });
{
  const c = contoRuoli(), prima = clona(P.saldi(c));
  t('ruoli: nessun segno sulle persone, versione 1 finché non ci sono proposte', !P.approvatori && P.versione(c) === 1);
  const p = P.proponi(c, gelati(), 'm1', 100);
  t('proposta: resta in attesa e non entra nei saldi', P.inAttesa(c).length === 1 && p.stato === 'attesa' && p.da === 'm1' && eq(P.saldi(c), prima) && P.totaleSpese(c) === 12000 && P.movimenti(c).length === 2);
  t('proposta: mostra il movimento proposto', P.movProposto(c, p).desc === 'Gelati');
  t('proposta: approvata diventa un movimento che ricorda chi l\'ha proposta, chi l\'ha approvata e quando', P.decidi(c, p.id, true, 'a1', '', 200) && P.movimenti(c).length === 3 && eq(c.mov.find(m => m.id === 'g1').pr, { c: 100, u: 200, da: 'm1', chi: 'a1' }) && c.mov.find(m => m.id === 'g1').aut === 'm1' && c.mov.find(m => m.id === 'g1').c === 100 && c.mov.find(m => m.id === 'g1').u === 200 && p.stato === 'ok' && p.chi === 'a1' && P.inAttesa(c).length === 0);
  t('proposta: i saldi cambiano solo dopo l\'approvazione', P.totaleSpese(c) === 13200 && P.saldi(c).reduce((a, x) => a + x.saldo, 0) === 0 && P.saldi(c).find(s => s.id === 'm1').saldo === prima.find(s => s.id === 'm1').saldo + 800);
  t('proposta: decisa una volta sola', !P.decidi(c, p.id, false, 'a1', 'no', 300) && p.stato === 'ok');
  // modifica
  const pm = P.proponi(c, { tipo: 'modifica', rif: 's2', mov: { tipo: 'spesa', imp: 3600, da: 'b1', desc: 'Benzina', data: '2026-12-22', div: 'uguale', per: ['a1', 'b1'], quote: null, pesi: null, cat: null } }, 'm1', 400);
  const come = P.movProposto(c, pm), dif = P.differenze(c, c.mov.find(m => m.id === 's2'), come);
  t('proposta di modifica: le differenze sono quelle del Registro', dif.includes('importo 30,00 → 36,00 €') && dif.includes('tranne Marta'), dif);
  t('proposta di modifica: finché è in attesa il movimento è com\'era', c.mov.find(m => m.id === 's2').imp === 3000);
  P.decidi(c, pm.id, true, 'a1', '', 500); const s2 = c.mov.find(m => m.id === 's2');
  t('proposta di modifica: approvata cambia il movimento, non la sua nascita', s2.imp === 3600 && eq(s2.per, ['a1', 'b1']) && s2.c === 6 && s2.u === 500 && s2.id === 's2' && eq(s2.pr, { c: 400, u: 500, da: 'm1', chi: 'a1' }) && !s2.aut);
  // eliminazione e rifiuto
  const pe = P.proponi(c, { tipo: 'elimina', rif: 's1' }, 'm1', 600), pr = P.proponi(c, { tipo: 'elimina', rif: 's2' }, 'b1', 601);
  P.decidi(c, pr.id, false, 'a1', '  Resta così  ', 700);
  t('proposta rifiutata: il movimento resta, con chi ha deciso e la nota', !c.mov.find(m => m.id === 's2').del && pr.stato === 'no' && pr.chi === 'a1' && pr.nota === 'Resta così');
  P.decidi(c, pe.id, true, 'a1', '', 701);
  t('proposta di eliminazione: approvata toglie il movimento', c.mov.find(m => m.id === 's1').del === true && P.movimenti(c).length === 2);
  // il movimento non c'è più: si può solo rifiutare
  const px = P.proponi(c, { tipo: 'modifica', rif: 's1', mov: { tipo: 'spesa', imp: 100, da: 'a1', per: ['a1'] } }, 'm1', 800);
  t('proposta su un movimento che non c\'è più: non si approva', P.movProposto(c, px) === null && !P.decidi(c, px.id, true, 'a1', '', 900) && px.stato === 'attesa' && P.decidi(c, px.id, false, 'a1', '', 901));
  t('proposte: le voci del Registro hanno il loro tipo', P.tipoVoce('ha approvato la proposta di Marta: aggiunto Gelati') === 'approvazione' && P.tipoVoce('ha rifiutato la proposta di Marta') === 'rifiuto' && P.tipoVoce('ha tolto Luca') === 'persone' && P.tipoVoce('ha acceso la Cassa: 150,00 € versati') === 'cassa' && P.tipoVoce('ha rinnovato i link') === 'link');
}
{ // viaggio: Marta propone, manda il link breve, Anna approva e rimanda il conto
  const anna = contoRuoli(), marta = clona(anna);
  const p = P.proponi(marta, gelati(), 'm1', 100);
  const link = cass(P.inAttesa(marta));
  const arr = arriva(anna, link);
  t('cassetta: la proposta arriva a chi approva, il resto non cambia', arr.pr.nuove === 1 && P.inAttesa(arr.c).length === 1 && eq(arr.c.mov, anna.mov) && eq(arr.c.persone, anna.persone) && P.versione(arr.c) === 3);
  t('cassetta: aprirlo due volte non raddoppia', arriva(arr.c, link).pr.nuove === 0 && P.inAttesa(arriva(arr.c, link).c).length === 1);
  const A = arr.c; P.decidi(A, p.id, true, 'a1', '', 200); A.log.push({ id: 'l9', t: 200, a: 'Anna', x: 'ha approvato la proposta di Marta: aggiunto Gelati 12,00 € (Marta)' });
  const torna = P.unisci(marta, A), verso2 = P.unisci(A, marta);
  t('ritorno: la proposta di Marta risulta approvata ed è un movimento', torna.pr.ok === 1 && torna.pr.no === 0 && torna.nuovi === 1 && P.inAttesa(torna.c).length === 0 && P.movimenti(torna.c).some(m => m.id === 'g1' && m.pr.chi === 'a1'));
  t('ritorno: stesso risultato nei due versi', eq(norma(torna.c), norma(verso2.c)) && eq(torna.c.prop, verso2.c.prop));
  // rifiuto che torna
  const anna2 = arriva(contoRuoli(), link).c; P.decidi(anna2, p.id, false, 'a1', 'Già segnati', 300);
  const no = P.unisci(marta, anna2);
  t('ritorno: la proposta rifiutata torna con la nota', no.pr.no === 1 && no.c.prop[0].stato === 'no' && no.c.prop[0].nota === 'Già segnati' && P.movimenti(no.c).length === 2);
  // due approvatori approvano la stessa proposta su due telefoni
  const A1 = arriva(contoRuoli(), link).c, A2 = clona(A1); P.decidi(A1, p.id, true, 'a1', '', 400); P.decidi(A2, p.id, true, 'b1', '', 410);
  const due = P.unisci(A1, A2), eud = P.unisci(A2, A1);
  t('due approvazioni della stessa proposta: un solo movimento', P.movimenti(due.c).filter(m => m.id === 'g1').length === 1 && P.movimenti(due.c).length === 3 && eq(norma(due.c), norma(eud.c)) && due.c.mov.find(m => m.id === 'g1').pr.chi === 'b1');
  // dati sporchi
  t('cassetta: quello che non è una proposta viene scartato', cass([{ id: 'p1', tipo: 'nuova', mov: { id: 'm', da: 'a', imp: -5 } }, { id: 'p2', tipo: 'boh', rif: 's1' }, { id: 'p3', tipo: 'elimina', rif: '<s>' }, { id: 'p4', tipo: 'elimina', rif: 's1', stato: 'ok' }, { id: 'p5', tipo: 'elimina', rif: 's1', da: 'm1', nota: 'x'.repeat(500) }]).prop.map(x => x.id).join() === 'p5');
  t('cassetta: non è una proposta', [null, 5, {}, [], { id: '<x>', tipo: 'elimina', rif: 's1' }].every(x => P.controllaProposta(x) === null));
  t('controllo: le proposte passano pulite', (() => { const k = P.controlla(clona(marta)); return k.prop.length === 1 && k.prop[0].mov.desc === 'Gelati' && k.prop[0].stato === 'attesa' && P.versione(k) === 3; })());
  t('controllo: un conto senza proposte non ne acquista', !('prop' in P.controlla(clona(contoRuoli()))) && !('prop' in P.unisci(contoRuoli(), contoRuoli()).c));
}
{ // versioni e casi di bordo
  const c = contoRuoli(); c.v = P.VD + 1;
  t('versione: un conto più nuovo viene rifiutato', P.troppoNuovo(c) && P.controlla(clona(c)) === null);
  t('versione: 1 senza funzioni nuove, 2 con la Cassa, 3 con proposte', P.versione(P.esempio('2026-12-22', '2026-12-21')) === 1 && (() => { const x = P.esempio('2026-12-22', '2026-12-21'); P.proponi(x, gelati(), x.persone[0].id, 5); return P.versione(x) === 3; })() && P.versione(contoCassa()) === 2);
  t('versione: la 0.3.2 e la 0.2 si aprono senza perdere nulla', (() => { const v0 = P0.esempio('2026-12-22', '2026-12-21'), k = P.controlla(clona(v0)); return k && eq(k.mov.map(m => m.imp), v0.mov.map(m => m.imp)) && eq(P.saldi(k), P0.saldi(v0)) && k.v === 1 && !P.haCassa(k); })());
  // la proposta usa la Cassa, che intanto è stata spenta: approvandola torna accesa
  const k = contoRuoli(); k.persone.push({ id: P.CASSA, nome: 'Cassa', u: 2, del: true });
  const p = P.proponi(k, { tipo: 'nuova', mov: mv('v9', 0, 'versa', 'm1', 2000, [P.CASSA]) }, 'm1', 50);
  P.decidi(k, p.id, true, 'a1', '', 60);
  t('proposta con la Cassa spenta: approvandola la Cassa torna accesa', P.haCassa(k) && P.cassa(k).dentro === 2000 && P.saldi(k).reduce((a, x) => a + x.saldo, 0) === 0);
  // omonimi: la proposta segue la persona rimasta
  const A = contoRuoli(), B = clona(A); A.persone.push({ id: 'x2', nome: 'Gino', u: 10 }); B.persone.push({ id: 'x1', nome: 'gino', u: 12 });
  P.proponi(A, { tipo: 'nuova', mov: mv('g7', 0, 'spesa', 'x2', 500, ['x2', 'a1'], { desc: 'Caffè' }) }, 'x2', 20);
  const u = P.unisci(A, B), w = P.unisci(B, A), pp = u.c.prop[0];
  t('proposte e omonimi: la proposta segue la persona rimasta', pp.da === 'x1' && pp.mov.da === 'x1' && eq(pp.mov.per, ['x1', 'a1']) && eq(norma(u.c), norma(w.c)) && eq(u.c.prop, w.c.prop));
}
// ================= 0.5.0 =================
const nuovaSpesa = (id, t, da, imp, per, altro) => ({ tipo: 'nuova', mov: mv(id, 0, 'spesa', da, imp, per, altro) });
{ // ---- impatto di una proposta
  const c = contoRuoli(), pre = clona(c), p = P.proponi(c, gelati(), 'm1', 100), i = P.impatto(c, p);
  t('impatto: totale prima e dopo', eq(i.tot, [12000, 13200]) && i.cassa === null);
  t('impatto: saldi delle persone toccate', eq(i.saldi.map(x => [x.id, x.da, x.a]), [['a1', 5000, 4600], ['b1', -1000, -1400], ['m1', -4000, -3200]]), JSON.stringify(i.saldi));
  t('impatto: guardarlo non cambia nulla', eq(c.mov, pre.mov) && eq(c.persone, pre.persone) && p.stato === 'attesa' && !!p.mov);
  const solo = P.proponi(c, nuovaSpesa('k1', 0, 'a1', 1000, ['a1', 'b1'], { desc: 'Taxi' }), 'm1', 110);
  t('impatto: chi non è toccato non compare', eq(P.impatto(c, solo).saldi.map(x => x.id), ['a1', 'b1']));
  const mod = P.proponi(c, { tipo: 'modifica', rif: 's2', mov: { tipo: 'spesa', imp: 3600, da: 'b1', desc: 'Benzina', data: '2026-12-22', div: 'uguale', per: ['a1', 'b1', 'm1'], quote: null, pesi: null, cat: null } }, 'm1', 120);
  t('impatto: della modifica anche le differenze', P.impatto(c, mod).dif === 'importo 30,00 → 36,00 €' && eq(P.impatto(c, mod).tot, [12000, 12600]), P.impatto(c, mod).dif);
  c.mov.find(m => m.id === 's2').imp = 3500; t('impatto: il movimento cambiato nel frattempo si confronta com\'è adesso', P.impatto(c, mod).dif === 'importo 35,00 → 36,00 €' && eq(P.impatto(c, mod).tot, [12500, 12600]));
  const el = P.proponi(c, { tipo: 'elimina', rif: 's1' }, 'm1', 130); t('impatto: eliminazione', eq(P.impatto(c, el).tot, [12500, 3500]));
  c.mov.find(m => m.id === 's1').del = true; t('impatto: movimento che non c\'è più: nessun impatto, si può solo rifiutare', P.impatto(c, el) === null && !P.decidi(c, el.id, true, 'a1', '', 200) && P.decidi(c, el.id, false, 'a1', '', 201));
  const k = contoCassa(), q = P.proponi(k, { tipo: 'nuova', mov: mv('z1', 0, 'versa', 'a1', 1000, [P.CASSA]) }, 'a1', 50), ik = P.impatto(k, q);
  t('impatto: con la Cassa, quanto c\'è dentro prima e dopo', eq(ik.cassa, [4000, 5000]) && eq(ik.tot, [16000, 16000]) && ik.saldi.length === 1);
}
{ // l'impatto dice il vero: su conti casuali coincide con quello che succede approvando
  let vero = true;
  for (let i = 0; i < 400; i++) {
    const c = contoCassa(); for (let j = 0; j < 5; j++) c.mov.push(mv('r' + j, 60 + j, 'spesa', ['a1', 'b1', 'c1', 'd1', P.CASSA][ri(0, 4)], ri(1, 9000), ['a1', 'b1', 'c1', 'd1'].slice(0, ri(1, 4))));
    const k = ri(0, 2), p = P.proponi(c, k === 0 ? nuovaSpesa('n1', 0, 'a1', ri(1, 5000), ['b1', 'nn'], {}) : k === 1 ? { tipo: 'elimina', rif: 'r' + ri(0, 4) } : { tipo: 'modifica', rif: 'r1', mov: { tipo: 'spesa', imp: ri(1, 9000), da: 'c1', per: ['a1', 'nn'], div: 'uguale', quote: null } }, 'a1', 100);
    if (k !== 1) p.pers = [{ id: 'nn', nome: 'Nina' }];
    const im = P.impatto(c, p), prima = clona(c); P.decidi(c, p.id, true, 'b1', '', 200);
    const vv = P.confronto(prima, c); if (!eq(vv.tot, im.tot) || !eq(vv.saldi, im.saldi) || !eq(vv.cassa, im.cassa) || P.saldi(c).reduce((a, x) => a + x.saldo, 0) !== 0) vero = false;
  }
  t('impatto: su 400 proposte casuali è quello che succede approvando', vero);
}
{ // ---- persone proposte
  const c = contoRuoli(), g = { id: 'gg', nome: 'Gino' };
  const p1 = P.proponi(c, { tipo: 'persona', per: g }, 'm1', 100), i = P.impatto(c, p1);
  t('persona proposta: in attesa non è nel conto', P.persone(c).length === 3 && eq(i.entra, ['Gino']) && eq(i.tot, [12000, 12000]) && !i.saldi.length);
  const p2 = P.proponi(c, { ...nuovaSpesa('g2', 0, 'gg', 800, ['gg', 'a1'], { desc: 'Pane' }), pers: [g] }, 'm1', 110);
  t('persona dentro la spesa: la proposta conosce il nome', P.nomeDi(P.conPersone(c, p2), 'gg') === 'Gino' && P.nomeDi(contoRuoli(), 'gg') === '?');
  t('persona dentro la spesa: approvando la spesa entra anche la persona', P.decidi(c, p2.id, true, 'a1', '', 200) && P.persone(c).length === 4 && P.nomeDi(c, 'gg') === 'Gino' && P.saldi(c).find(x => x.id === 'gg').saldo === 400);
  t('persona proposta e già entrata con la spesa: approvarla non la raddoppia', P.decidi(c, p1.id, true, 'a1', '', 210) && P.persone(c).filter(x => x.nome === 'Gino').length === 1);
  const d = contoRuoli(); const q = P.proponi(d, { ...nuovaSpesa('g3', 0, 'gg', 800, ['gg', 'a1'], {}), pers: [g] }, 'm1', 100); P.decidi(d, q.id, false, 'a1', '', 200);
  t('persona dentro la spesa: rifiutando non entra nessuno', P.persone(d).length === 3 && d.persone.length === 3);
  // il nome c'è già: vale la persona del conto, senza doppioni
  const e = contoRuoli(); e.persone.push({ id: 'zz', nome: 'gino', u: 50 }); const r = P.proponi(e, { ...nuovaSpesa('g4', 0, 'gg', 800, ['gg', 'a1'], {}), pers: [g] }, 'm1', 100); P.decidi(e, r.id, true, 'a1', '', 200);
  t('persona proposta con un nome che c\'è già: vale quella del conto', P.persone(e).length === 4 && !e.persone.some(x => x.id === 'gg') && e.mov.find(m => m.id === 'g4').da === 'zz' && eq(e.mov.find(m => m.id === 'g4').per, ['zz', 'a1']) && !e.log.length);
  // una persona tolta nel frattempo torna
  const h = contoRuoli(); h.persone.push({ id: 'gg', nome: 'Gino', u: 5, del: true }); const w = P.proponi(h, { tipo: 'persona', per: g }, 'm1', 100); P.decidi(h, w.id, true, 'a1', '', 200);
  t('persona proposta che era stata tolta: torna attiva', P.persone(h).some(x => x.id === 'gg'));
  const lk = cass([{ id: 'x1', tipo: 'persona', per: g, da: 'm1' }, { id: 'x2', tipo: 'persona', per: { id: 'cc', nome: 'Fondo comune' } }, { id: 'x3', tipo: 'persona', per: { id: P.CASSA, nome: 'Pia' } }, { ...nuovaSpesa('g5', 0, 'gg', 5, ['gg']), id: 'x4', pers: [g, { id: '<b>', nome: 'No' }] }]);
  t('cassetta: le persone viaggiano, i nomi vietati e gli id non validi no', eq(lk.prop.map(x => x.id), ['x1', 'x4']) && eq(lk.prop[1].pers, [g]), JSON.stringify(lk));
}
{ // ---- nomi vietati
  t('nomi vietati', ['Cassa', ' fondo ', 'COMUNE', 'cassa  comune', 'Fondo Comune', 'tutti'].every(P.vietato) && !['Tutta', 'Cassandra', 'Fondoro', 'Anna', ''].some(P.vietato));
}
{ // ---- chiusura e proposte
  const c = contoRuoli(); P.proponi(c, gelati(), 'm1', 100); P.proponi(c, { tipo: 'elimina', rif: 's1' }, 'm1', 101); const base = clona(c);
  t('chiusura: le proposte in sospeso si rifiutano con la nota', P.rifiutaTutte(c, 'a1', 200) === 2 && !P.inAttesa(c).length && c.prop.every(p => p.stato === 'no' && p.nota === 'Conto chiuso' && p.chi === 'a1' && p.u === 200));
  c.stato = 'chiuso'; c.uf.stato = Date.now() + 9; const m = P.unisci(base, c);
  t('chiusura: a chi ha proposto tornano rifiutate', m.pr.no === 2 && !P.inAttesa(m.c).length);
  const tardi = clona(base); const pt = P.proponi(tardi, nuovaSpesa('t1', 0, 'm1', 100, ['a1']), 'm1', 150), u1 = P.unisci(c, { id: c.id, prop: [clona(pt)] }), u2 = P.unisci(tardi, c);
  t('chiusura: una proposta arrivata dopo è già rifiutata, uguale sui due telefoni', u1.pr.no === 1 && u1.pr.nuove === 0 && u1.c.prop.find(p => p.id === pt.id).nota === 'Conto chiuso' && eq(u1.c.prop.find(p => p.id === pt.id), u2.c.prop.find(p => p.id === pt.id)));
}
{ // ---- proposte spente
  const c = contoRuoli(); P.proponi(c, gelati(), 'm1', 90); c.noprop = true; c.uf.noprop = 100;
  const altra = { id: 'pz', c: 120, u: 120, stato: 'attesa', da: 'm1', tipo: 'elimina', rif: 's1' }, link = cass([altra]);
  const u = arriva(c, link);
  t('proposte spente: quelle nuove tornano rifiutate, quella già arrivata resta da decidere', u.pr.no === 1 && u.pr.nuove === 0 && P.inAttesa(u.c).length === 1 && P.inAttesa(u.c)[0].mov.desc === 'Gelati' && u.c.prop.find(p => p.id === 'pz').nota === 'Proposte spente');
  const r = clona(c); delete r.noprop; r.uf.noprop = 200; t('proposte riaccese: vince la scelta più recente', !P.unisci(c, r).c.noprop && P.unisci(r, c).c.uf.noprop === 200 && !P.unisci(r, c).c.noprop && P.versione(c) === 3);
}
{ // ---- confronto e novità all'arrivo
  const a = contoRuoli(), b = clona(a);
  b.mov.push(mv('n1', 50, 'spesa', 'm1', 600, ['a1', 'b1', 'm1'], { desc: 'Acqua' })); b.mov.find(m => m.id === 's1').imp = 9900; b.mov.find(m => m.id === 's2').del = true;
  b.persone.push({ id: 'n9', nome: 'Nina', u: 50 }, { id: P.CASSA, nome: 'Cassa', u: 50 }); b.persone[1].nome = 'Luca B'; b.nome = 'Mare 2'; b.arr = 10; b.noprop = true; b.stato = 'chiuso';
  const n = P.novita(a, b), k = P.confronto(a, b);
  t('novità: nuovi, cambiati con le differenze, tolti', eq(n.nuovi.map(m => m.id), ['n1']) && n.cambiati.length === 1 && n.cambiati[0].dif === 'importo 90,00 → 99,00 €' && eq(n.tolti.map(m => m.id), ['s2']));
  t('novità: persone e conto in parole', eq(n.voci, ['Luca → Luca B', 'Entra Nina', 'Cassa accesa', 'Nome: Mare → Mare 2', 'Arrotondamento: 0,01 → 0,10', 'Conto chiuso', 'Proposte spente']), JSON.stringify(n.voci));
  t('novità: totale e cassa prima e dopo', eq(k.tot, [12000, 10500]) && eq(k.cassa, [0, 0]));
  t('novità: fra due copie uguali non c\'è nulla', (() => { const x = P.novita(a, clona(a)), y = P.confronto(a, clona(a)); return !x.nuovi.length && !x.cambiati.length && !x.tolti.length && !x.voci.length && !y.saldi.length; })());
}
{ // ---- Cassa accesa su un conto con spese
  const c = contoRuoli(), prima = clona(c), a = clona(c), x = P.accendi(a, { a1: 5000, b1: 5000, m1: 0 }, ['s1'], 300, '2026-12-22', 'a1'), k = P.cassa(a);
  t('Cassa accesa dopo: quote iniziali come versamenti, chi non versa non ha il suo', k.versato === 10000 && a.mov.filter(m => m.desc === 'Quota iniziale').length === 2 && a.mov.filter(m => m.desc === 'Quota iniziale').every(m => m.aut === 'a1' && m.per[0] === P.CASSA));
  t('Cassa accesa dopo: la spesa scelta passa alla Cassa e chi l\'aveva pagata perde il credito', a.mov.find(m => m.id === 's1').da === P.CASSA && k.speso === 9000 && k.dentro === 1000 && P.saldi(a).find(s => s.id === 'a1').saldo === 5000 - 9000 + 5000 && P.saldi(a).reduce((q, s) => q + s.saldo, 0) === 0);
  t('Cassa accesa dopo: il totale non cambia', P.totaleSpese(a) === P.totaleSpese(prima) && P.passabili(prima).length === 2 && P.passabili(a).length === 1);
  P.spegni(a, x, 400); t('Cassa accesa dopo: Annulla rimette tutto com\'era', !P.haCassa(a) && eq(P.saldi(a), P.saldi(prima)) && P.totaleSpese(a) === 12000);
  const e = contoCassa(); P.accendi(e, {}, [], 500, '2026-12-22'); t('Cassa già accesa: riaccenderla non la raddoppia', e.persone.filter(p => p.id === P.CASSA).length === 1);
}
{ // ---- esempi
  const a = P.esempio('2026-12-22', '2026-12-21'), b = P.esempio('2026-12-22', '2026-12-21', true), k = P.cassa(b);
  t('esempi: uno alla romana, uno con la Cassa', !P.haCassa(a) && P.haCassa(b) && k.versato === 24000 && k.speso === 18400 && k.dentro === 5600 && !k.rosso && P.saldi(b).reduce((q, s) => q + s.saldo, 0) === 0 && a.nome !== b.nome, JSON.stringify(k));
}
{ // ---- vista dell'elenco
  const c = P.nuovoConto('V', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }]); const D = (d) => ({ data: '2026-12-' + d });
  c.mov.push(mv('1', 1, 'spesa', 'a1', 3000, ['a1', 'b1'], { desc: 'Cena', ...D(20) }), mv('2', 2, 'spesa', 'b1', 500, ['a1'], { desc: 'Caffè', ...D(20) }), mv('3', 3, 'spesa', 'a1', 4000, ['a1', 'b1'], { desc: 'Benzina', ...D(21) }), mv('4', 4, 'versa', 'b1', 2000, ['a1'], D(21)), mv('5', 5, 'versa', 'b1', 700, ['a1'], { pg: true, ...D(22) }));
  const ids = (G) => G.map(g => g.k + ':' + g.mov.map(m => m.id).join('')).join(' ');
  t('vista: di partenza per giorno, dal più recente', ids(P.vedi(c)) === '2026-12-22:5 2026-12-21:43 2026-12-20:21' && eq(P.vedi(c).map(g => g.tot), [0, 4000, 3500]), ids(P.vedi(c)));
  t('vista: cerca senza badare a maiuscole e accenti', ids(P.vedi(c, { cerca: ' CAFFE ' })) === '2026-12-20:2' && ids(P.vedi(c, { cerca: 'pareg' })) === '2026-12-22:5' && P.vedi(c, { cerca: 'zzz' }).length === 0);
  t('vista: per tipo, chi ha pagato, categoria, con i totali', ids(P.vedi(c, { per: 'tipo' })) === 'spesa:321 versa:54' && eq(P.vedi(c, { per: 'tipo' }).map(g => g.tot), [7500, 2700]) && ids(P.vedi(c, { per: 'chi' })) === 'a1:31 b1:542' && eq(P.vedi(c, { per: 'chi' }).map(g => g.tot), [7000, 500]) && ids(P.vedi(c, { per: 'cat' })) === 'carburante:3 ristorante:1 versa:54 bar:2', ids(P.vedi(c, { per: 'cat' })));
  t('vista: ordine per importo e per nome', ids(P.vedi(c, { per: 'niente', ord: 'su' })) === ':25413' && ids(P.vedi(c, { per: 'niente', ord: 'giu' })) === ':31452' && ids(P.vedi(c, { per: 'niente', ord: 'nome' })) === ':32154', ids(P.vedi(c, { per: 'niente', ord: 'nome' })));
  t('vista: filtro per persona', ids(P.vedi(c, { chi: 'b1' })) === '2026-12-22:5 2026-12-21:43 2026-12-20:21' && ids(P.vedi({ ...c, mov: [...c.mov, mv('6', 6, 'spesa', 'a1', 100, ['a1'], D(22))] }, { chi: 'b1' })) === '2026-12-22:5 2026-12-21:43 2026-12-20:21');
}
{ // ---- autore e provenienza nei dati
  const c = contoRuoli(); c.mov[0].aut = 'a1'; c.mov[1].aut = '<x>'; c.mov[1].pr = { da: 'm1', c: 5, chi: '<x>', u: 'boh', z: 1 }; const k = P.controlla(clona(c));
  t('controllo: autore e provenienza puliti', k.mov[0].aut === 'a1' && !('aut' in k.mov[1]) && eq(k.mov[1].pr, { c: 5, u: 0, da: 'm1' }));
  const a = contoRuoli(), p = P.proponi(a, gelati(), 'm1', 10), l0 = JSON.stringify(a).length; P.decidi(a, p.id, true, 'a1', '', 20);
  t('proposta approvata: il contenuto non viaggia due volte, e il controllo la accetta', !p.mov && p.rif === 'g1' && P.controlla(clona(a)).prop.length === 1);
}
// ================= 0.6.0 =================
const somma = (c) => P.saldi(c).reduce((a, s) => a + s.saldo, 0), saldo = (c, id) => P.saldi(c).find(s => s.id === id).saldo;
{ // ---- cambi: scrittura e lettura
  t('cambio: virgola, punto e migliaia', P.parseCambio('1,085') === 1.085 && P.parseCambio('1.08') === 1.08 && P.parseCambio('0.920') === .92 && P.parseCambio('18.600,50') === 18600.5 && P.parseCambio('1.234.567') === 1234567 && P.parseCambio('163') === 163 && P.parseCambio(' 0,00005376 ') === .00005376);
  t('cambio: "1.085" è ambiguo e non si indovina', isNaN(P.parseCambio('1.085')) && isNaN(P.parseCambio('18.600')));
  t('cambio: valori impossibili', ['', '0', '0,000000001', '-1', 'abc', '1,2,3', '9999999999', 'Infinity', '1e3', null].every(x => isNaN(P.parseCambio(x))));
  t('cambio: scritto con almeno due decimali e solo quelli che servono', P.fmtCambio(1.08) === '1,08' && P.fmtCambio(163) === '163,00' && P.fmtCambio(18600.5) === '18.600,50' && P.fmtCambio(.00005376) === '0,00005376' && P.fmtCambio(1.0853) === '1,0853');
  let giro = true; for (let i = 0; i < 5000; i++) { const x = Math.round((rnd() < .5 ? rnd() * 2 : rnd() * 20000) * 1e4 + 1) / 1e4; if (P.parseCambio(P.fmtCambio(x)) !== x) giro = false; }
  t('cambio: 5.000 valori scritti e riletti uguali', giro);
  t('valute: scritture diverse, una sigla sola', P.sigla('eur') === '€' && P.sigla(' Euro ') === '€' && P.sigla('$') === 'USD' && P.sigla('usd') === 'USD' && P.sigla('£') === 'GBP' && P.sigla('franchi') === 'CHF' && P.sigla('dkk') === 'DKK' && P.sigla('dirham') === 'dirham' && P.sigla('__proto__') !== '__proto__');
}
const valuta = () => { const c = P.nuovoConto('Londra', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }, { id: 'm1', nome: 'Marta' }]); P.segnaCambio(c, 'GBP', .8, 10); P.segnaCambio(c, 'USD', 1.08, 10); return c; };
{ // ---- importi convertiti
  const c = valuta(); c.mov.push(mv('g1', 11, 'spesa', 'a1', 8000, ['a1', 'b1', 'm1'], { val: 'GBP', desc: 'Cena' }), mv('g2', 12, 'spesa', 'b1', 3000, ['a1', 'b1', 'm1'], { desc: 'Taxi' }));
  t('valute: 80,00 GBP a 0,80 fanno 100,00 €', P.valore(c, c.mov[0]) === 10000 && P.totaleSpese(c) === 13000 && P.originale(c, c.mov[0]) === '80,00 GBP' && saldo(c, 'a1') === 10000 - P.quoteDi(P.nelConto(c, c.mov[0])).a1 - 1000 && somma(c) === 0);
  P.segnaCambio(c, 'GBP', .5, 20); t('valute: cambiando il cambio si ricalcola tutto', P.totaleSpese(c) === 19000 && somma(c) === 0 && P.pagamenti(c).reduce((a, x) => a + x.imp, 0) > 0 && c.mov[0].imp === 8000);
  t('valute: il movimento salvato non cambia mai', eq(c.mov[0], mv('g1', 11, 'spesa', 'a1', 8000, ['a1', 'b1', 'm1'], { val: 'GBP', desc: 'Cena' })));
  t('valute: categorie, estratto e vista contano nella valuta del conto', perCat(c)[0].tot === 16000 && P.estratto(c, 'a1').find(r => r.m.id === 'g1').pagato === 16000 && P.vedi(c)[0].tot === 19000 && P.vedi(c, { per: 'niente', ord: 'giu' })[0].mov[0].id === 'g1' && P.vedi(c, { per: 'niente', ord: 'giu' })[0].mov[0].imp === 8000);
  t('valute: un centesimo non sparisce mai', P.converti(1, 20000) === 1);
}
{ // ---- a caso: valute miste, tutte le divisioni, Cassa, cambi che cambiano
  let zero = true, pari = true, parti = true, stesso = true, contr = true, perc = true;
  const VAL = { USD: () => .5 + rnd(), GBP: () => .7 + rnd() / 5, IDR: () => 15000 + rnd() * 5000, BTC: () => .00001 + rnd() / 1e5 };
  for (let i = 0; i < 600; i++) {
    const c = contoCasuale(ri(2, 9), ri(1, 25)); if (rnd() < .4) c.persone.push({ id: P.CASSA, nome: 'Cassa', u: 1 });
    for (const v in VAL) P.segnaCambio(c, v, Math.round(VAL[v]() * 1e8) / 1e8, 1);
    for (const m of c.mov) {
      if (rnd() < .6) m.val = Object.keys(VAL)[ri(0, 3)]; if (m.val === 'IDR') m.imp *= 20000; if (m.val === 'BTC') m.imp = ri(1, 50);
      if (P.haCassa(c) && rnd() < .2) { if (m.tipo === 'versa') { m.per = [P.CASSA]; m.div = 'uguale'; } else m.da = P.CASSA; }
      if (m.per.length > 1 && rnd() < .3) { m.div = 'importi'; delete m.pesi; let r = m.imp; m.quote = {}; m.per.forEach((k, j) => { const x = j === m.per.length - 1 ? r : ri(0, Math.floor(r / 2)); m.quote[k] = x; r -= x; }); }
    }
    for (let g = 0; g < 2; g++) {
      if (somma(c) !== 0) zero = false;
      for (const m of c.mov) { const k = P.nelConto(c, m), q = Object.values(P.quoteDi(k)); if (q.reduce((a, b) => a + b, 0) !== k.imp || q.some(x => x < 0 || !Number.isInteger(x))) parti = false; }
      const d = clona(c); d.stato = 'chiuso'; d.uf.stato = 900; let n = 0; while (P.pagamenti(d).length && n < 30) P.spunta(d, P.pagamenti(d)[0], 1000 + n++, '2026-12-24'); if (P.saldi(d).some(s => s.saldo)) pari = false;
      const e = clona(c); e.mov.reverse(); if (!eq(saldoNomi(e), saldoNomi(c))) stesso = false;
      const k = P.controlla(clona(c)); if (!k || !eq(saldoNomi(k), saldoNomi(c))) contr = false;
      P.segnaCambio(c, 'USD', 2.5, 5); P.segnaCambio(c, 'IDR', 9999.99999999, 5);
    }
    const per = c.persone.filter(p => p.id !== P.CASSA).map(p => p.id), pesi = Object.fromEntries(per.map(k => [k, ri(1, 9999)])), pc = P.percentuali({ id: 'x' + i, per, pesi });
    if (Object.values(pc).reduce((a, b) => a + b, 0) !== 10000) perc = false;
  }
  t('valute miste, 1.200 conti a caso: i saldi sommano a zero al centesimo', zero); t('valute miste: le parti di ogni movimento tornano con il suo importo', parti);
  t('valute miste: spuntando i pagamenti si va tutti a zero', pari); t('valute miste: stesso risultato con i movimenti in altro ordine', stesso); t('valute miste: il controllo li accetta e non cambia i saldi', contr);
  t('percentuali: la somma fa sempre 100,00', perc);
}
{ // ---- percentuali e quote
  const m = { id: 'x', imp: 10000, div: 'quote', per: ['a', 'b', 'c'], pesi: { a: 50, b: 30, c: 20 } };
  t('percentuali: 50, 30, 20', eq(P.percentuali(m), { a: 5000, b: 3000, c: 2000 }) && eq(P.quoteDi(m), { a: 5000, b: 3000, c: 2000 }));
  const u = { ...m, pesi: { a: 1, b: 1, c: 1 } }; t('percentuali: il centesimo che avanza va alla stessa persona che lo prende nelle quote', eq(P.percentuali(u), P.quoteDi(u)) && Object.values(P.percentuali(u)).sort().join() === '3333,3333,3334');
  const g = P.quoteDi({ id: 'g', imp: 9e14, div: 'quote', per: ['a', 'b', 'c'], pesi: { a: 9999, b: 9998, c: 7 } }); t('quote: la somma torna anche con numeri molto grandi', g.a + g.b + g.c === 9e14);
}
{ // ---- unione, novità, controllo
  const a = valuta(), b = clona(a); a.mov.push(mv('g1', 11, 'spesa', 'a1', 8000, ['a1', 'b1', 'm1'], { val: 'GBP' })); b.cambi.GBP = { x: .9, u: 30 }; P.segnaCambio(b, 'CHF', .94, 31); b.mov.push(mv('g2', 32, 'spesa', 'b1', 9400, ['a1', 'b1'], { val: 'CHF' }));
  const x = P.unisci(a, b).c, y = P.unisci(b, a).c;
  t('unione: per ogni valuta vale il cambio più recente, da tutte e due le parti', x.cambi.GBP.x === .9 && x.cambi.CHF.x === .94 && y.cambi.GBP.x === .9 && eq(saldoNomi(x), saldoNomi(y)) && somma(x) === 0);
  const p = clona(a), q = clona(a); p.cambi.USD = { x: 1.1, u: 50 }; q.cambi.USD = { x: 1.2, u: 50 }; t('unione: stessa ora, stesso cambio sui due telefoni', P.unisci(p, q).c.cambi.USD.x === 1.2 && P.unisci(q, p).c.cambi.USD.x === 1.2);
  t('novità: il cambio nuovo e quello cambiato', eq(P.novita(a, x).voci, ['Cambio: 1 € = 0,80 → 0,90 GBP', 'Cambio: 1 € = 0,94 CHF']), JSON.stringify(P.novita(a, x).voci));
  t('confronto: un cambio diverso si vede sui saldi', (() => { const d = clona(a); d.cambi.GBP.x = .5; const k = P.confronto(a, d); return eq(k.tot, [10000, 16000]) && k.saldi.length === 3; })());
  t('versione: 4 con altre valute, 1 senza', P.versione(a) === 4 && P.versione(P.nuovoConto('X', '€', ['A', 'B'])) === 1);
  const s = clona(a); delete s.cambi.GBP; t('controllo: un importo senza il suo cambio non passa', P.controlla(s) === null);
  for (const [n, z] of [['zero', 0], ['negativo', -1], ['testo', '1.08'], ['nullo', null], ['troppo grande', 1e12], ['troppo piccolo', 1e-12]]) { const s = clona(a); s.cambi.GBP.x = z; t(`controllo: cambio ${n} rifiutato`, P.controlla(s) === null); }
  const v = clona(a); v.mov[0].val = '<img>'; t('controllo: una valuta senza cambio, anche se è un testo strano, non passa', P.controlla(v) === null);
  const w = clona(a); w.cambi = JSON.parse('{"__proto__":{"x":2,"u":1},"toString":{"x":2},"GBP":{"x":0.8,"u":10,"z":"<b>"}}'); const k = P.controlla(w); t('controllo: dei cambi restano solo sigla, valore e ora', eq(k.cambi.GBP, { x: .8, u: 10 }) && Object.getPrototypeOf(k.cambi) === Object.getPrototypeOf(P.controlla(clona(a)).cambi) && !({}).x);
  const e = clona(a); e.mov[0].val = '€'; t('controllo: la stessa valuta del conto non è un\'altra valuta', !P.controlla(e).mov[0].val);
  const h = clona(a); h.mov[0].imp = 1e15; t('controllo: un importo convertito fuori misura non passa', P.controlla(h) === null);
  t('valuta del conto: ferma quando c\'è un cambio', P.valutaFissa(a) && !P.valutaFissa(P.nuovoConto('X', '€', ['A', 'B'])));
  t('differenze: importo e valuta', P.differenze(a, a.mov[0], { ...a.mov[0], imp: 9000 }) === 'importo 80,00 → 90,00 GBP' && P.differenze(a, a.mov[0], { ...a.mov[0], val: undefined }) === 'importo 80,00 GBP → 80,00 €');
}
{ // ---- proposte in un'altra valuta
  const c = P.nuovoConto('Zurigo', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'm1', nome: 'Marta' }]);
  const p = P.proponi(c, { tipo: 'nuova', mov: mv('f1', 0, 'spesa', 'm1', 4700, ['a1', 'm1'], { val: 'CHF' }), cambio: { v: 'CHF', x: .94 } }, 'm1', 100), k = P.impatto(c, p);
  t('proposta in un\'altra valuta: l\'effetto usa il cambio che porta', k.tot[1] === 5000 && k.saldi.find(s => s.id === 'a1').a === -2500 && !c.cambi);
  const l = cass(P.inAttesa(c)); t('proposta in un\'altra valuta: viaggia con il cambio', eq(l.prop[0].cambio, { v: 'CHF', x: .94 }) && l.prop[0].mov.val === 'CHF');
  const d = clona(c); P.segnaCambio(d, 'CHF', 1, 50); P.decidi(d, p.id, true, 'a1', '', 200); t('proposta: se il conto ha già un cambio vale quello', d.cambi.CHF.x === 1 && P.totaleSpese(d) === 4700);
  P.decidi(c, p.id, true, 'a1', '', 200); t('proposta approvata: il cambio entra nel conto', eq(c.cambi, { CHF: { x: .94, u: 200 } }) && P.totaleSpese(c) === 5000 && !c.prop[0].cambio && somma(c) === 0 && !!P.controlla(clona(c)));
  const s = P.proponi(c, { tipo: 'nuova', mov: mv('f2', 0, 'spesa', 'm1', 100, ['a1', 'm1'], { val: 'DKK' }) }, 'm1', 300); t('proposta senza cambio: si può solo rifiutare', P.impatto(c, s) === null && !P.decidi(c, s.id, true, 'a1', '', 301) && P.decidi(c, s.id, false, 'a1', '', 302));
  const r = P.proponi(c, { tipo: 'modifica', rif: 'f1', mov: { tipo: 'spesa', imp: 5000, val: null, da: 'm1', desc: '', data: '2026-12-22', div: 'uguale', per: ['a1', 'm1'], quote: null, pesi: null, cat: null } }, 'm1', 400);
  const z = cass([r]); t('proposta di modifica: si torna alla valuta del conto, anche passando dal link', z.prop[0].mov.val === null && P.movProposto(c, z.prop[0]).val === null);
  P.decidi(c, r.id, true, 'a1', '', 500); t('proposta di modifica approvata: la valuta sparisce dal movimento', !('val' in c.mov.find(m => m.id === 'f1')) && P.totaleSpese(c) === 5000 && eq(clona(c.mov[0]).val, undefined));
  t('controllo: una proposta con una valuta malformata resta fuori', cass([{ id: 'p1', tipo: 'nuova', stato: 'attesa', mov: mv('f3', 0, 'spesa', 'm1', 100, ['a1'], { val: ' chf<' }) }]).prop.length === 0);
}
{ // ---- "ho pagato"
  const crea = () => { const c = P.nuovoConto('Cena', '€', [{ id: 'a1', nome: 'Anna' }, { id: 'l1', nome: 'Luca' }, { id: 'm1', nome: 'Marta' }]); c.mov.push(mv('s1', 5, 'spesa', 'l1', 7500, ['a1', 'l1', 'm1'])); c.stato = 'chiuso'; c.uf.stato = 100; return c; };
  const c = crea(), pg = P.pagamenti(c), x = pg.find(p => p.da === 'm1'), p = P.proponi(c, P.pagato(c, x, 110, '2026-12-24'), 'm1', 110);
  t('ho pagato: resta in attesa, i saldi non cambiano', P.segnato(c, x) === p && saldo(c, 'm1') === -2500 && P.pagamenti(c).length === 2);
  P.sistema(c); t('ho pagato: a conto chiuso non viene rifiutato', p.stato === 'attesa');
  const altra = P.proponi(c, { tipo: 'elimina', rif: 's1' }, 'm1', 111); P.sistema(c); t('a conto chiuso le altre proposte restano rifiutate', altra.stato === 'no' && altra.nota === 'Conto chiuso' && p.stato === 'attesa');
  const l = cass([p]); t('ho pagato: passa dal link breve', l.prop.length === 1 && l.prop[0].mov.pg === true);
  const anna = crea(), an = arriva(anna, l); t('ho pagato: arriva a chi ha il link di modifica', an.pr.nuove === 1 && P.inAttesa(an.c)[0].tipo === 'pagato');
  t('ho pagato: con le proposte spente torna rifiutato', arriva({ ...crea(), noprop: true }, l).pr.no === 1);
  const k = P.impatto(an.c, P.inAttesa(an.c)[0]); t('ho pagato: effetto prima di confermare', eq(k.saldi.map(s => [s.id, s.da, s.a]), [['l1', 5000, 2500], ['m1', -2500, 0]]));
  const conf = clona(an.c); P.decidi(conf, p.id, true, 'a1', '', 200); t('ho pagato: confermato, è una spunta come le altre', P.fatti(conf).length === 1 && P.pagamenti(conf).length === 1 && saldo(conf, 'm1') === 0 && somma(conf) === 0 && conf.mov[1].pr.da === 'm1' && conf.mov[1].aut === 'm1');
  const dir = crea(); P.spunta(dir, x, 150, '2026-12-24'); const due = P.unisci(dir, conf).c, inv = P.unisci(conf, dir).c; t('ho pagato: confermato da uno e spuntato da un altro, conta una volta', due.mov.filter(m => m.pg && !m.del).length === 1 && saldo(due, 'm1') === 0 && eq(saldoNomi(due), saldoNomi(inv)));
  const tardi = arriva(dir, l); t('ho pagato: arriva a pagamento già spuntato, risulta confermato', tardi.pr.ok === 1 && tardi.c.prop[0].stato === 'ok' && !tardi.c.prop[0].mov && tardi.c.mov.filter(m => m.pg).length === 1);
  const doppio = crea(); const q1 = P.proponi(doppio, P.pagato(doppio, x, 110, '2026-12-24'), 'm1', 110), q2 = P.proponi(doppio, P.pagato(doppio, x, 112, '2026-12-24'), 'l1', 112); P.decidi(doppio, q1.id, true, 'a1', '', 200); t('ho pagato: segnato da chi paga e da chi riceve, si conferma insieme', q1.stato === 'ok' && q2.stato === 'ok' && doppio.mov.filter(m => m.pg).length === 1);
  const no = crea(), n1 = P.proponi(no, P.pagato(no, x, 110, '2026-12-24'), 'm1', 110); P.decidi(no, n1.id, false, 'a1', 'Non ancora arrivati', 200); t('ho pagato: rifiutato, si può segnare di nuovo', n1.stato === 'no' && !P.segnato(no, x) && P.pagamenti(no).length === 2 && P.proponi(no, P.pagato(no, x, 210, '2026-12-24'), 'm1', 210).mov.id === n1.mov.id);
  const tolta = clona(conf); tolta.mov[1].del = true; tolta.mov[1].u = 300; const r1 = P.proponi(tolta, P.pagato(tolta, x, 310, '2026-12-25'), 'm1', 310); P.decidi(tolta, r1.id, true, 'a1', '', 320); t('ho pagato: una spunta tolta torna, non si raddoppia', tolta.mov.filter(m => m.pg).length === 1 && !tolta.mov[1].del && saldo(tolta, 'm1') === 0);
  const ria = clona(an.c); ria.stato = 'aperto'; ria.uf.stato = 400; t('ho pagato: chiudendo di nuovo non si rifiuta', P.daRifiutare(ria).length === 0 && P.rifiutaTutte(ria, 'a1', 500) === 0 && P.inAttesa(ria).length === 1 && P.decidi(ria, p.id, true, 'a1', '', 600) && saldo(ria, 'm1') === 0);
  const base = { prop: [clona(P.inAttesa(an.c)[0])] }, storti = [{ tipo: 'spesa' }, { pg: false }, { per: ['l1', 'a1'] }, { per: ['m1'] }, { id: 's1' }, { val: 'USD' }, { imp: 0 }];
  t('controllo: come "ho pagato" passa solo un pagamento del pareggio', storti.every(z => { const b = clona(base); Object.assign(b.prop[0].mov, z); return cass(b.prop).prop.length === 0; }) && cass(base.prop).prop.length === 1);
}
{ // ---- testo veloce e uscite in altre valute
  const pers = [{ id: 'a1', nome: 'Anna' }, { id: 'b1', nome: 'Luca' }, { id: 'f1', nome: 'Franco' }], v = (s, conto = '€', note = ['DKK']) => P.testoVeloce(s, pers, false, { conto, note });
  const att = (s, imp, val, desc, ...r) => { const x = v(s, ...r)[0]; t(`veloce: ${s}`, !x.err && x.imp === imp && x.val === val && x.desc === desc, JSON.stringify(x)); };
  att('Anna 50 usd cena', 5000, 'USD', 'Cena'); att('Anna 50 dollari cena', 5000, 'USD', 'Cena'); att('Anna $50 cena', 5000, 'USD', 'Cena'); att('Anna 12,50£ birra', 1250, 'GBP', 'Birra'); att('Luca CHF 30 museo', 3000, 'CHF', 'Museo'); att('Franco 30 franchi museo', 3000, 'CHF', 'Museo'); att('Anna 100 dkk pane', 10000, 'DKK', 'Pane');
  att('Anna 50 euro cena', 5000, undefined, 'Cena'); att('Anna 50€ cena', 5000, undefined, 'Cena'); att('Anna 50 euro cena', 5000, '€', 'Cena', 'USD'); att('Anna 50 cena', 5000, undefined, 'Cena', 'USD'); att('Anna 50 usd cena', 5000, undefined, 'Cena', 'USD'); att('Anna 15 dollari e 80 pizza', 1580, 'USD', 'Pizza');
  t('veloce: un versamento in un\'altra valuta', eq(((x) => [x.tipo, x.imp, x.val, x.per])(v('Anna a Luca 20 sterline')[0]), ['versa', 2000, 'GBP', ['b1']]));
  t('veloce: una persona che si chiama come una valuta resta una persona', P.testoVeloce('Anna 30 per Sterlina e Anna', [...pers, { id: 's1', nome: 'Sterlina' }], false, { conto: '€', note: [] })[0].val === undefined);
  const c = valuta(); c.mov.push(mv('g1', 11, 'spesa', 'a1', 8000, ['a1', 'b1', 'm1'], { val: 'GBP', desc: 'Cena' })); const T = P.testo(c), X = P.csv(c);
  t('testo: importo del conto e originale, con i cambi usati', T.includes('Cena - Anna: 100,00 € (80,00 GBP)') && T.includes('Cambi\n1 € = 0,80 GBP') && !T.includes('USD'));
  t('Excel: colonne della valuta originale e cambi', X.includes('Importo;Originale;Valuta;Anna') && X.includes('Anna;100,00;80,00;GBP;') && X.includes('Cambi\r\nValuta;Per 1 €\r\nGBP;0,80'));
  const e = P.nuovoConto('E', '€', ['A', 'B']); t('Excel: senza altre valute nessuna colonna in più', !P.csv(e).includes('Originale') && !P.csv(e).includes('Cambi') && !P.testo(e).includes('Cambi'));
}
{ // ---- dati scritti da altri: niente entra se poi i saldi non tornano o l'app si blocca
  const N = [['a', 'Anna'], ['b', 'Bea'], ['c', 'Ciro']], mv = (x = {}) => ({ id: 'm1', c: 10, u: 10, tipo: 'spesa', imp: 1000, da: 'a', per: ['a', 'b'], div: 'uguale', quote: null, desc: 'X', data: '2026-12-01', ...x });
  const conto = (mov, x = {}) => ({ id: 'k1', v: 4, nome: 'K', valuta: '€', arr: 1, stato: 'aperto', creato: 1, uf: {}, persone: N.map(([id, nome]) => ({ id, nome, u: 1 })), mov, log: [], ...x }), tot = (c) => P.saldi(c).reduce((a, r) => a + r.saldo, 0);
  const sano = (x, y) => { const c = P.controlla(conto([mv(x)], y)); return !c || (P.sistema(c), tot(c) === 0 && perCat(c).length > 0 && P.vedi(c).length > 0); };
  const cambi = { cambi: { USD: { x: 1.1, u: 1 } } };
  t('ostile: i saldi sommano sempre a zero', [{ div: 'importi', quote: { b: 1 } }, { per: [] }, { per: ['b', 'b'] }, { per: 'b' }, { per: ['b', 'constructor'] }, { da: 'constructor' }, { div: 'importi', quote: { constructor: 1000 } }, { div: 'quote', pesi: { a: 1e308, b: 1e308 } }, { div: 'quote', pesi: { a: 0, b: -3 } }, { div: 'importi', quote: { a: 1e308, b: 1e308 } }, { cat: 'constructor' }, { cat: ['bar'] }, { div: '<b>' }].every(x => sano(x) && sano({ ...x, val: 'USD' }, cambi)));
  t('ostile: importi in valuta con parti tutte a zero', sano({ val: 'USD', div: 'importi', quote: { a: 0, b: 0 } }, cambi));
  t('ostile: importo oltre ciò che si conta al centesimo rifiutato', !P.controlla(conto([mv({ imp: 1e17 + 16 })])) && !!P.controlla(conto([mv({ imp: 1e14 })])));
  t('ostile: la data deve essere un testo e un giorno vero', [['2026-12-01'], '2026-02-31', '2026-99-99', 5, null].every(data => P.controlla(conto([mv({ data })])).mov[0].data === '') && P.controlla(conto([mv()])).mov[0].data === '2026-12-01');
  t('ostile: chi non è nel conto non può dividere né pagare', !P.controlla(conto([mv({ per: ['a', 'z1'] })])) && !P.controlla(conto([mv({ da: 'z1' })])));
  t('ostile: la sigla della valuta non porta codice', !/[<>&"']/.test(P.controlla(conto([mv()], { valuta: '<style>' })).valuta) && P.sigla('<!--') === '!--' && !P.controlla(conto([mv({ val: '<b>' })], { cambi: { '<b>': { x: 1, u: 1 } } })));
  const ch = P.controlla(conto([mv()], { stato: 'chiuso', uf: { stato: 1.5, nome: 1e300, arr: -4 } })); P.spunta(ch, P.pagamenti(ch)[0], 20, '2026-12-02'); t('ostile: ore intere, e dopo una spunta il conto si rilegge', ch.uf.stato === 1 && ch.uf.nome === 1e14 && ch.uf.arr === 0 && !!P.controlla(clona(ch)));
  const pr = (mov, x = {}) => cass([{ id: 'p1', c: 20, u: 20, stato: 'attesa', tipo: 'nuova', da: 'b', mov: mv({ id: 'm9', ...mov }), ...x }]).prop;
  t('ostile: proposte con importi o parti impossibili scartate', !pr({ imp: 1e17 + 16 }).length && !pr({ per: [] }).length && pr({ tipo: 'versa', pesi: { b: 1e308 } })[0].mov.pesi.b === undefined);
  const ap = P.controlla(conto([mv()])); ap.prop = pr({ per: ['a', 'z9'] }); t('proposta con una persona sconosciuta: si può solo rifiutare', P.impatto(ap, ap.prop[0]) === null && P.ostacolo(ap, ap.prop[0]).startsWith('Nomina') && !P.decidi(ap, 'p1', true, 'a', '', 30) && ap.mov.length === 1);
  const sc = P.controlla(conto([mv()])); sc.prop = pr({}); const cam = arriva(sc, { prop: pr({ imp: 99900 }, { u: 25 }) }); t('una proposta cambiata dopo si segnala come nuova', cam.pr.nuove === 1 && cam.c.prop[0].mov.imp === 99900 && arriva(cam.c, { prop: cam.c.prop }).pr.nuove === 0);
  // conto riaperto e richiuso con un "ho pagato" ancora in viaggio
  const giro = () => { const c = P.controlla(conto([mv({ imp: 5000 })], { stato: 'chiuso', uf: { stato: 100 } })); return [c, cass([P.proponi(clona(c), P.pagato(c, P.pagamenti(c)[0], 110, '2026-12-02'), 'b', 110)])]; };
  const [g1, l1] = giro(); g1.uf.stato = 200; P.spunta(g1, P.pagamenti(g1)[0], 210, '2026-12-03'); const g2 = arriva(g1, l1).c, q2 = P.inAttesa(g2)[0]; t('ho pagato: se è già stato spuntato in un\'altra chiusura non conta due volte', !!q2 && P.impatto(g2, q2) === null && !P.decidi(g2, q2.id, true, 'a', '', 300) && P.saldi(g2).every(r => r.saldo === 0));
  const [h1, l2] = giro(); h1.uf.stato = 200; const h2 = arriva(h1, l2).c, w = P.inAttesa(h2)[0]; P.decidi(h2, w.id, true, 'a', '', 300); t('ho pagato: confermato dopo aver richiuso, compare fra le spunte', P.fatti(h2).length === 1 && P.saldi(h2).every(r => r.saldo === 0) && w.rif === P.fatti(h2)[0].id);
  const altroTel = clona(h1); P.spunta(altroTel, P.pagamenti(altroTel)[0], 305, '2026-12-03'); t('ho pagato: confermato e spuntato su due telefoni dopo aver richiuso, conta una volta', P.saldi(P.unisci(altroTel, h2).c).every(r => r.saldo === 0));
  const [i1, l3] = giro(); i1.uf.stato = 200; i1.mov.push(mv({ id: 'm2', imp: 1000, u: 150 })); const i2 = arriva(i1, l3).c; t('ho pagato: con un piano diverso si può solo rifiutare', P.ostacolo(i2, P.inAttesa(i2)[0]).startsWith('Questo pagamento'));
  // valuta del conto e cambi vanno insieme
  const base = P.controlla(conto([mv()])), usd = { ...clona(base), valuta: 'USD', uf: { valuta: 500 } }, gbp = clona(base); P.segnaCambio(gbp, 'GBP', .8, 300);
  t('unione: chi ha dei cambi tiene la sua valuta, in ogni ordine', [[usd, gbp], [gbp, usd]].every(([a, b]) => { const c = P.unisci(a, b).c; return c.valuta === '€' && c.cambi.GBP.x === .8; }));
}
// ---- due o tre telefoni: qualunque sia l'ordine, arrivano allo stesso conto e poi non hanno più nulla da mandarsi
{
  const pulito = (c) => P.controlla(clona(c)); let pari = true, fermi = true, giri = true, idem = true, dett = '';
  for (let i = 0; i < 400; i++) {
    const base = P.nuovoConto('C' + i, '€', ['Anna', 'Luca', 'Marta', 'Pia'].map((nome, k) => ({ id: 'p' + k, nome }))); base.creato = 1; for (const k in base.uf) base.uf[k] = 1; base.persone.forEach(p => { p.u = 1; });
    const id = () => 'm' + ri(1, 6), t1 = () => ri(2, 9), q = () => 'p' + ri(0, 3); // poche ore e pochi nomi: gli scontri a pari ora capitano spesso
    const tocca = (c) => { for (let n = ri(1, 7); n--;) { const u = t1(), k = ri(0, 11), x = c.mov.find(m => m.id === id()); c.log.push({ id: 'l' + ri(1, 30), t: u, a: 'Anna', x: 'ha fatto ' + ri(1, 3) });
      if (k < 4) { const y = { id: id(), c: 2, u, tipo: rnd() < .8 ? 'spesa' : 'versa', imp: ri(1, 9000), da: 'p0', desc: 'd' + ri(1, 3), data: '2026-12-0' + ri(1, 9), div: 'uguale', per: ['p1', q()], quote: null }; const j = c.mov.findIndex(m => m.id === y.id); if (j < 0) c.mov.push(y); else c.mov[j] = y; }
      else if (k === 4 && x) { x.del = !x.del; x.u = u; } else if (k === 5) { const p = c.persone[ri(0, 3)]; p.nome = ['Anna', 'Luca', 'Rosa'][ri(0, 2)]; p.u = u; } else if (k === 6) { const p = c.persone[ri(0, 3)]; p.del = true; p.u = u; }
      else if (k === 7) { c.nome = 'N' + ri(1, 3); c.uf.nome = u; } else if (k === 8) { c.stato = rnd() < .5 ? 'chiuso' : 'aperto'; c.uf.stato = u; } else if (k === 9) P.segnaCambio(c, 'USD', ri(1, 3), u); else if (k === 10) { c.tiene = q(); c.uf.tiene = u; }
      else { const p = (c.prop || []).find(z => z.stato === 'attesa'); if (p && rnd() < .6) P.decidi(c, p.id, rnd() < .5, 'p0', '', u); else P.proponi(c, { id: 'q' + ri(1, 4), tipo: 'nuova', mov: { id: 'x' + ri(1, 3), tipo: 'spesa', imp: ri(1, 900), da: 'p1', per: ['p0', 'p1'], div: 'uguale', desc: '', data: '', quote: null } }, 'p1', u); c.prop = [...new Map(c.prop.map(z => [z.id, z])).values()]; } } return pulito(c); };
    const A = tocca(clona(base)), B = tocca(clona(base)), C = tocca(clona(base)), u = (a, b) => pulito(P.unisci(a, b).c);
    const ab = u(A, B), ba = u(B, A); if (P.forma(ab) !== P.forma(ba)) { pari = false; dett = dett || i; }
    if (P.forma(pulito(ab)) !== P.forma(ab)) idem = false;
    if (P.forma(u(ab, ba)) !== P.forma(ab) || P.forma(u(ab, A)) !== P.forma(u(A, ab))) fermi = false;
    // il giro vero: il servizio tiene una versione, ogni telefono unisce e manda; dopo pochi giri nessuno ha più nulla da mandare
    let s = A; const T = [A, B, C]; let mosse = 0; for (let g = 0; g < 8; g++) for (let k = 0; k < 3; k++) { T[k] = u(T[k], s); if (P.forma(T[k]) !== P.forma(s)) { s = T[k]; mosse++; if (g > 4) giri = false; } } if (new Set(T.map(P.forma)).size !== 1 || P.saldi(s).reduce((a, x) => a + x.saldo, 0)) giri = false;
  }
  t('unione: stesso risultato nei due versi, anche a pari ora', pari, dett); t('controllo: ripeterlo non cambia nulla', idem); t('unione: ripeterla non cambia nulla', fermi); t('tre telefoni e un servizio: si fermano tutti sullo stesso conto', giri);
  const c = P.nuovoConto('Z', '€', ['A', 'B']); c.mov.push({ id: 'm1', c: 9e12, u: 9e12, tipo: 'spesa', imp: 1, da: c.persone[0].id, per: [c.persone[1].id], div: 'uguale', quote: null }); t('ora più recente: conta anche i movimenti dal futuro', P.ultimaOra(c) === 9e12);
  t('forma: cambia con i dati, non con l\'ordine né con la versione', P.forma(c) === P.forma({ ...clona(c), v: 9, persone: [...c.persone].reverse() }) && P.forma(c) !== P.forma({ ...clona(c), nome: 'Y' }));
}
{ // ---- cassetta e copia di chi partecipa
  const sp = (id, u, x = {}) => ({ id, c: u, u, tipo: 'elimina', stato: 'attesa', rif: 's1', da: 'm1', nota: '', ...x }), c = contoRuoli(); c.prop = [sp('a', 10), sp('b', 10, { stato: 'no', nota: 'No', chi: 'a1' }), sp('d', 10, { stato: 'ok', chi: 'a1' })];
  const v = (L, x = c) => Object.fromEntries((P.cassetta(clona(x), clona(L), 1000).prop || []).map(p => [p.id, p]));
  t('cassetta: chi partecipa ritira la sua, anche rifiutata, ma non un\'approvata', v([sp('a', 20, { del: true })]).a.del && v([sp('b', 5, { del: true, stato: 'no' })]).b.del && !v([sp('d', 20, { del: true })]).d.del);
  t('cassetta: non decide e non riapre', v([sp('a', 20, { stato: 'ok' })]).a.stato === 'attesa' && v([sp('b', 20)]).b.stato === 'no' && !v([sp('z', 20, { stato: 'ok' })]).z && !v([sp('z', 20, { del: true })]).z);
  t('cassetta: l\'ora non è nel futuro, chi decide non lo sceglie chi propone', (() => { const z = v([sp('z', 5000, { chi: 'a1', nota: 'Approvata' })]).z; return z.u === 1000 && !z.chi && z.nota === ''; })());
  t('cassetta: più vecchia di quella che c\'è, non entra', v([sp('a', 5, { rif: 's2' })]).a.rif === 's1' && v([sp('a', 15, { rif: 's2' })]).a.rif === 's2');
{ const rit = contoRuoli(), qua = contoRuoli(); rit.prop = [sp('r', 80)]; qua.prop = [sp('r', 40, { del: true })]; const z = P.partecipa(rit, qua, ['r']).prop[0]; t('un ritiro fatto prima di sapere l\'ultima ora parte lo stesso', z.del && z.u > 80, z); }
  const mio = contoRuoli(); mio.nome = 'Cambiato qui'; mio.prop = [sp('a', 20, { rif: 's2' }), sp('b', 30, { del: true }), sp('d', 30), sp('n', 40), sp('altrui', 50)]; const w = P.partecipa(c, mio, ['a', 'b', 'd', 'n']), y = Object.fromEntries(w.prop.map(p => [p.id, p]));
  t('chi partecipa: vale il conto online, più le sue proposte', w.nome === c.nome && y.a.rif === 's2' && y.b.del && y.d.stato === 'ok' && y.n.stato === 'attesa' && !y.altrui);
}

{ // ---- foto e cambi di riferimento (0.8.0)
  { // foto e resto del movimento si uniscono ognuno con la sua ora, in qualunque ordine
    const b = contoRuoli(), con = (x) => { const k = clona(b); Object.assign(k.mov.find(m => m.id === 's1'), x); return k; }, L = [{ u: 50 }, { u: 50, foto: 'f1', fu: 60 }, { u: 90, desc: 'Nuova' }, { u: 50, foto: 'f2', fu: 80 }, { u: 50, fu: 95 }, { u: 50, foto: 'f3', fu: 80 }, { u: 90, foto: 'f1', fu: 60, desc: 'Altra' }].map(con);
    const uni = (...x) => { let k = clona(x[0]); for (const y of x.slice(1)) k = P.unisci(k, clona(y)).c; return k; }, s1 = (k) => k.mov.find(m => m.id === 's1');
    let bene = true; for (const x of L) for (const y of L) for (const z of L) { const w = P.forma(uni(x, y, z)); if (w !== P.forma(uni(z, y, x)) || w !== P.forma(uni(y, x, z)) || w !== P.forma(uni(x, uni(y, z))) || w !== P.forma(uni(uni(x, y, z), y))) bene = false; }
    t('foto: unione uguale in ogni ordine', bene); const r = s1(uni(L[1], L[2])), q = s1(uni(L[4], L[6])); t('foto: cambiare la descrizione non la tocca, e toglierla resta', r.foto === 'f1' && r.desc === 'Nuova' && !q.foto && q.desc === 'Altra', [r, q]);
    const d = clona(L[2]); s1(d).fu = 'x'; t('foto: ora strana', s1(P.controlla(d)).fu === undefined && s1(P.controlla(clona(L[1]))).fu === 60);
    const e = clona(L[1]), { id, c: _c, u, foto, fu, ...solo } = clona(s1(e)); e.prop = [P.controllaProposta(P.proponi(clona(e), { id: 'pd', tipo: 'modifica', rif: 's1', mov: { ...solo, desc: 'Detta' } }, 'm1', 100))]; s1(e).foto = 'f9'; s1(e).fu = 120; P.decidi(e, 'pd', true, 'm1', '', 200); t('foto: una proposta che non ne parla la lascia', s1(e).foto === 'f9' && s1(e).fu === 120 && s1(e).desc === 'Detta', s1(e));
  }
  const c = contoRuoli(), s = c.mov.find(m => m.id === 's1'), pul = (x) => P.controlla(clona({ ...c, mov: c.mov.map(m => m.id === 's1' ? { ...m, foto: x } : m) })).mov.find(m => m.id === 's1').foto;
  t('foto: il codice resta, uno strano si toglie', pul('f1') === 'f1' && [{ a: 1 }, '<b>', '', 7, '__proto__'].every(x => pul(x) === undefined), [pul({ a: 1 }), pul('<b>')]);
  const dif = (a, b) => P.differenze(c, { ...s, foto: a }, { ...s, foto: b }); t('foto: le differenze lo dicono', [[undefined, 'f1', 'aggiunta'], ['f1', 'f2', 'cambiata'], ['f1', undefined, 'tolta']].every(([a, b, x]) => dif(a, b).includes(x)) && dif('f1', 'f1') === '', [dif(undefined, 'f1'), dif('f1', 'f1')]);
  s.foto = 'f1'; const { id, c: _c, u, ...campi } = clona(s), p = P.controllaProposta(P.proponi(clona(c), { id: 'pf', tipo: 'modifica', rif: 's1', mov: { ...campi, foto: null } }, 'm1', 100)); t('foto: una proposta può toglierla', p.mov.foto === null); const d = clona(c); d.prop = [p]; P.decidi(d, 'pf', true, 'a1', '', 200); t('foto: approvata, sparisce il campo', !('foto' in d.mov.find(m => m.id === 's1')));
  const b = { data: '2026-12-23', x: { USD: 1.0834, GBP: .8312, JPY: 163.5 } }; t('cambio BCE: dalla valuta del conto', P.cambioBCE(b, '€', 'USD') === 1.0834 && P.cambioBCE(b, 'USD', 'EUR') === .92302 && P.cambioBCE(b, 'GBP', 'JPY') === 196.7, [P.cambioBCE(b, 'USD', 'EUR'), P.cambioBCE(b, 'GBP', 'JPY')]);
  t('cambio BCE: senza dati, o con dati strani, niente', [P.cambioBCE(null, '€', 'USD'), P.cambioBCE(b, '€', 'XYZ'), P.cambioBCE(b, 'XYZ', 'USD'), P.cambioBCE({ x: { USD: 'x' } }, '€', 'USD'), P.cambioBCE(b, '€', 'constructor')].every(x => !x));
}

// ---- 0.9.0: analisi dei costi, spese ricorrenti, categorie della casa
{
  const O = '2026-12-24', sm = (L, k = 'tot') => L.reduce((s, x) => s + x[k], 0);
  let male = 0, coerenti = 0;
  for (let i = 0; i < 300; i++) {
    const c = contoCasuale(4, 25), ids = c.persone.map(p => p.id); c.mov.forEach((m, j) => { m.data = P.piuM('2026-12-05', -((i * 7 + j * 5) % 30)); });
    for (const v of [{ per: 'tutto' }, { per: 'anno', rif: '2026-03-01' }, { per: 'mese', rif: '2026-11-20' }, { per: 'date', da: '2025-09-10', a: '2026-02-14' }, { per: 'date', da: '2026-02-14', a: '2025-09-10', chi: [ids[0]] }, { per: 'tutto', chi: ids.slice(0, 2), mis: 'pagato' }]) {
      const a = P.analisi(c, v, O); coerenti++;
      if (sm(a.cat) !== a.tot || sm(a.chi) !== a.tot || sm(a.righe, 'x') !== a.tot || (a.col.length && sm(a.col) !== a.tot) || a.righe.length !== a.n) male++;
    }
    const tutte = P.analisi(c, { per: 'tutto' }, O); if (tutte.tot !== P.totaleSpese(c)) male++;
    if (sm(ids.map(x => P.analisi(c, { per: 'tutto', chi: [x] }, O)), 'tot') !== tutte.tot) male++; // le parti delle persone fanno il totale
    if (sm(tutte.cat.map(x => P.analisi(c, { per: 'tutto', cat: [x.k] }, O)), 'tot') !== tutte.tot) male++; // e così le categorie
  }
  t(`analisi: categorie, persone, colonne e righe fanno sempre il totale (${coerenti} casi)`, !male, male);
  const c = P.nuovoConto('Casa', '€', ['Anna', 'Luca']), [a, l] = c.persone.map(p => p.id); let n = 0;
  const sp = (desc, imp, data, da = a, x = {}) => { const m = { id: 'x' + n, c: ++n, u: n, tipo: 'spesa', imp, da, per: [a, l], div: 'uguale', quote: null, desc, data, ...x }; c.mov.push(m); return m; };
  sp('Affitto', 80000, '2026-10-01'); sp('Affitto', 80000, '2026-11-01'); sp('Affitto', 80000, '2026-12-01'); sp('Bolletta luce ottobre', 6000, '2026-10-12', l); sp('Bolletta luce dicembre', 9000, '2026-12-12', l); sp('Pizza', 3001, '2026-11-20', l); sp('Bonifico', 40000, '2026-12-02', l, { tipo: 'versa', per: [a] }); sp('Tolta', 99900, '2026-12-03', a, { del: true });
  const A = (v) => P.analisi(c, v, O);
  t('analisi: versamenti ed eliminati non contano', A({ per: 'tutto' }).tot === 258001, A({ per: 'tutto' }).tot);
  t('analisi: un mese', A({ per: 'mese', rif: '2026-12-05' }).tot === 89000 && A({ per: 'mese', rif: '2026-12-05' }).a === '2026-12-31', A({ per: 'mese', rif: '2026-12-05' }));
  t('analisi: un anno ha dodici colonne', A({ per: 'anno', rif: '2026-12-05' }).col.length === 12 && A({ per: 'anno', rif: '2026-12-05' }).passo === 'mese');
  t('analisi: fra due date, estremi compresi', A({ per: 'date', da: '2026-10-12', a: '2026-11-01' }).tot === 86000, A({ per: 'date', da: '2026-10-12', a: '2026-11-01' }).tot);
  t('analisi: categoria, persona e periodo insieme', A({ per: 'mese', rif: '2026-10-05', cat: ['luce'], chi: [a] }).tot === 3000 && A({ per: 'mese', rif: '2026-10-05', cat: ['luce'], chi: [a], mis: 'pagato' }).tot === 0 && A({ per: 'tutto', cat: ['luce', 'affitto'], chi: [l], mis: 'pagato' }).tot === 15000);
  t('analisi: una colonna scelta restringe il resto', (() => { const x = A({ per: 'anno', rif: '2026-12-05', sel: '2026-11-01' }); return x.tot === 83001 && x.n === 2 && !x.conf && !x.media; })());
  t('analisi: il centesimo dispari non si perde', A({ per: 'tutto', chi: [a] }).tot + A({ per: 'tutto', chi: [l] }).tot === 258001);
  t('analisi: a mese in corso si confrontano gli stessi giorni', (() => { const k = A({ per: 'mese', rif: O }).conf; return k && k.corso && k.era === 83001 && k.ora === 89000; })(), A({ per: 'mese', rif: O }).conf);
  t('analisi: niente confronto se il periodo prima non è coperto dai dati', !A({ per: 'mese', rif: '2026-10-05' }).conf && !A({ per: 'anno', rif: O }).conf);
  sp('Senza data', 500, ''); sp('Data impossibile', 700, '0026-01-01'); const g = A({ per: 'tutto' });
  t('analisi: una data guasta conta nel totale, non nel grafico', g.tot === 259201 && g.senza === 2 && sm(g.col) === 258001 && g.col.length <= 24, [g.tot, g.senza, g.col.length]);
  t('analisi: periodi e filtri strani non rompono', [{ per: 'date', da: 'x', a: '9999-99-99' }, { per: 'mese', rif: 'boh' }, { per: 'tutto', passo: 'ora', sel: 'x' }, { per: 'tutto', cat: ['__proto__'], chi: ['nessuno'] }, {}].every(v => Number.isInteger(A(v).tot)) && P.analisi(P.nuovoConto('V', '€', ['A']), {}, O).tot === 0);
  t('analisi: 29 febbraio, fine mese e cambio d\'anno', P.piuM('2024-02-29', 12) === '2025-02-28' && P.piuM('2026-01-31', 1) === '2026-02-28' && P.piuM('2026-12-31', 2) === '2027-02-28' && P.piuM('2026-01-15', -1) === '2025-12-15');
  const giorni = P.nuovoConto('Ora legale', '€', ['A']), gi = giorni.persone[0].id; for (let d = 1; d <= 31; d++) giorni.mov.push({ id: 'g' + d, c: d, u: d, tipo: 'spesa', imp: 100, da: gi, per: [gi], div: 'uguale', quote: null, desc: 'x', data: `2026-03-${String(d).padStart(2, '0')}` });
  t('analisi: nel mese dell\'ora legale 31 giorni, uno per colonna', (() => { const x = P.analisi(giorni, { per: 'mese', rif: '2026-03-02', passo: 'giorno' }, O); return x.col.length === 31 && x.col.every(y => y.tot === 100); })());

  const r = P.ricorrenti(c, O); t('ricorrenti: l\'affitto torna ogni mese, già segnato', r.length === 1 && r[0].m.desc === 'Affitto' && r[0].ogni === 1 && r[0].media === 80000 && !r[0].manca, r);
  t('ricorrenti: il mese dopo, dal giorno solito, manca', !P.ricorrenti(c, '2026-12-31')[0].manca && P.ricorrenti(c, '2027-01-02')[0].manca && !P.ricorrenti(c, '2027-06-02').length, P.ricorrenti(c, '2027-01-02'));
  sp('Bolletta luce agosto', 5000, '2026-08-12', l); t('ricorrenti: i nomi dei mesi non contano, ogni due mesi', P.ricorrenti(c, O).some(x => x.m.desc === 'Bolletta luce dicembre' && x.ogni === 2 && x.media === 6667), P.ricorrenti(c, O).map(x => [x.m.desc, x.ogni, x.media]));

  const cat = (d) => P.catDi({ tipo: 'spesa', desc: d });
  t('categorie della casa dalla descrizione', eq2([['Affitto dicembre', 'affitto'], ['Bolletta luce', 'luce'], ['Bolletta gas', 'gas'], ['Bolletta dell\'acqua', 'acqua'], ['Spese condominiali', 'condominio'], ['Idraulico', 'riparazioni'], ['Internet', 'internet'], ['Tari', 'tasse'], ['Netflix', 'abbonamenti'], ['Lavatrice', 'arredo'], ['Bolletta', 'bollette']]), [cat('Bolletta dell\'acqua'), cat('Tari')]);
  function eq2(L) { return L.every(([d, k]) => cat(d) === k); }
  t('una bottiglia d\'acqua non è una bolletta', cat('Acqua') !== 'acqua', cat('Acqua'));

  const v5 = P.nuovoConto('V', '€', ['A', 'B']), [va, vb] = v5.persone.map(p => p.id), mv = (x) => ({ id: 'm', c: 1, u: 1, tipo: 'spesa', imp: 100, da: va, per: [va, vb], div: 'uguale', quote: null, desc: 'Affitto', data: O, ...x }); v5.mov = [mv()];
  t('versione dei dati: la categoria riconosciuta da sola non la alza', P.versione(v5) === 1); v5.mov = [mv({ cat: 'casa' })]; t('versione dei dati: una categoria di prima non la alza', P.versione(v5) === 1); v5.mov = [mv({ cat: 'luce' })];
  t('versione dei dati: 5 solo con una categoria della casa scelta a mano', P.versione(v5) === 5 && P.versioneProp({ mov: { cat: 'luce' } }) === 5 && P.versioneProp({ mov: { cat: 'casa' } }) === 4 && P.versioneProp({}) === 4);
  const es = P.esempioCasa(O), ea = P.analisi(es, { per: 'anno', rif: O }, O); t('esempio dell\'appartamento: sano, con un anno intero e spese che tornano', P.controlla(JSON.parse(JSON.stringify(es))).mov.length === es.mov.length && ea.col.every(x => x.tot > 0) && P.ricorrenti(es, O).length >= 4 && es.mov.every(m => m.data <= O) && P.saldi(es).reduce((s, x) => s + x.saldo, 0) === 0);
}

// ---- 0.9.0: uso scorretto del link "partecipa"
{
  const base = () => { const c = P.nuovoConto('Casa', '€', [{ id: 'a1', nome: 'Anna' }, { id: 's1', nome: 'Sara' }]); return c; }, F1 = 'a'.repeat(32), F2 = 'b'.repeat(32);
  const prop = (id, x = {}) => { const m = { tipo: 'spesa', imp: 1000, da: 's1', per: ['a1', 's1'], div: 'uguale', quote: null, desc: 'Pane', data: '2026-12-20', id: 'm' + id, c: 5, u: 5, ...x.mov }; const p = P.controllaProposta({ id, c: 5, u: 5, da: 's1', stato: 'attesa', tipo: 'nuova', mov: m, ...x, ...(x.mov && { mov: m }) }); if (x.fk) p.fk = x.fk; return p; };
  let c = P.cassetta(base(), [prop('p1', { fk: F1 })], 100); const imp = () => c.prop[0].mov.imp;
  c = P.cassetta(c, [prop('p1', { fk: F2, u: 50, mov: { imp: 99999 } })], 100); t('un altro telefono non cambia la proposta in attesa', imp() === 1000, imp());
  c = P.cassetta(c, [prop('p1', { u: 60, mov: { imp: 88888 } })], 100); t('nemmeno senza segno', imp() === 1000);
  c = P.cassetta(c, [prop('p1', { fk: F2, u: 70, del: true })], 100); t('un altro telefono non la ritira', !c.prop[0].del);
  c = P.cassetta(c, [prop('p1', { fk: F1, u: 80, mov: { imp: 1200 } })], 100); t('chi l\'ha fatta la cambia', imp() === 1200);
  t('il segno resta passando dal controllo, uno finto no', P.controllaProposta(c.prop[0]).fk === F1 && !P.controllaProposta({ ...c.prop[0], fk: '<b>' }).fk);
  c = P.cassetta(c, [prop('p2', { fk: F2 })], 100); t('telefono diverso per la stessa persona: si avvisa', P.estranea(c, c.prop.find(p => p.id === 'p2')) === 'dubbio'); c = P.cassetta(c, [prop('p3', { fk: F1 })], 100); t('lo stesso telefono di sempre: nessun avviso', !P.estranea(P.cassetta(base(), [prop('q1', { fk: F1 }), prop('q2', { fk: F1 })], 100), prop('q2', { fk: F1 })) && !P.estranea(base(), prop('z', { fk: F1 })));
  // a raffica
  const fuori = [], molte = Array.from({ length: 900 }, (_, i) => prop('r' + i, { fk: F2 })), T0 = Date.now(), d = P.cassetta(base(), molte, 100, fuori);
  t('900 proposte insieme: ne entrano al massimo 300, le altre aspettano', P.inAttesa(d).length <= 300 && P.inAttesa(d).length > 200 && fuori.length === 900 - P.inAttesa(d).length && Date.now() - T0 < 4000, [P.inAttesa(d).length, fuori.length, Date.now() - T0]);
  const grosse = Array.from({ length: 100 }, (_, i) => prop('g' + i, { mov: { desc: 'x'.repeat(4000) } })), e = P.cassetta(base(), grosse, 100, []); t('proposte enormi: il peso in attesa ha un tetto', JSON.stringify(e.prop).length < 160000, JSON.stringify(e.prop).length);
  P.rifiutaTutte(d, 'a1', 200, 'Rifiutate tutte insieme'); t('rifiuta tutte: nessuna in attesa, conti fermi', !P.inAttesa(d).length && d.prop.every(p => p.stato === 'no') && !d.mov.length);
  t('dopo il rifiuto entrano quelle rimaste fuori', P.inAttesa(P.cassetta(d, molte.filter(p => fuori.includes(p.id)).slice(0, 50), 300, [])).length === 50);
  const pieno = base(); pieno.prop = Array.from({ length: 1400 }, (_, i) => ({ ...prop('d' + i), u: 1000 + i, stato: 'no' })); pieno.prop.push(prop('viva')); const mesc = JSON.parse(JSON.stringify(pieno)); mesc.prop.reverse();
  P.sistema(pieno); P.sistema(mesc); const chi = (x) => x.prop.map(p => p.id).sort().join(); t('le decise si sfoltiscono: stesse su ogni telefono, restano le più recenti e quelle in attesa', pieno.prop.length <= 501 && chi(pieno) === chi(mesc) && pieno.prop.some(p => p.id === 'd1399') && pieno.prop.some(p => p.id === 'viva') && !pieno.prop.some(p => p.id === 'd0'), pieno.prop.length);
}

// ---- 0.10.0: mesi coperti, ricorrenti che entrano da sole, Registro a codici
{
  const vecchia9 = new Function(require('fs').readFileSync(require('path').join(__dirname, 'riferimento/motore-0.9.0.js'), 'utf8') + '\nreturn P;')();
  const O = '2026-12-24', sm = (L, k = 'tot') => L.reduce((s, x) => s + x[k], 0), copia = (x) => JSON.parse(JSON.stringify(x));
  let male = 0, coerenti = 0, seme = 7; const caso = (n) => (seme = (seme * 16807) % 2147483647) % n;
  for (let i = 0; i < 250; i++) {
    const c = contoCasuale(4, 25), ids = c.persone.map(p => p.id); c.mov.forEach((m) => { m.data = P.piuM('2026-12-05', -caso(30)); if (caso(2)) m.cp = { da: P.piuM(m.data, caso(6) - 4).slice(0, 7), n: [1, 2, 3, 6, 12][caso(5)] }; });
    for (const v of [{ per: 'tutto' }, { per: 'anno', rif: '2026-03-01' }, { per: 'mese', rif: '2026-11-20' }, { per: 'date', da: '2026-02-14', a: '2026-09-10', chi: [ids[0]] }, { per: 'tutto', chi: ids.slice(0, 2), mis: 'pagato' }, { per: 'anno', rif: '2026-03-01', comp: 'data' }]) {
      const a = P.analisi(c, v, O); coerenti++;
      if (sm(a.cat) !== a.tot || sm(a.chi) !== a.tot || sm(a.righe, 'x') !== a.tot || (a.col.length && sm(a.col) !== a.tot) || a.righe.length !== a.n || new Set(a.righe.map(r => r.m.id)).size !== a.n) male++;
      for (const L of [a.cat, a.chi]) { if (L.some(x => a.col.length && x.col.reduce((s, y) => s + y, 0) !== x.tot)) male++; if (a.col.some((k, j) => L.reduce((s, x) => s + x.col[j], 0) !== k.tot)) male++; } // le linee sommate rifanno le colonne
    }
    const T = P.analisi(c, { per: 'tutto' }, O); if (T.tot !== P.totaleSpese(c) || P.analisi(c, { per: 'tutto', comp: 'data' }, O).tot !== T.tot) male++;
  }
  t(`mesi coperti: ogni divisione fa il totale, al centesimo (${coerenti} casi)`, !male, male);
  const c = P.nuovoConto('Casa', '€', ['Anna', 'Luca', 'Sara']), [a, l, s] = c.persone.map(p => p.id); let n = 0;
  const sp = (desc, imp, data, x = {}) => { const m = { id: 'x' + n, c: ++n, u: n, tipo: 'spesa', imp, da: a, per: [a, l, s], div: 'uguale', quote: null, desc, data, ...x }; c.mov.push(m); return m; };
  const boll = sp('Bolletta luce', 10001, '2026-11-30', { cp: { da: '2026-10', n: 2 } }), A = (v) => P.analisi(c, { per: 'anno', rif: O, ...v }, O).col.map(x => x.tot);
  t('mesi coperti: una bimestrale si divide su due mesi', A()[9] === 5000 && A()[10] === 5001 && A({ comp: 'data' })[10] === 10001, A());
  t('mesi coperti: i saldi non cambiano', JSON.stringify(P.saldi(c)) === JSON.stringify(P.saldi({ ...c, mov: c.mov.map(({ cp, ...m }) => m) })));
  t('mesi coperti: si leggono', P.testoCp({ da: '2026-10', n: 2 }) === 'ott - nov 2026' && P.testoCp({ da: '2026-12', n: 2 }) === 'dic 2026 - gen 2027' && P.testoCp({ da: '2026-10', n: 1 }) === 'ott 2026');
  t('mesi coperti: quelli sbagliati si buttano', [{ da: '2026-13', n: 2 }, { da: '2026-1', n: 2 }, { da: '2026-10', n: 0 }, { da: '2026-10', n: 99 }, { da: '2026-10', n: 1.5 }, 'x', { da: '9999-01', n: 2 }].every(cp => !P.controlla({ ...c, mov: [{ ...boll, cp }] }).mov[0].cp) && P.controlla(c).mov[0].cp.n === 2);
  { const pc = copia(c), p = P.proponi(pc, { tipo: 'modifica', rif: boll.id, mov: { ...boll, cp: { da: '2026-09', n: 3 } } }, l, 50); const k = P.controlla(pc); t('mesi coperti: passano in una proposta, che chiede la versione 6', k.prop[0].mov.cp.n === 3 && P.versione(k) === 6 && P.versioneProp(k.prop[0]) === 6 && P.versione(c) < 6, [k.prop, P.versione(k)]);
    P.decidi(k, p.id, true, a, '', 60); t('mesi coperti: approvata, vale', k.mov[0].cp.da === '2026-09'); const q = P.proponi(k, { tipo: 'modifica', rif: boll.id, mov: { ...k.mov[0], cp: null } }, l, 70), z = P.controlla(k); P.decidi(z, q.id, true, a, '', 80); t('mesi coperti: una proposta li può togliere', !('cp' in z.mov[0]), z.mov[0]); }
  t('mesi coperti: nel CSV solo se servono', P.csv(c).includes('Mesi coperti') && P.csv(c).includes('ott - nov 2026') && !P.csv({ ...c, mov: [] }).includes('Mesi coperti'));

  // ricorrenti: quando tocca
  const net = sp('Internet', 2790, '2026-10-31'), r = P.regolaDa(net, 1, '2026-10-31', 100); r.id = 'reg'; c.ric = [r]; net.rc = 'reg';
  const date = (k) => k.mov.filter(m => m.id.startsWith('rc-')).map(m => m.data).sort();
  t('ricorrenti: prima del giorno niente', P.inserisci(copia(c), '2026-11-29').length === 0 && P.prossima(c, r, '2026-10-31') === '2026-11-30');
  const k1 = copia(c), k2 = copia(c), n1 = P.inserisci(k1, '2027-03-05'); t('ricorrenti: a fine mese il 31 si accorcia e poi torna', JSON.stringify(date(k1)) === JSON.stringify(['2026-11-30', '2026-12-31', '2027-01-31', '2027-02-28']) && n1.length === 4, date(k1));
  t('ricorrenti: una volta sola', P.inserisci(k1, '2027-03-05').length === 0); for (const g of ['2026-12-01', '2027-01-15', '2027-02-02', '2027-03-05']) P.inserisci(k2, g); t('ricorrenti: un po\' alla volta o tutte insieme, stesso risultato', P.forma(k1) === P.forma(k2));
  t('ricorrenti: stessa spesa, con il Registro', n1[0].imp === 2790 && n1[0].da === a && n1[0].rc === 'reg' && k1.log.filter(x => x.k === 'auto').length === 4 && P.testoVoce(k1.log.find(x => x.k === 'auto')) === 'ha aggiunto da sola Internet 27,90 € (Anna)' && P.tipoVoce(k1.log[0]) === 'ripete', k1.log);
  { const z = copia(k1), m = z.mov.find(m => m.data === '2026-12-31'); m.del = true; m.u = P.ultimaOra(z) + 1; t('ricorrenti: una eliminata non torna, nemmeno unendo', P.inserisci(z, '2027-03-05').length === 0 && P.unisci(z, k2).c.mov.find(x => x.id === m.id).del === true && P.unisci(k2, z).c.mov.find(x => x.id === m.id).del === true); }
  { const z = copia(c); z.stato = 'chiuso'; t('ricorrenti: a conto chiuso niente', P.inserisci(z, '2027-03-05').length === 0); z.stato = 'aperto'; z.ric[0].ferma = true; t('ricorrenti: sospesa niente', P.inserisci(z, '2027-03-05').length === 0); delete z.ric[0].ferma; z.ric[0].del = true; t('ricorrenti: tolta niente', P.inserisci(z, '2027-03-05').length === 0); }
  { const z = copia(c); z.persone[2].del = true; const [m] = P.inserisci(z, '2026-12-01'); t('ricorrenti: chi non c\'è più resta fuori dalla divisione', m.per.length === 2 && !m.per.includes(s)); const y = copia(c); y.persone[0].del = true; t('ricorrenti: senza chi paga non entra', P.inserisci(y, '2027-03-05').length === 0 && P.daRegola(y, y.ric[0], '2026-11-30') === null); }
  { const z = copia(c); z.ric[0].dal = '2000-01-31'; const L = P.inserisci(z, '2026-12-24'); t('ricorrenti: non si recuperano più di due anni', L.length === 24 && L[0].data >= '2024-12-24', [L.length, L[0].data]); }
  { const d = copia(c), g = P.regolaDa(boll, 2, '2026-12-24', 200); g.id = 'luce'; d.ric = [g]; const [m] = P.inserisci(d, '2027-02-01'); t('ricorrenti: una bimestrale copre i due mesi giusti', m.data === '2027-01-30' && m.cp.da === '2026-12' && m.cp.n === 2, m); }
  t('ricorrenti: la prossima è da oggi in poi, senza doppioni del passato', P.regolaDa({ ...net, data: '2026-01-15' }, 3, '2026-12-24', 1).dal === '2027-01-15' && P.regolaDa({ ...net, data: '2026-11-24' }, 1, '2026-12-24', 1).dal === '2026-12-24');
  t('ricorrenti: versione 6, e l\'app prima rifiuta invece di perderle', P.versione(c) === 6 && P.VD === 6 && vecchia9.troppoNuovo({ v: P.versione(c) }) && !vecchia9.troppoNuovo({ v: P.versione({ ...c, ric: [] }) }));
  { const x = copia(c), y = copia(c); x.ric[0].m.imp = 3000; x.ric[0].u = 300; y.ric[0].ferma = true; y.ric[0].u = 200; y.ric.push({ ...copia(r), id: 'altra', u: 150 }); const u = P.unisci(x, y).c, w = P.unisci(y, x).c; t('ricorrenti: unendo vale la modifica più recente, da tutte e due le parti', P.forma(u) === P.forma(w) && u.ric.length === 2 && u.ric.find(q => q.id === 'reg').m.imp === 3000); t('ricorrenti: contano nell\'impronta e nell\'ora', P.forma(x) !== P.forma(c) && P.ultimaOra({ ...x, ric: [{ ...r, u: 9e15 }] }) === 9e15); }
  t('ricorrenti: una rovinata si butta, le altre restano', P.controlla({ ...c, ric: [{ ...r, id: 'a1', ogni: 5 }, { ...r, id: 'a2', g: 40 }, { ...r, id: 'a3', dal: '2026-02-31' }, { ...r, id: 'a4', m: { ...r.m, da: 'nessuno' } }, { ...r, id: 'a5', m: { ...r.m, imp: -3 } }, null, r] }).ric.length === 1 && P.canonico(P.controlla(c).ric) === P.canonico(P.controlla(P.controlla(c)).ric));
  t('ricorrenti: chi sta in una regola non si toglie', P.usata({ ...c, mov: [] }, a)); t('ricorrenti: quelle automatiche non sono fra quelle a mano', !P.ricorrenti(k1, '2027-03-05').some(x => x.m.desc === 'Internet') && P.ricorrenti({ ...k1, ric: [] }, '2027-03-05').some(x => x.m.desc === 'Internet'));
  { const z = copia(c); z.persone.push({ id: 'zz', nome: 'anna', u: 5 }); z.ric[0].m.da = 'zz'; z.ric[0].m.per = ['zz', l]; const { c: u } = P.unisci(z, z); const chi = P.canonica(u, 'zz'); t('ricorrenti: due persone con lo stesso nome diventano una anche qui', u.ric[0].m.da === chi && u.ric[0].m.per.includes(chi)); }

  // copie che vanno avanti da sole e poi si uniscono
  { const base = copia(c), dt = (z) => z.mov.filter(m => m.id.startsWith('rc-') && !m.del).map(m => m.data + ' ' + m.imp).sort(), U = Date.parse('2026-12-10T12:00:00Z'), due = (fa) => { const x = copia(base), y = copia(base); fa(x.ric[0]); x.ric[0].u = U; P.inserisci(x, '2027-02-28'); P.inserisci(y, '2027-02-28'); const p = P.unisci(x, y).c, q = P.unisci(y, x).c; return [dt(p), P.forma(p) === P.forma(q) && P.forma(P.unisci(p, y).c) === P.forma(p) && P.inserisci(copia(p), '2027-02-28').length === 0]; };
    const e = (fa, L) => { const [a, b] = due(fa); return b && JSON.stringify(a) === JSON.stringify(L); };
    t('copie separate: vale l\'importo della regola più recente', e(r => { r.m.imp = 900; }, ['2026-11-30 900', '2026-12-31 900', '2027-01-31 900', '2027-02-28 900']) && e(r => { r.m.imp = 20000; }, ['2026-11-30 20000', '2026-12-31 20000', '2027-01-31 20000', '2027-02-28 20000']), due(r => { r.m.imp = 900; }));
    t('copie separate: tolta o sospesa, le volte dopo non tornano', e(r => { r.del = true; }, ['2026-11-30 2790']) && e(r => { r.ferma = true; }, ['2026-11-30 2790']), due(r => { r.del = true; })); t('copie separate: spostata più avanti, i mesi in mezzo escono', e(r => { r.dal = '2027-02-28'; }, ['2026-11-30 2790', '2027-02-28 2790']), due(r => { r.dal = '2027-02-28'; }));
    const x = copia(base), y = copia(base); x.ric[0].del = true; x.ric[0].u = U; P.inserisci(y, '2027-01-02'); const m = y.mov.find(m => m.data === '2026-12-31'); m.imp = 3100; m.u = Date.parse('2027-01-02T09:00:00Z'); t('copie separate: una corretta a mano resta', dt(P.unisci(x, y).c).includes('2026-12-31 3100')); }
  { const z = copia(c); z.ric = Array.from({ length: 1500 }, (_, i) => ({ ...copia(r), id: 'q' + i, dal: '2000-01-31' })); const t0 = Date.now(), n = P.inserisci(z, '2026-12-24').length; t('ricorrenti: un conto con troppe regole non blocca', n === 2400 && Date.now() - t0 < 3000, [n, Date.now() - t0]); }
  t('ricorrenti: una proposta non può prendere il posto di una futura', !P.controllaProposta({ id: 'p1', c: 1, u: 1, tipo: 'nuova', stato: 'attesa', da: a, mov: { ...net, id: 'rc-reg-202701' } }) && !!P.controllaProposta({ id: 'p1', c: 1, u: 1, tipo: 'nuova', stato: 'attesa', da: a, mov: { ...net, id: 'zz9' } }));

  // Registro a codici
  const m1 = { d: 'Cena', i: 9000, val: '€', da: 'Anna' }, m2 = { a: ['Luca'], i: 500, val: 'USD', da: 'Anna' }, V = {
    crea: [{}, 'ha creato il conto'], agg: [{ m: m1, x: { c: '€', v: 'USD', x: 1.08 } }, 'ha aggiunto Cena 90,00 € (Anna) - cambio 1 € = 1,08 USD'], eli: [{ m: m2 }, 'ha eliminato Anna → Luca 5,00 USD'], pTutte: [{ n: 1 }, 'ha rifiutato 1 proposta in sospeso'], entra: [{ chi: 'Sara', n: 7, L: ['a', '', 'c', 'd', 'e', 'f'] }, 'ha fatto entrare Sara in 7 spese già segnate: a, Spesa, c, d, e, f e altre 1'],
    chiu: [{ n: 0 }, 'ha chiuso i movimenti'], cas: [{ i: 6000, val: '€', n: 1, L: ['Pane'] }, 'ha acceso la Cassa: 60,00 € versati, 1 spesa passata alla Cassa (Pane)'], camMod: [{ c: '€', v: 'USD', e: 1.08, x: 1.1 }, 'ha cambiato il cambio: 1 € = 1,08 → 1,10 USD'], ric: [{ m: m1, o: 2 }, 'ha reso ricorrente Cena 90,00 € (Anna), ogni 2 mesi'], pNo: [{ da: 'Sara', w: { t: 'persona', chi: 'Ugo' }, n: 'no' }, 'ha rifiutato la proposta di Sara: la persona Ugo - no'], gSi: [{ w: { t: 'pagato', m: m2 }, n: '' }, 'ha confermato il pagamento Anna → Luca 5,00 USD'] };
  t('Registro: dal codice la frase di sempre', Object.entries(V).every(([k, [v, x]]) => P.frase(k, v) === x), Object.entries(V).filter(([k, [v, x]]) => P.frase(k, v) !== x).map(([k, [v]]) => P.frase(k, v)));
  t('Registro: il tipo è lo stesso dal codice e dal testo', Object.entries(V).filter(([k]) => k !== 'ric').every(([k, [, x]]) => P.tipoVoce({ k, x }) === P.tipoVoce(x)));
  t('Registro: codice sconosciuto o valori rovinati, resta il testo', P.testoVoce({ k: 'futuro', v: {}, x: 'ha fatto altro' }) === 'ha fatto altro' && P.testoVoce({ k: 'agg', v: {}, x: 'ha aggiunto X' }) === 'ha aggiunto X' && P.testoVoce({ k: 'mod', v: { dif: 3 }, x: 'y' }) === 'y' && P.testoVoce({ k: 'constructor', v: {}, x: 'z' }) === 'z' && P.testoVoce({ x: 'ha creato il conto' }) === 'ha creato il conto');
  { const z = P.controlla({ ...c, log: [{ id: 'l1', t: 5, a: 'Anna', x: 'ha creato il conto', k: 'crea', v: {} }, { id: 'l2', t: 5, a: 'Anna', x: 'q', k: 'x'.repeat(50), v: {} }, { id: 'l3', t: 5, a: 'Anna', x: 'q', k: 'agg', v: { m: 'x'.repeat(9000) } }] }); t('Registro: i codici passano, quelli fuori misura no', z.log[0].k === 'crea' && !z.log[1].k && !z.log[2].v); t('Registro: e passano anche dall\'app prima', vecchia9.controlla({ ...c, v: 1, ric: [] }) && vecchia9.controlla({ ...c, ric: [], v: 1, log: z.log }).log[0].k === 'crea'); }
  { const x = { ...boll }, y = { ...boll, imp: 11000, desc: 'Luce', da: l, per: [a, l], data: '2026-12-01', cp: { da: '2026-11', n: 1 }, cat: 'luce' }; const D = P.differenzeV(c, x, y); t('differenze: dati senza parole, e la frase di sempre', P.testoDif(copia(D)) === 'descrizione Bolletta luce → Luce; importo 100,01 → 110,00 €; pagato da Anna → Luca; divisa tutti → tranne Sara; data 30/11/2026 → 01/12/2026; mesi coperti ott - nov 2026 → nov 2026; icona cambiata', P.testoDif(D)); }
  t('testi fissi nei dati: si riconoscono', P.fisso('Quota iniziale') === 'quota' && P.fisso('Conto chiuso') === 'chiuso' && P.fisso('Cena') === '');
}

console.log(`motore: ${ok} controlli passati, ${ko} falliti`);
process.exit(ko ? 1 : 0);
