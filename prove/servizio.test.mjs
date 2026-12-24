// prove del servizio: node prove/servizio.test.mjs
import { creaServizio } from '../server/finto.mjs';
import { createHash, randomBytes } from 'node:crypto';
let ok = 0, no = 0; const t = (n, x) => { x ? ok++ : (no++, console.log('NO', n)); };
const b = (n) => randomBytes(n).toString('base64url'), H = (s) => createHash('sha256').update(s).digest('hex');
const s = creaServizio(), U = 'https://s.test';
const f = async (m, p, k, x, sv = s) => { const r = await sv.chiedi(U + p, { method: m, headers: { ...(k && { authorization: 'Bearer ' + k }), 'content-type': 'application/json' }, body: x === undefined ? undefined : typeof x === 'string' ? x : JSON.stringify(x) }); const y = await r.text(); return { s: r.status, h: r.headers, ...(y ? JSON.parse(y) : {}) }; };
const nuovo = async (dati = 'AAAA', sv) => { const c = { cod: b(16), km: b(16), kp: b(16) }; c.r = await f('POST', '/c', '', { cod: c.cod, dati, hm: H(c.km), hp: H(c.kp) }, sv); return c; };

const c = await nuovo(), P = '/c/' + c.cod;
t('nasce: la versione parte dall\'ora', c.r.s === 201 && Math.abs(c.r.ver - Date.now()) < 5000);
s.q.prepare('UPDATE conti SET ver = 1 WHERE cod = ?').run(c.cod); // più comoda da contare
let r = await f('OPTIONS', P); t('preflight', r.s === 204 && r.h.get('access-control-allow-origin') === '*' && /PUT/.test(r.h.get('access-control-allow-methods')));
t('stessa richiesta due volte', (r = await f('POST', '/c', '', { cod: c.cod, dati: 'BBBB', hm: H(c.km), hp: H(c.kp) })).s === 200 && r.ver === 0);
t('codice già preso da altri', (await f('POST', '/c', '', { cod: c.cod, dati: 'BBBB', hm: H('x'), hp: H('y') })).s === 409);
t('il contenuto non cambia con una nuova nascita', (r = await f('GET', P, c.km)).s === 200 && r.dati === 'AAAA' && r.ver === 1 && r.np === 0 && r.prop.length === 0);
t('fermo: risposta vuota', (await f('GET', P + '?ver=1&np=0', c.km)).s === 204);
t('chi partecipa legge', (r = await f('GET', P, c.kp)).s === 200 && r.dati === 'AAAA' && r.prop === undefined && r.np === undefined);
t('senza chiave', (await f('GET', P)).s === 401); t('chiave sbagliata', (await f('GET', P, b(16))).s === 401);
t('l\'impronta non vale come chiave', (await f('GET', P, H(c.km))).s === 401);
t('conto che non c\'è', (r = await f('GET', '/c/' + b(16), c.km)).s === 404 && r.err === 'assente');
t('salva', (r = await f('PUT', P, c.km, { ver: 1, dati: 'CCCC' })).s === 200 && r.ver === 2);
t('salva da una versione vecchia', (r = await f('PUT', P, c.km, { ver: 1, dati: 'DDDD' })).s === 409 && (await f('GET', P, c.km)).dati === 'CCCC');
t('chi partecipa non salva', (await f('PUT', P, c.kp, { ver: 2, dati: 'EEEE' })).s === 403);
t('chi partecipa non cambia le chiavi', (await f('PUT', P, c.kp, { ver: 2, dati: 'EEEE', hm: H('z') })).s === 403);
t('chi partecipa non elimina', (await f('DELETE', P, c.kp)).s === 403 && (r = await f('GET', P, c.km)).dati === 'CCCC' && r.ver === 2);
t('proposta', (await f('PUT', P + '/p/a1', c.kp, { dati: 'P1' })).s === 204 && (await f('PUT', P + '/p/a2', c.kp, { dati: 'P2' })).s === 204);
t('chi modifica la vede anche a versione ferma', (r = await f('GET', P + '?ver=2&np=0', c.km)).s === 200 && r.prop.length === 2 && r.np === 2 && r.prop[0].dati === 'P1');
t('chi partecipa no: per lui è fermo', (await f('GET', P + '?ver=2', c.kp)).s === 204);
await f('PUT', P + '/p/a1', c.kp, { dati: 'P1bis' }); // cambia dopo la lettura
t('escono solo le proposte lette', (await f('PUT', P, c.km, { ver: 2, dati: 'FFFF', prese: r.prop.map(p => [p.id, p.n]) })).ver === 3 && (r = await f('GET', P, c.km)).prop.length === 1 && r.prop[0].dati === 'P1bis');
t('un salvataggio respinto non svuota la cassetta', (await f('PUT', P, c.km, { ver: 1, dati: 'GGGG', prese: [['a1', r.prop[0].n]] })).s === 409 && (await f('GET', P, c.km)).prop.length === 1);
// due salvataggi insieme dalla stessa versione: uno solo passa
const due = await Promise.all(['X1', 'X2'].map(d => f('PUT', P, c.km, { ver: 3, dati: d }))); t('due insieme: uno passa', due.map(x => x.s).sort().join() === '200,409');
// chiavi
const kp2 = b(16), km2 = b(16);
t('chiave partecipa nuova', (await f('PUT', P, c.km, { ver: 4, dati: 'HHHH', hp: H(kp2) })).ver === 5 && (await f('GET', P, c.kp)).s === 401 && (await f('GET', P, kp2)).dati === 'HHHH' && (await f('PUT', P + '/p/z', c.kp, { dati: 'P' })).s === 401);
t('chiave modifica nuova', (await f('PUT', P, c.km, { ver: 5, dati: 'IIII', hm: H(km2) })).ver === 6 && (await f('PUT', P, c.km, { ver: 6, dati: 'NO' })).s === 401 && (await f('GET', P, km2)).dati === 'IIII');
t('le due chiavi non possono coincidere', (await f('PUT', P, km2, { ver: 6, dati: 'II', hm: H(kp2) })).s === 400);
// richieste guaste e limiti
for (const [n, x, st] of [['niente json', 'ciao', 400], ['json nullo', 'null', 400], ['dati non cifrati', { ver: 6, dati: '<b>' }, 400], ['dati vuoti', { ver: 6, dati: '' }, 400], ['versione strana', { ver: '6', dati: 'A' }, 400], ['prese strane', { ver: 6, dati: 'A', prese: [['a', 'b']] }, 400], ['impronta strana', { ver: 6, dati: 'A', hp: 'x' }, 400], ['troppo grande', { ver: 6, dati: 'A'.repeat(500001) }, 413], ['enorme', { ver: 6, dati: 'A'.repeat(900000) }, 413]]) t(n, (await f('PUT', P, km2, x)).s === st);
t('grande ma ammesso', (await f('PUT', P, km2, { ver: 6, dati: 'A'.repeat(500000) })).ver === 7);
t('proposta troppo grande', (await f('PUT', P + '/p/g', kp2, { dati: 'A'.repeat(20001) })).s === 413);
t('id di proposta strano', (await f('PUT', P + '/p/%20', kp2, { dati: 'A' })).s === 400);
for (const p of ['/', '/x', '/cambi/x', '/c', '/c/corto', P + '/x', P + '/p', P + '/p/a/b']) t('strada ' + p, (await f('GET', p, km2)).s === 404);
const d = await nuovo(); for (let i = 0; i < 200; i++) await f('PUT', `/c/${d.cod}/p/i${i}`, d.kp, { dati: 'A' });
t('cassetta piena', (await f('PUT', `/c/${d.cod}/p/i200`, d.kp, { dati: 'A' })).err === 'piena' && (await f('PUT', `/c/${d.cod}/p/i7`, d.kp, { dati: 'B' })).s === 204);
t('nascita guasta', (await f('POST', '/c', '', { cod: 'corto', dati: 'A', hm: H('a'), hp: H('b') })).s === 400 && (await f('POST', '/c', '', { cod: b(16), dati: 'A', hm: H('a'), hp: H('a') })).s === 400);
// foto
t('foto di chi partecipa', (await f('PUT', P + '/f/f1', kp2, { dati: 'FOTO' })).s === 204 && (await f('GET', P + '/f/f1', km2)).dati === 'FOTO');
t('elenco dei codici delle foto', (await f('GET', P + '/f', kp2)).f.join() === 'f1' && (await f('GET', P + '/f')).s === 401 && (await f('GET', `/c/${d.cod}/f`, d.km)).f.length === 0 && (await f('PUT', P + '/f', km2, { dati: 'A' })).s === 404);
t('una foto non si sostituisce', (await f('PUT', P + '/f/f1', kp2, { dati: 'ALTRA' })).s === 204 && (await f('GET', P + '/f/f1', kp2)).dati === 'FOTO');
t('foto senza chiave', (await f('GET', P + '/f/f1')).s === 401 && (await f('GET', `/c/${d.cod}/f/f1`, d.km)).s === 404);
t('la toglie solo chi modifica', (await f('DELETE', P + '/f/f1', kp2)).s === 403 && (await f('DELETE', P + '/f/f1', km2)).s === 204 && (await f('GET', P + '/f/f1', km2)).s === 404);
t('foto troppo grande', (await f('PUT', P + '/f/f2', km2, { dati: 'A'.repeat(420001) })).s === 413);
for (let i = 0; i < 100; i++) await f('PUT', `/c/${d.cod}/f/f${i}`, d.kp, { dati: 'A' });
t('troppe foto in un conto', (await f('PUT', `/c/${d.cod}/f/f100`, d.km, { dati: 'A' })).s === 507 && (await f('PUT', P + '/f/f3', km2, { dati: 'A' })).s === 204);
// cambi
const vera = globalThis.fetch, XML = "<Cube time='2026-12-23'><Cube currency='USD' rate='1.0834'/><Cube currency='GBP' rate='0.83'/><Cube currency='JPY' rate='163.5'/></Cube>"; let giri = 0;
globalThis.fetch = async () => { giri++; throw new Error('giù'); }; const c1 = console.error; console.error = () => { };
t('cambi: fonte che non risponde', (await f('GET', '/cambi')).s === 503 && (await f('GET', '/cambi')).s === 503 && giri === 1);
s.q.exec('UPDATE cambi SET t = 0'); globalThis.fetch = async () => { giri++; return new Response(XML); };
t('cambi', (r = await f('GET', '/cambi')).s === 200 && r.data === '2026-12-23' && r.base === 'EUR' && r.x.USD === 1.0834 && r.x.JPY === 163.5 && (await f('GET', '/cambi')).s === 200 && giri === 2);
s.q.exec('UPDATE cambi SET t = 0'); globalThis.fetch = async () => new Response('<html>'); t('cambi: risposta strana, restano gli ultimi', (await f('GET', '/cambi')).x.USD === 1.0834); console.error = c1; globalThis.fetch = async () => new Response(XML);
// frequenza, conti fermi, guasto dell'archivio
s.env.FRENO = { limit: async () => ({ success: false }) }; r = await f('GET', P, km2); t('troppe richieste', r.s === 429 && r.h.get('retry-after') === '60'); delete s.env.FRENO;
s.env.FRENO_NUOVI = { limit: async () => ({ success: false }) }; t('troppi conti nuovi', (await nuovo()).r.s === 429 && (await f('GET', P, km2)).s === 200); delete s.env.FRENO_NUOVI;
s.env.FRENO_FOTO = { limit: async () => ({ success: false }) }; t('troppe foto insieme', (await f('PUT', P + '/f/f9', km2, { dati: 'A' })).s === 429 && (await f('GET', P + '/f', km2)).s === 200); delete s.env.FRENO_FOTO;
const gg = (n) => Date.now() - n * 864e5;
s.q.prepare('UPDATE conti SET visto = ? WHERE cod = ?').run(gg(731), d.cod); s.q.prepare('UPDATE conti SET visto = ? WHERE cod = ?').run(gg(700), c.cod);
await s.giornaliero(); t('scade dopo 24 mesi', (await f('GET', '/c/' + d.cod, d.km)).s === 404 && !s.q.prepare('SELECT count(*) n FROM prop WHERE cod = ?').get(d.cod).n && !s.q.prepare('SELECT count(*) n FROM foto WHERE cod = ?').get(d.cod).n);
t('aprire lo tiene vivo', (await f('GET', P + '?ver=7&np=' + s.q.prepare('SELECT np FROM conti WHERE cod = ?').get(c.cod).np, km2)).s === 204 && s.q.prepare('SELECT visto FROM conti WHERE cod = ?').get(c.cod).visto > gg(1));
t('elimina', (await f('DELETE', P, km2)).s === 204 && (await f('GET', P, km2)).s === 404 && !s.q.prepare('SELECT count(*) n FROM prop').get().n && !s.q.prepare('SELECT count(*) n FROM foto').get().n);
const torna = (k, p) => f('POST', '/c', '', { cod: c.cod, dati: 'ZZ', hm: H(k), hp: H(p) });
t('non lo rimette chi ha una chiave vecchia, o solo "partecipa"', (await torna(c.km, c.kp)).s === 409 && (await torna(b(16), kp2)).s === 409 && (await f('GET', P, kp2)).s === 404);
t('torna con lo stesso codice, da una versione più alta', (r = await torna(km2, kp2)).s === 201 && r.ver > 7 && (await f('GET', P + '?ver=7&np=0', km2)).dati === 'ZZ' && !s.q.prepare('SELECT count(*) n FROM tolti WHERE cod = ?').get(c.cod).n);
t('anche dopo la scadenza lo rimette solo chi modificava', (await f('POST', '/c', '', { cod: d.cod, dati: 'ZZ', hm: H('altri'), hp: H(d.kp) })).s === 409 && (await f('POST', '/c', '', { cod: d.cod, dati: 'ZZ', hm: H(d.km), hp: H(d.kp) })).s === 201);
const g = creaServizio(); g.env.DB.prepare = () => { throw new Error('giù'); }; const ce = console.error; console.error = () => { }; t('archivio guasto', (r = await nuovo('A', g)).r.s === 503 && r.r.err === 'servizio' && r.r.h.get('access-control-allow-origin') === '*'); console.error = ce;
const v = creaServizio(); v.q.exec("WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<500) INSERT INTO conti SELECT 'c'||i,1,'A','a','b',0," + Date.now() + ',0 FROM n'); t('tetto di conti nuovi al giorno', (await nuovo('A', v)).r.s === 429);
console.log(`${ok} controlli passati, ${no} falliti`); process.exit(no ? 1 : 0);
