// prove del motore di romana 0.5.0; il motore 0.2.0 serve da confronto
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
// ---- 53: categorie
{
  let va = true;
  for (let i = 0; i < 100; i++) { const c = contoCasuale(4, 15), k = P.perCategoria(c); if (k.reduce((a, x) => a + x.tot, 0) !== P.totaleSpese(c)) va = false; if (k.some((x, j) => j && x.tot > k[j - 1].tot)) va = false; if (k.reduce((a, x) => a + x.n, 0) !== P.movimenti(c).filter(m => m.tipo !== 'versa').length) va = false; }
  t('53: le categorie sommano al totale spese, in ordine', va);
  const e = P.esempio('2026-12-22', '2026-12-21'), k = P.perCategoria(e);
  t('53: esempio', k[0].k === 'ristorante' && k[0].tot === 9600 && k.find(x => x.k === 'bar').tot === 2700 && !k.some(x => x.tot === 2000), JSON.stringify(k));
  const c = P.nuovoConto('Vuoto', '€', ['A', 'B']); t('53: nessuna spesa, nessuna categoria', P.perCategoria(c).length === 0);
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
  const link = P.controllaProposte(clona({ id: marta.id, prop: P.inAttesa(marta) }));
  t('link breve: solo le proposte, non il conto', link && link.id === anna.id && link.prop.length === 1 && !('mov' in link) && !('persone' in link));
  const arr = P.unisci(anna, link);
  t('link breve: la proposta arriva a chi approva, il resto non cambia', arr.pr.nuove === 1 && P.inAttesa(arr.c).length === 1 && eq(arr.c.mov, anna.mov) && eq(arr.c.persone, anna.persone) && arr.nuovi === 0 && arr.c.v === 3);
  t('link breve: aprirlo due volte non raddoppia', P.unisci(arr.c, link).pr.nuove === 0 && P.inAttesa(P.unisci(arr.c, link).c).length === 1);
  const A = arr.c; P.decidi(A, p.id, true, 'a1', '', 200); A.log.push({ id: 'l9', t: 200, a: 'Anna', x: 'ha approvato la proposta di Marta: aggiunto Gelati 12,00 € (Marta)' });
  const torna = P.unisci(marta, A), verso2 = P.unisci(A, marta);
  t('ritorno: la proposta di Marta risulta approvata ed è un movimento', torna.pr.ok === 1 && torna.pr.no === 0 && torna.nuovi === 1 && P.inAttesa(torna.c).length === 0 && P.movimenti(torna.c).some(m => m.id === 'g1' && m.pr.chi === 'a1'));
  t('ritorno: stesso risultato nei due versi', eq(norma(torna.c), norma(verso2.c)) && eq(torna.c.prop, verso2.c.prop));
  // rifiuto che torna
  const anna2 = P.unisci(contoRuoli(), link).c; P.decidi(anna2, p.id, false, 'a1', 'Già segnati', 300);
  const no = P.unisci(marta, anna2);
  t('ritorno: la proposta rifiutata torna con la nota', no.pr.no === 1 && no.c.prop[0].stato === 'no' && no.c.prop[0].nota === 'Già segnati' && P.movimenti(no.c).length === 2);
  // due approvatori approvano la stessa proposta su due telefoni
  const A1 = P.unisci(contoRuoli(), link).c, A2 = clona(A1); P.decidi(A1, p.id, true, 'a1', '', 400); P.decidi(A2, p.id, true, 'b1', '', 410);
  const due = P.unisci(A1, A2), eud = P.unisci(A2, A1);
  t('due approvazioni della stessa proposta: un solo movimento', P.movimenti(due.c).filter(m => m.id === 'g1').length === 1 && P.movimenti(due.c).length === 3 && eq(norma(due.c), norma(eud.c)) && due.c.mov.find(m => m.id === 'g1').pr.chi === 'b1');
  // dati sporchi
  t('link breve: quello che non è una proposta viene scartato', P.controllaProposte({ id: 'x1', prop: [{ id: 'p1', tipo: 'nuova', mov: { id: 'm', da: 'a', imp: -5 } }, { id: 'p2', tipo: 'boh', rif: 's1' }, { id: 'p3', tipo: 'elimina', rif: '<s>' }, { id: 'p4', tipo: 'elimina', rif: 's1', stato: 'ok' }, { id: 'p5', tipo: 'elimina', rif: 's1', da: 'm1', nota: 'x'.repeat(500) }] }).prop.map(x => x.id).join() === 'p5');
  t('link breve: non valido', P.controllaProposte({ id: '<x>', prop: [] }) === null && P.controllaProposte({ id: 'a' }) === null && P.controllaProposte(null) === null);
  t('controllo: le proposte passano pulite', (() => { const k = P.controlla(clona(marta)); return k.prop.length === 1 && k.prop[0].mov.desc === 'Gelati' && k.prop[0].stato === 'attesa' && P.versione(k) === 3; })());
  t('controllo: un conto senza proposte non ne acquista', !('prop' in P.controlla(clona(contoRuoli()))) && !('prop' in P.unisci(contoRuoli(), contoRuoli()).c));
}
{ // versioni e casi di bordo
  const c = contoRuoli(); c.v = 4;
  t('versione: un conto più nuovo viene rifiutato', P.troppoNuovo(c) && P.controlla(clona(c)) === null && P.controllaProposte({ id: 'a', v: 4, prop: [] }) === null);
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
  t('persona dentro la spesa: la proposta conosce il nome', P.nomeDi(P.conPersone(c, p2), 'gg') === 'Gino' && P.nomeDi(c, 'gg') === '?');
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
  const lk = P.controllaProposte(clona({ id: c.id, v: 3, prop: [{ id: 'x1', tipo: 'persona', per: g, da: 'm1' }, { id: 'x2', tipo: 'persona', per: { id: 'cc', nome: 'Fondo comune' } }, { id: 'x3', tipo: 'persona', per: { id: P.CASSA, nome: 'Pia' } }, { ...nuovaSpesa('g5', 0, 'gg', 5, ['gg']), id: 'x4', pers: [g, { id: '<b>', nome: 'No' }] }] }));
  t('link breve: le persone viaggiano, i nomi vietati e gli id non validi no', eq(lk.prop.map(x => x.id), ['x1', 'x4']) && eq(lk.prop[1].pers, [g]), JSON.stringify(lk));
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
  const altra = { id: 'pz', c: 120, u: 120, stato: 'attesa', da: 'm1', tipo: 'elimina', rif: 's1' }, link = P.controllaProposte({ id: c.id, prop: [altra] });
  const u = P.unisci(c, link, true);
  t('proposte spente: quelle nuove restano fuori, quella già arrivata resta da decidere', u.pr.fuori === 1 && u.pr.nuove === 0 && P.inAttesa(u.c).length === 1 && P.inAttesa(u.c)[0].mov.desc === 'Gelati');
  const conto = clona(c); conto.prop.push(altra); t('proposte spente: fuori anche se viaggiano nel link "partecipa"', P.unisci(c, conto, true).pr.fuori === 1 && P.unisci(c, conto).pr.nuove === 1);
  const marta = contoRuoli(); marta.id = c.id; P.proponi(marta, { tipo: 'elimina', rif: 's2' }, 'm1', 95);
  const um = P.unisci(marta, c, true); t('proposte spente: chi partecipa lo riceve e tiene le sue', um.c.noprop === true && um.c.prop.length === 2 - (um.pr.fuori) && um.c.prop.some(p => p.rif === 's2'));
  const r = clona(c); delete r.noprop; r.uf.noprop = 200; t('proposte riaccese: vince la scelta più recente', !P.unisci(c, r).c.noprop && P.unisci(r, c).c.uf.noprop === 200 && !P.unisci(r, c).c.noprop && P.versione(c) === 3);
}
{ // ---- link rinnovati
  const c = contoRuoli(), v = c.id; P.proponi(c, gelati(), 'm1', 90); c.log.push({ id: 'l1', t: 5, a: 'Anna', x: 'ha creato il conto' }); const pre = clona(c); P.rinnova(c); const v2 = c.id; P.rinnova(c);
  t('rinnovo: identificativo nuovo, ricorda i vecchi, il resto passa', c.id !== v && eq(c.ex, [v, v2]) && eq(c.mov, pre.mov) && eq(c.prop, pre.prop) && eq(c.log, pre.log) && P.versione(c) === 3);
  const k = P.controlla(clona(c)); t('rinnovo: i vecchi identificativi passano il controllo, quelli non validi no', eq(k.ex, [v, v2]) && P.controlla({ ...clona(c), ex: ['<x>', c.id, 3] }).ex === undefined);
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
console.log(`motore: ${ok} controlli passati, ${ko} falliti`);
process.exit(ko ? 1 : 0);
