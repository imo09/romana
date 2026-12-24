// romana - servizio dei conti online (Cloudflare Worker + D1)
// Conserva conti già cifrati sul telefono: qui non arrivano mai né la chiave che li apre né nomi o importi.
// Le chiavi di accesso arrivano nell'intestazione Authorization e se ne conserva solo l'impronta.
const GIORNO = 864e5, SCADE = 730 * GIORNO; // un conto che nessuno apre da 24 mesi si cancella
const MAX_DATI = 500000, MAX_PROP = 20000, MAX_CASSETTA = 200, MAX_NUOVI = 500; // caratteri per conto e per proposta, proposte in attesa, conti nuovi al giorno
const MAX_FOTO = 420000, FOTO_CONTO = 100, FOTO_TUTTE = 1000; // caratteri per foto, foto per conto e in tutto: oltre, l'archivio servirebbe ai conti
const BCE = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Expose-Headers': 'retry-after', 'Access-Control-Max-Age': '86400' };
const rispondi = (stato, corpo, altre) => new Response(corpo === undefined ? null : JSON.stringify(corpo), { status: stato, headers: { ...CORS, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...(corpo !== undefined && { 'Content-Type': 'application/json' }), ...altre } });
class Errore extends Error { constructor(stato, nome, altre) { super(nome); Object.assign(this, { stato, nome, altre }); } }

const COD = /^[\w-]{22}$/, IMPRONTA = /^[0-9a-f]{64}$/, CIFRATO = /^[\w-]+$/, ID = /^[a-z0-9][\w-]{0,99}$/i;
const impronta = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
const uguali = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d; };
const cifrato = (s, max) => { if (typeof s !== 'string' || !CIFRATO.test(s)) throw new Errore(400, 'richiesta'); if (s.length > max) throw new Errore(413, 'grande'); return s; };
async function corpo(req) {
  if (+req.headers.get('content-length') > MAX_DATI + 50000) throw new Errore(413, 'grande');
  const t = await req.text(); if (t.length > MAX_DATI + 50000) throw new Errore(413, 'grande');
  let x; try { x = JSON.parse(t); } catch { } if (!x || typeof x !== 'object') throw new Errore(400, 'richiesta'); return x;
}
async function limita(freno, chiave) { if (freno && !(await freno.limit({ key: chiave })).success) throw new Errore(429, 'troppe', { 'Retry-After': '60' }); }

// il conto senza il contenuto, e il ruolo di chi chiede: 'm' modifica, 'p' partecipa
async function entra(db, cod, req) {
  const k = (req.headers.get('authorization') || '').match(/^Bearer ([\w-]{20,64})$/);
  if (!k) throw new Errore(401, 'chiave');
  const c = await db.prepare('SELECT ver, np, hm, hp, visto FROM conti WHERE cod = ?').bind(cod).first();
  if (!c) throw new Errore(404, 'assente');
  const h = await impronta(k[1]), ruolo = uguali(h, c.hm) ? 'm' : uguali(h, c.hp) ? 'p' : '';
  if (!ruolo) throw new Errore(401, 'chiave');
  return { ...c, ruolo };
}
const soloModifica = (c) => { if (c.ruolo !== 'm') throw new Errore(403, 'ruolo'); };

// la versione parte dall'ora: un conto tolto e rimesso non può mai sembrare quello di prima a chi era rimasto indietro
async function nuovo(db, x, ora) {
  if (!COD.test(x.cod) || !IMPRONTA.test(x.hm) || !IMPRONTA.test(x.hp) || x.hm === x.hp) throw new Errore(400, 'richiesta');
  cifrato(x.dati, MAX_DATI);
  if ((await db.prepare('SELECT count(*) AS n FROM conti WHERE creato > ?').bind(ora - GIORNO).first()).n >= MAX_NUOVI) throw new Errore(429, 'troppe', { 'Retry-After': '3600' });
  // un conto tolto lo rimette online solo chi aveva la chiave di modifica valida in quel momento, non chi ne ha una vecchia o solo "partecipa"
  const r = (await db.batch([
    db.prepare('INSERT INTO conti (cod, ver, dati, hm, hp, np, creato, visto) SELECT ?1, ?2, ?3, ?4, ?5, 0, ?2, ?2 WHERE NOT EXISTS (SELECT 1 FROM tolti WHERE cod = ?1 AND hm <> ?4) ON CONFLICT (cod) DO NOTHING').bind(x.cod, ora, x.dati, x.hm, x.hp),
    db.prepare('DELETE FROM tolti WHERE cod = ?1 AND hm = ?2').bind(x.cod, x.hm)]))[0];
  if (r.meta.changes) return rispondi(201, { ver: ora });
  // c'è già: se la chiave è la stessa, la risposta di prima si era persa per strada
  const c = await db.prepare('SELECT hm FROM conti WHERE cod = ?').bind(x.cod).first();
  if (c && uguali(c.hm, x.hm)) return rispondi(200, { ver: 0 });
  throw new Errore(409, 'esiste');
}
async function leggi(db, cod, c, q, ora, dopo) {
  if (ora - c.visto > GIORNO) dopo(db.prepare('UPDATE conti SET visto = ? WHERE cod = ?').bind(ora, cod).run());
  if (+q.get('ver') === c.ver && (c.ruolo === 'p' || +q.get('np') === c.np)) return rispondi(204);
  if (c.ruolo === 'p') { const x = await db.prepare('SELECT ver, dati FROM conti WHERE cod = ?').bind(cod).first(); if (!x) throw new Errore(404, 'assente'); return rispondi(200, x); }
  const [a, b] = await db.batch([db.prepare('SELECT ver, np, dati FROM conti WHERE cod = ?').bind(cod), db.prepare('SELECT id, n, dati FROM prop WHERE cod = ? ORDER BY n').bind(cod)]);
  if (!a.results[0]) throw new Errore(404, 'assente');
  return rispondi(200, { ...a.results[0], prop: b.results });
}
// si salva solo partendo dall'ultima versione; insieme escono dalla cassetta le proposte già accolte e, se serve, cambiano le chiavi
async function salva(db, cod, c, x, ora) {
  soloModifica(c); cifrato(x.dati, MAX_DATI);
  const prese = Array.isArray(x.prese) ? x.prese : [], hm = x.hm || c.hm, hp = x.hp || c.hp;
  if (!Number.isInteger(x.ver) || prese.length > MAX_CASSETTA || !prese.every(p => Array.isArray(p) && ID.test(p[0]) && Number.isInteger(p[1])) || !IMPRONTA.test(hm) || !IMPRONTA.test(hp) || hm === hp) throw new Errore(400, 'richiesta');
  const r = (await db.batch([
    db.prepare("DELETE FROM prop WHERE cod = ?1 AND EXISTS (SELECT 1 FROM conti WHERE cod = ?1 AND ver = ?2 AND hm = ?3) AND EXISTS (SELECT 1 FROM json_each(?4) j WHERE json_extract(j.value, '$[0]') = prop.id AND json_extract(j.value, '$[1]') = prop.n)").bind(cod, x.ver, c.hm, JSON.stringify(prese)),
    db.prepare('UPDATE conti SET ver = ver + 1, dati = ?1, hm = ?2, hp = ?3, visto = ?4 WHERE cod = ?5 AND ver = ?6 AND hm = ?7').bind(x.dati, hm, hp, ora, cod, x.ver, c.hm)]))[1];
  if (!r.meta.changes) throw new Errore(409, 'versione');
  return rispondi(200, { ver: x.ver + 1 });
}
async function proponi(db, cod, id, x) {
  if (!ID.test(id)) throw new Errore(400, 'richiesta');
  cifrato(x.dati, MAX_PROP);
  const r = (await db.batch([db.prepare('UPDATE conti SET np = np + 1 WHERE cod = ?').bind(cod),
    db.prepare('INSERT INTO prop (cod, id, n, dati) SELECT cod, ?1, np, ?2 FROM conti WHERE cod = ?3 AND ((SELECT count(*) FROM prop WHERE cod = ?3) < ?4 OR EXISTS (SELECT 1 FROM prop WHERE cod = ?3 AND id = ?1)) ON CONFLICT (cod, id) DO UPDATE SET n = excluded.n, dati = excluded.dati').bind(id, x.dati, cod, MAX_CASSETTA)]))[1];
  if (!r.meta.changes) throw new Errore(429, 'piena', { 'Retry-After': '60' }); // si svuota appena passa chi modifica
  return rispondi(204);
}
async function togli(db, cod, c, ora) {
  soloModifica(c);
  await db.batch([db.prepare('DELETE FROM prop WHERE cod = ?').bind(cod), db.prepare('DELETE FROM foto WHERE cod = ?').bind(cod),
    db.prepare('INSERT INTO tolti (cod, hm, t) SELECT cod, hm, ?1 FROM conti WHERE cod = ?2 AND hm = ?3 ON CONFLICT (cod) DO UPDATE SET hm = excluded.hm, t = excluded.t').bind(ora, cod, c.hm), db.prepare('DELETE FROM conti WHERE cod = ? AND hm = ?').bind(cod, c.hm)]);
  return rispondi(204);
}
// foto degli scontrini: chi partecipa può aggiungerne, nessuno può sostituirne una, solo chi modifica le toglie
async function elencoFoto(db, cod) { return rispondi(200, { f: (await db.prepare('SELECT id FROM foto WHERE cod = ?').bind(cod).all()).results.map(x => x.id) }); }
async function foto(db, cod, c, id, req) {
  if (!ID.test(id)) throw new Errore(400, 'richiesta');
  if (req.method === 'GET') { const x = await db.prepare('SELECT dati FROM foto WHERE cod = ? AND id = ?').bind(cod, id).first(); if (!x) throw new Errore(404, 'foto'); return rispondi(200, x); }
  if (req.method === 'DELETE') { soloModifica(c); await db.prepare('DELETE FROM foto WHERE cod = ? AND id = ?').bind(cod, id).run(); return rispondi(204); }
  const { dati } = await corpo(req); cifrato(dati, MAX_FOTO);
  const k = await db.prepare('SELECT count(*) AS n, sum(cod = ?1) AS sue, sum(cod = ?1 AND id = ?2) AS mia FROM foto').bind(cod, id).first();
  if (!k.mia && (k.sue >= FOTO_CONTO || k.n >= FOTO_TUTTE)) throw new Errore(507, 'pieno');
  await db.prepare('INSERT INTO foto (cod, id, dati) VALUES (?, ?, ?) ON CONFLICT (cod, id) DO NOTHING').bind(cod, id, dati).run();
  return rispondi(204);
}

// cambi: il servizio li legge dalla Banca centrale europea, il telefono parla solo con il servizio
function leggiBCE(xml) {
  const data = (xml.match(/time=['"](\d{4}-\d\d-\d\d)['"]/) || [])[1], x = {};
  for (const [, v, n] of xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"](\d+(?:\.\d+)?)['"]/g)) if (+n > 0) x[v] = +n;
  return data && x.USD ? { data, x } : null;
}
async function aggiornaCambi(db, ora) {
  await db.prepare("INSERT INTO cambi (k, data, x, t) VALUES (1, '', '{}', ?1) ON CONFLICT (k) DO UPDATE SET t = ?1").bind(ora).run(); // prima il tentativo: se la fonte non risponde non si insiste
  const r = await fetch(BCE, { signal: AbortSignal.timeout(8000) }), n = r.ok && leggiBCE(await r.text());
  if (n) await db.prepare('UPDATE cambi SET data = ?, x = ? WHERE k = 1').bind(n.data, JSON.stringify(n.x)).run();
}
async function cambi(db, ora) {
  const leggi = () => db.prepare('SELECT data, x, t FROM cambi WHERE k = 1').first();
  let c = await leggi();
  if (!c || ora - c.t > (c.data ? 1.1 * GIORNO : 6e5)) { try { await aggiornaCambi(db, ora); } catch (e) { console.error(e); } c = await leggi(); }
  if (!c || !c.data) throw new Errore(503, 'servizio');
  return rispondi(200, { data: c.data, base: 'EUR', x: JSON.parse(c.x) }, { 'Cache-Control': 'public, max-age=3600' });
}

async function smista(req, env, dopo) {
  if (req.method === 'OPTIONS') return rispondi(204);
  const u = new URL(req.url), p = u.pathname.split('/').slice(1), db = env.DB, ora = Date.now(), m = req.method, ip = req.headers.get('cf-connecting-ip') || '-';
  await limita(env.FRENO, ip);
  if (p[0] === 'cambi' && p.length === 1 && m === 'GET') return cambi(db, ora);
  if (p[0] !== 'c' || p.length > 4) throw new Errore(404, 'strada');
  if (p.length === 1 && m === 'POST') { await limita(env.FRENO_NUOVI, ip); return nuovo(db, await corpo(req), ora); }
  const cod = p[1]; if (!cod || !COD.test(cod)) throw new Errore(404, 'strada');
  const c = await entra(db, cod, req);
  if (p.length === 2 && m === 'GET') return leggi(db, cod, c, u.searchParams, ora, dopo);
  if (p.length === 2 && m === 'PUT') return salva(db, cod, c, await corpo(req), ora);
  if (p.length === 2 && m === 'DELETE') return togli(db, cod, c, ora);
  if (p.length === 4 && p[2] === 'p' && m === 'PUT') return proponi(db, cod, p[3], await corpo(req));
  if (p.length === 3 && p[2] === 'f' && m === 'GET') return elencoFoto(db, cod);
  if (p.length === 4 && p[2] === 'f' && m === 'PUT') await limita(env.FRENO_FOTO, ip);
  if (p.length === 4 && p[2] === 'f' && ['GET', 'PUT', 'DELETE'].includes(m)) return foto(db, cod, c, p[3], req);
  throw new Errore(404, 'strada');
}

export default {
  async fetch(req, env, ctx) {
    try { return await smista(req, env, (x) => ctx.waitUntil(x)); }
    catch (e) { if (e instanceof Errore) return rispondi(e.stato, { err: e.nome }, e.altre); console.error(e); return rispondi(503, { err: 'servizio' }); }
  },
  async scheduled(ev, env) { // una volta al giorno
    const ora = Date.now(), t = ora - SCADE, suoi = (dove) => env.DB.prepare('DELETE FROM ' + dove + ' WHERE cod IN (SELECT cod FROM conti WHERE visto < ?)').bind(t);
    await env.DB.batch([suoi('prop'), suoi('foto'), env.DB.prepare('INSERT INTO tolti (cod, hm, t) SELECT cod, hm, ?1 FROM conti WHERE visto < ?2 ON CONFLICT (cod) DO UPDATE SET hm = excluded.hm, t = excluded.t').bind(ora, t), env.DB.prepare('DELETE FROM conti WHERE visto < ?').bind(t), env.DB.prepare('DELETE FROM tolti WHERE t < ?').bind(t)]);
    await aggiornaCambi(env.DB, ora);
  }
};
