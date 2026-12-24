// Cloudflare simulato in locale: lo stesso programma del servizio, con un archivio in memoria
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import servizio from './servizio.js';
export function creaServizio() {
  const q = new DatabaseSync(':memory:'); q.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const fai = (s, a) => { // ?1 ?2 sono numerati: node:sqlite li vuole per nome
    const n = /\?\d/.test(s), st = q.prepare(n ? s.replace(/\?(\d)/g, ':p$1') : s), arg = n ? [Object.fromEntries(a.map((v, i) => ['p' + (i + 1), v]))] : a;
    if (/^\s*SELECT/i.test(s)) return { results: st.all(...arg).map(r => ({ ...r })), meta: { changes: 0 } };
    return { results: [], meta: { changes: Number(st.run(...arg).changes) } };
  };
  const stmt = (s, a = []) => ({ s, a, bind: (...b) => stmt(s, b), first: async () => fai(s, a).results[0] ?? null, run: async () => fai(s, a), all: async () => fai(s, a) });
  const DB = { prepare: (s) => stmt(s), batch: async (L) => { q.exec('BEGIN'); try { const r = L.map(x => fai(x.s, x.a)); q.exec('COMMIT'); return r; } catch (e) { q.exec('ROLLBACK'); throw e; } } };
  const env = { DB }, attesa = [];
  return { q, env, chiedi: async (url, init) => { const r = await servizio.fetch(new Request(url, init), env, { waitUntil: (p) => attesa.push(p) }); await Promise.all(attesa.splice(0)); return r; }, giornaliero: () => servizio.scheduled({}, env) };
}
