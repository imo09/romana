// più telefoni senza schermo: motore e sincronizzazione veri, il servizio vero in memoria, anche con telefoni fermi alla 0.8.1 e alla 0.9.0.
// Qui si contano i salvataggi: un giro senza novità non deve scrivere niente
// uso: node --no-warnings prove/telefoni.test.mjs
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { creaServizio } from '../server/finto.mjs';
const leggi = (f) => readFileSync(new URL(f, import.meta.url), 'utf8'), APP = { nuova: leggi('../sorgente/motore.js') + '\n' + leggi('../sorgente/sincronizzazione.js'), vecchia: leggi('riferimento/motore-0.8.1.js') + '\n' + leggi('riferimento/sincronizzazione-0.8.1.js'), ieri: leggi('riferimento/motore-0.9.0.js') + '\n' + leggi('riferimento/sincronizzazione-0.9.0.js') };
let giorno = '2026-12-01'; // che giorno è per tutti i telefoni
let ok = 0, ko = 0; const t = (nome, cond, extra = '') => { if (cond) ok++; else { ko++; console.log('NO  ' + nome, extra); } };
const sv = creaServizio(); // il freno sulle richieste è di Cloudflare: qui non c'è
function telefono(ver = 'nuova') {
  const log = [], S = { conti: {}, me: {}, rete: {}, ro: {}, nov: {}, cestino: {}, tent: {}, salvi: {}, imp: {} };
  const g = { S, console, crypto, TextEncoder, TextDecoder, Blob, Response, CompressionStream, DecompressionStream, AbortSignal, btoa, atob, URLSearchParams, setTimeout: () => 0, clearTimeout() { }, document: { hidden: true }, location: { href: 'http://x/', hash: '', search: '' }, U: { vista: '', fogli: [] },
    aggiornaSchermo() { }, toast() { }, top() { }, salva() { }, render() { }, giroFoto() { }, giroF: () => ({}), apri() { }, ora: () => Date.now(), oggi: () => giorno, mostraConto() { }, A: {}, fetch: async (u, i) => { const r = await sv.chiedi(u, i); log.push(i.method); return r; } };
  g.window = g; vm.createContext(g); vm.runInContext(APP[ver] + '\nglobalThis.X = { P, sincro, mettiOnline, cifra, chiedi, aCaso, copiaDi, preparaDati };', g); const X = g.X;
  return { ...X, S, c: (id) => S.conti[id], r: (id) => S.rete[id], prop: (id, p) => (S.conti[id].prop || []).find(x => x.id === p),
    giro: async (id) => { const n = log.length; await X.sincro(id, true); return log.slice(n).filter(m => m === 'PUT').length; }, // quante scritture
    entra: (id, c, r) => { S.conti[id] = X.copiaDi(c); S.rete[id] = { ...r, ver: 0, np: 0, h: '' }; },
    mia: (id, p) => { const r = S.rete[id]; (r.mie = r.mie || {})[p] ??= 0; if (ver !== 'vecchia') { r.seg = r.seg || X.aCaso(16); r.sue = [...(r.sue || []), p]; } } };
}
async function nasce(A, B = [], M = []) {
  const c = A.P.nuovoConto('Casa', '€', ['Anna', 'Luca', 'Sara']); A.S.conti[c.id] = c; await A.mettiOnline(c); await A.giro(c.id); const { cod, kc, kp, km } = A.r(c.id);
  for (const b of B) b.entra(c.id, c, { cod, kc, kp, km }); for (const m of M) m.entra(c.id, c, { cod, kc, kp }); for (const x of [...B, ...M]) await x.giro(c.id); return c.id;
}
let n = 0; const spesa = (c, x = {}) => { const i = 'm' + ++n, T = Date.now(); return { tipo: 'nuova', mov: { id: i, c: T, u: T, tipo: 'spesa', imp: 1000, da: c.persone[0].id, desc: 'x', data: '2026-12-01', div: 'uguale', per: c.persone.map(p => p.id), quote: null, ...x } }; };
const manda = async (M, id, p, s, v = 4) => { const r = M.r(id); await M.chiedi(r, 'PUT', '/p/' + p.id, { dati: await M.cifra(r, { v, p, ...(s && { s }) }, r.cod + '/' + p.id) }); }; // come può fare un'app manomessa
const grezza = (c, id, x) => ({ id, c: Date.now(), u: Date.now(), stato: 'attesa', da: c.persone[2].id, ...spesa(c, x) });
const cambia = (T, id, nome) => { const c = T.c(id); c.nome = nome; c.uf.nome = T.P.ultimaOra(c) + 1; };
const caso = (k) => Buffer.from(crypto.getRandomValues(new Uint8Array(k))).toString('hex'), gonfia = (p) => { p.mov.quote = Object.fromEntries(Array.from({ length: 108 }, () => ['a' + caso(49), 1])); return p; }; // grande e senza ripetizioni
const quieti = async (id, L, giri = 6) => { let tot = 0; for (let i = 0; i < giri; i++) { tot = 0; for (const x of L) tot += await x.giro(id); } return tot; }; // scritture dell'ultimo giro

for (const [nome, vA, vM] of [['tutti nuovi', 'nuova', 'nuova'], ['propone la 0.8.1', 'nuova', 'vecchia'], ['modifica la 0.8.1', 'vecchia', 'nuova']]) { // ---- proporre, cambiare, ritirare
  const A = telefono(vA), M = telefono(vM), id = await nasce(A, [], [M]), sara = M.c(id).persone[2].id, p = M.P.proponi(M.c(id), spesa(M.c(id)), sara, Date.now()); M.mia(id, p.id); await M.giro(id); await A.giro(id); await M.giro(id);
  t(`${nome}: la proposta arriva`, A.prop(id, p.id)?.stato === 'attesa'); const q = M.prop(id, p.id); q.mov.imp = 1500; q.u = M.P.ultimaOra(M.c(id)) + 1; await M.giro(id); await A.giro(id); t(`${nome}: chi l'ha fatta la cambia`, A.prop(id, p.id).mov.imp === 1500, A.prop(id, p.id));
  await M.giro(id); const z = M.prop(id, p.id); z.del = true; z.u++; await M.giro(id); await A.giro(id); t(`${nome}: e la ritira`, A.prop(id, p.id).del === true); t(`${nome}: poi silenzio`, await quieti(id, [M, A], 4) === 0);
}
{ // ---- ritirata prima che passi chi modifica
  const A = telefono(), M = telefono(), id = await nasce(A, [], [M]), p = M.P.proponi(M.c(id), spesa(M.c(id)), M.c(id).persone[2].id, Date.now()); M.mia(id, p.id); await M.giro(id); const q = M.prop(id, p.id); q.del = true; q.u++; await M.giro(id);
  t('ritirata prima dell\'arrivo: nessun rimando senza fine', await quieti(id, [A, M]) === 0 && !Object.keys(M.r(id).mie || {}).length, M.r(id).mie); t('e non compare', !A.prop(id, p.id));
}
{ // ---- insieme alla 0.8.1, con più proposte decise del tetto
  const A = telefono(), B = telefono('vecchia'), id = await nasce(A, [B]), b = B.c(id); b.prop = Array.from({ length: 600 }, (_, i) => ({ id: 'p' + i, c: 1000 + i, u: 1000 + i, tipo: 'elimina', stato: 'ok', nota: '', rif: 'x' + i, da: b.persone[0].id }));
  t('0.8.1 e 0.9.0 insieme: i salvataggi si fermano', await quieti(id, [B, A], 5) === 0, [A.c(id).prop.length, B.c(id).prop.length]); t('la nuova tiene le ultime 500', A.c(id).prop.length === 500);
  cambia(A, id, 'Nuovo nome'); await quieti(id, [A, B], 3); t('una modifica passa lo stesso, e poi silenzio', B.c(id).nome === 'Nuovo nome' && await quieti(id, [A, B], 2) === 0);
}
{ // ---- il segno resta anche se salva un telefono che non lo conosce
  const A = telefono(), B = telefono('vecchia'), M = telefono(), T = telefono(), id = await nasce(A, [B], [M, T]), p = M.P.proponi(M.c(id), spesa(M.c(id)), M.c(id).persone[2].id, Date.now()); M.mia(id, p.id); await M.giro(id); await A.giro(id); const fk = A.prop(id, p.id).fk;
  await B.giro(id); cambia(B, id, 'Da B'); await B.giro(id); await A.giro(id); t('dopo un salvataggio della 0.8.1 il segno è ancora lì', !!fk && A.prop(id, p.id).fk === fk && A.c(id).nome === 'Da B', A.prop(id, p.id)); t('senza salvataggi continui', await quieti(id, [B, A], 4) === 0);
  await manda(T, id, { ...A.prop(id, p.id), u: Date.now(), mov: { ...A.prop(id, p.id).mov, imp: 99900 } }, 'ladro'); await A.giro(id); t('e la proposta non si cambia da un altro telefono', A.prop(id, p.id).mov.imp === 1000);
  // il ritiro coperto da un altro prima che passi chi modifica: si rimanda da solo
  await M.giro(id); const q = M.prop(id, p.id); q.del = true; q.u++; await M.giro(id); await manda(T, id, { ...A.prop(id, p.id), u: Date.now() }, 'ladro'); await A.giro(id); await M.giro(id); await A.giro(id); t('ritiro coperto da un altro: alla fine vale', A.prop(id, p.id).del === true); t('ritiro: poi silenzio', await quieti(id, [M, A], 4) === 0);
}
{ // ---- avviso sul telefono diverso
  const A = telefono(), M = telefono(), id = await nasce(A, [], [M]), c = A.c(id), arriva = async (i, s) => { await manda(M, id, grezza(M.c(id), i), s); await A.giro(id); return A.P.estranea(A.c(id), A.prop(id, i)); };
  t('la prima di una persona: niente avviso', await arriva('vera', 'sara') === ''); t('due telefoni, nessuna ancora approvata: dubbio su tutte e due', await arriva('falsa', 'ladro') === 'dubbio' && A.P.estranea(c, A.prop(id, 'vera')) === 'dubbio'); A.P.decidi(c, 'vera', true, c.persone[0].id, '', Date.now());
  t('approvata la vera: due false con lo stesso segno si avvisano ancora', await arriva('falsa2', 'ladro') === 'altro' && A.P.estranea(c, A.prop(id, 'falsa')) === 'altro'); t('senza segno si avvisa', await arriva('falsa3') === 'altro'); t('la persona di sempre no', await arriva('vera2', 'sara') === '');
}
{ // ---- raffiche
  const A = telefono(), M = telefono(), id = await nasce(A, [], [M]), L = Array.from({ length: 60 }, (_, i) => grezza(M.c(id), 'g' + i)); for (const p of L) await manda(M, id, p, 'x'); await A.giro(id); t('sessanta piccole entrano', A.P.inAttesa(A.c(id)).length === 60);
  for (const p of L) { p.u = Date.now() + 1; await manda(M, id, gonfia(p), 'x'); } await new Promise(r => setTimeout(r, 5)); await A.giro(id); t('gonfiate dopo: il conto resta sotto il tetto', JSON.stringify(A.c(id).prop).length < 165000 && !A.r(id).st, [JSON.stringify(A.c(id).prop).length, A.r(id).st]); t('gonfiate: chi modifica non riscrive senza fine', await quieti(id, [A], 3) === 0);
  cambia(A, id, 'Ancora vivo'); await A.giro(id); await M.giro(id); t('e le modifiche partono ancora', M.c(id).nome === 'Ancora vivo'); A.P.rifiutaTutte(A.c(id), A.c(id).persone[0].id, A.P.ultimaOra(A.c(id)) + 1, 'x'); await quieti(id, [A], 3); const r = A.r(id); t('rifiutate tutte, la cassetta si svuota', sv.q.prepare('SELECT count(*) n FROM prop WHERE cod = ?').get(r.cod).n === 0 && !A.P.inAttesa(A.c(id)).length, [A.P.inAttesa(A.c(id)).map(p => [p.id, JSON.stringify(p).length]), sv.q.prepare('SELECT count(*) n FROM prop WHERE cod = ?').get(r.cod).n, A.c(id).prop.length]);
}
{ // ---- a proposte spente, poche ma enormi
  const A = telefono(), M = telefono(), id = await nasce(A, [], [M]), a = A.c(id); a.noprop = true; a.uf.noprop = A.P.ultimaOra(a) + 1; await A.giro(id); for (let i = 0; i < 39; i++) await manda(M, id, gonfia(grezza(M.c(id), 'e' + i)), 'x'); await A.giro(id);
  t('proposte spente: trentanove enormi non gonfiano il conto', JSON.stringify(A.c(id).prop).length < 102000, JSON.stringify(A.c(id).prop).length);
}
{ // ---- fatta ieri senza rete, arrivata a proposte spente in un conto pieno: esce subito, e non torna senza fine
  const A = telefono(), M = telefono(), id = await nasce(A, [], [M]), a = A.c(id), p = M.P.proponi(M.c(id), spesa(M.c(id)), M.c(id).persone[2].id, Date.now() - 864e5); M.mia(id, p.id); a.noprop = true; a.uf.noprop = A.P.ultimaOra(a) + 1; a.prop = Array.from({ length: 520 }, (_, i) => ({ id: 'q' + i, c: Date.now(), u: Date.now() + i, tipo: 'elimina', stato: 'no', nota: '', rif: 'x' + i, da: a.persone[0].id }));
  await A.giro(id); t('proposta vecchia in un conto pieno: si smette di rimandarla', await quieti(id, [M, A], 9) === 0);
}
{ // ---- cassetta riempita di proposte che nessuno sa leggere
  const A = telefono(), M = telefono(), id = await nasce(A, [], [M]), r = M.r(id); for (let i = 0; i < 200; i++) await M.chiedi(r, 'PUT', '/p/t' + i, { dati: await M.cifra(r, { v: 99 }, r.cod + '/t' + i) });
  await A.giro(id); const p = M.P.proponi(M.c(id), spesa(M.c(id)), M.c(id).persone[2].id, Date.now()); M.mia(id, p.id); await M.giro(id); await A.giro(id); t('cassetta tappata: una proposta buona passa', A.prop(id, p.id)?.stato === 'attesa', sv.q.prepare('SELECT count(*) n FROM prop WHERE cod = ?').get(r.cod).n);
}
// ---- ricorrenti che entrano da sole
const regola = (T, id, ogni = 1, x = {}) => { const c = T.c(id), u = T.P.ultimaOra(c) + 1, m = { id: 'nata' + ++n, c: u, u, tipo: 'spesa', imp: 2790, da: c.persone[0].id, desc: 'Internet', data: '2026-11-05', div: 'uguale', per: c.persone.map(p => p.id), quote: null, ...x }, r = T.P.regolaDa(m, ogni, giorno, u + 1); m.rc = r.id; c.mov.push(m); (c.ric = c.ric || []).push(r); return r; }, sole = (T, id) => T.c(id).mov.filter(m => m.id.startsWith('rc-'));
{ // due telefoni che modificano, nello stesso momento
  giorno = '2026-12-01'; const A = telefono(), B = telefono(), M = telefono(), id = await nasce(A, [B], [M]); const r = regola(A, id); await A.giro(id); await B.giro(id); await M.giro(id); t('ricorrenti: la regola arriva a tutti, e prima del giorno non entra nulla', B.c(id).ric[0].id === r.id && M.c(id).ric[0].id === r.id && !sole(A, id).length);
  giorno = '2026-12-05'; await M.giro(id); t('ricorrenti: chi partecipa non la inserisce', !sole(M, id).length); await Promise.all([A.giro(id), B.giro(id)]); await quieti(id, [A, B, M], 3);
  t('ricorrenti: due telefoni insieme, una spesa sola per tutti', [A, B, M].every(T => sole(T, id).length === 1 && T.c(id).log.filter(l => l.k === 'auto').length === 1) && A.P.forma(A.c(id)) === A.P.forma(B.c(id))); t('ricorrenti: poi silenzio', await quieti(id, [A, B, M], 3) === 0);
  t('ricorrenti: l\'avviso c\'è per tutti', [A, B, M].every(T => (T.S.nov[id] || []).includes(sole(T, id)[0].id)), [A, B, M].map(T => T.S.nov[id]));
  const m = sole(A, id)[0]; m.del = true; m.u = A.P.ultimaOra(A.c(id)) + 1; await A.giro(id); await quieti(id, [B, A, M], 3); t('ricorrenti: eliminata da uno, non torna da nessuno', [A, B, M].every(T => sole(T, id).every(m => m.del)));
  giorno = '2027-02-10'; await B.giro(id); await quieti(id, [A, B, M], 2); t('ricorrenti: dopo due mesi senza aprirla, entrano tutte e due con la loro data', JSON.stringify(sole(M, id).filter(m => !m.del).map(m => m.data)) === JSON.stringify(['2027-01-05', '2027-02-05']), sole(M, id).map(m => m.data));
  const q = B.c(id).ric[0]; q.ferma = true; q.u = B.P.ultimaOra(B.c(id)) + 1; await B.giro(id); giorno = '2027-03-10'; await quieti(id, [A, B, M], 3); t('ricorrenti: sospesa da uno, si ferma per tutti', [A, B, M].every(T => sole(T, id).length === 3));
}
{ // la regola cambia su un telefono mentre l'altro inserisce
  giorno = '2026-12-01'; const A = telefono(), B = telefono(), id = await nasce(A, [B]); regola(A, id); await A.giro(id); await B.giro(id); giorno = '2026-12-05'; const r = B.c(id).ric[0]; r.m.imp = 3500; r.u = B.P.ultimaOra(B.c(id)) + 1; await Promise.all([A.giro(id), B.giro(id)]); await quieti(id, [A, B], 3); t('ricorrenti: regola cambiata insieme, i due telefoni dicono lo stesso', A.P.forma(A.c(id)) === B.P.forma(B.c(id)) && sole(A, id).length === 1 && A.c(id).ric[0].m.imp === 3500 && await quieti(id, [A, B], 2) === 0, sole(A, id));
}
{ // con un telefono fermo alla 0.9.0
  giorno = '2026-12-01'; const A = telefono(), V = telefono('ieri'), W = telefono('ieri'), id = await nasce(A, [V], [W]); cambia(V, id, 'Da ieri'); const cv = V.c(id); cv.mov.push({ id: 'v1', c: 5, u: V.P.ultimaOra(cv) + 1, tipo: 'spesa', imp: 900, da: cv.persone[0].id, desc: 'Pane', data: '2026-12-01', div: 'uguale', per: cv.persone.map(p => p.id), quote: null }); await V.giro(id); await quieti(id, [A, V, W], 3); t('0.9.0 e 0.10.0 insieme: finché non serve la versione nuova lavorano insieme', A.c(id).nome === 'Da ieri' && !V.r(id).st && await quieti(id, [V, A, W], 3) === 0);
  const m = A.c(id).mov[0]; m.cp = { da: '2026-11', n: 2 }; m.u = A.P.ultimaOra(A.c(id)) + 1; await A.giro(id); await V.giro(id); cambia(V, id, 'Ancora ieri'); await V.giro(id); await A.giro(id); t('i mesi coperti sopravvivono a un salvataggio della 0.9.0', A.c(id).mov[0].cp?.n === 2 && A.c(id).nome === 'Ancora ieri' && !V.r(id).st);
  regola(A, id); await A.giro(id); const prima = JSON.stringify(V.c(id)); await V.giro(id); await W.giro(id); t('con una ricorrente la 0.9.0 si ferma e lo dice, senza toccare nulla', V.r(id).st === 'vecchia' && W.r(id).st === 'vecchia' && JSON.stringify(V.c(id)) === prima, [V.r(id).st, W.r(id).st]); cambia(V, id, 'Perso?'); await V.giro(id); await A.giro(id); t('e quello che scrive non rovina il conto online', A.c(id).ric.length === 1 && A.c(id).nome === 'Ancora ieri');
}
{ // proposta con i mesi coperti
  const A = telefono(), M = telefono(), id = await nasce(A, [], [M]), p = M.P.proponi(M.c(id), spesa(M.c(id), { cp: { da: '2026-11', n: 2 } }), M.c(id).persone[2].id, Date.now()); M.mia(id, p.id); await M.giro(id); await A.giro(id); A.P.decidi(A.c(id), p.id, true, A.c(id).persone[0].id, '', A.P.ultimaOra(A.c(id)) + 1); await quieti(id, [A, M], 3); t('proposta con i mesi coperti: approvata, arriva con i suoi mesi', M.c(id).mov[0]?.cp?.n === 2, M.c(id).mov);
}
console.log(`telefoni: ${ok} controlli passati, ${ko} falliti`); process.exit(ko ? 1 : 0);
