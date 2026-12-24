// i telefoni delle prove parlano con il programma vero del servizio, che gira qui dentro con un archivio in memoria
exports.SERV = 'https://romana.nautargo.workers.dev';
exports.servizio = async () => {
  const s = (await import('../server/finto.mjs')).creaServizio();
  // st.giu: senza rete; st.persa(metodo): la richiesta arriva ma la risposta si perde; st.prima(metodo, url): qualcosa da fare prima di rispondere
  s.collega = async (cx, st = {}) => { st.corse = 0; st.log = [];
    await cx.route(exports.SERV + '/**', async (r) => { const q = r.request(), m = q.method(); if (m !== 'OPTIONS') st.log.push(m); if (st.giu) return r.abort(); st.corse++;
      try { await st.prima?.(m, q.url()); const a = await s.chiedi(q.url(), { method: m, headers: q.headers(), body: q.postData() ?? undefined }), corpo = await a.text(); if (st.persa?.(m)) return await r.abort(); await r.fulfill({ status: a.status, headers: Object.fromEntries(a.headers), body: corpo }); }
      catch (e) { if (!/closed|disposed/.test(e.message)) throw e; } finally { st.corse--; } }); return st; };
  return s;
};
// aspetta che un telefono abbia finito di aggiornarsi; subito: lo fa partire adesso
exports.allinea = async (p, st, subito = true) => {
  if (subito) await p.evaluate(() => { dispatchEvent(new Event('online')); });
  for (let i = 0, quieto = 0; i < 200 && quieto < 4; i++) { await p.waitForTimeout(25); quieto = st.corse ? 0 : quieto + 1; }
};
exports.rumore = (x) => /Failed to load resource|net::ERR/.test(x); // il browser segnala da sé le richieste andate male
