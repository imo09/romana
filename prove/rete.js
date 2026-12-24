// i telefoni delle prove parlano con il programma vero del servizio, che gira qui dentro con un archivio in memoria
exports.SERV = 'https://romana.nautargo.workers.dev';
// ogni telefono delle prove parte senza rete verso il servizio vero: ci si arriva solo con collega(), che usa quello in memoria
exports.isola = (br) => {
  const cx0 = br.newContext.bind(br), chiudi = async (cx) => { await cx.route(exports.SERV + '/**', r => r.abort()); return cx; };
  br.newContext = async (o) => chiudi(await cx0(o)); br.newPage = async (o) => (await br.newContext(o)).newPage(); return br;
};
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
// mette nel servizio un contenuto qualsiasi, cifrato come farebbe l'app, e dà il link: serve per i contenuti ostili
exports.metti = async (s, contenuto, m = 'm') => {
  const { webcrypto: W } = require('crypto'), caso = (n) => Buffer.from(W.getRandomValues(new Uint8Array(n))).toString('base64url'), r = { cod: caso(16), kc: caso(32), km: caso(16), kp: caso(16) }, im = async (k) => Buffer.from(await W.subtle.digest('SHA-256', Buffer.from(k))).toString('hex');
  const iv = W.getRandomValues(new Uint8Array(12)), k = await W.subtle.importKey('raw', Buffer.from(r.kc, 'base64url'), 'AES-GCM', false, ['encrypt']);
  const dati = Buffer.concat([iv, Buffer.from(await W.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: Buffer.from(r.cod) }, k, Buffer.concat([Buffer.from([0]), Buffer.from(JSON.stringify(contenuto(r)))])))]).toString('base64url');
  const a = await s.chiedi(exports.SERV + '/c', { method: 'POST', headers: { authorization: 'Bearer ' + r.km, 'content-type': 'application/json' }, body: JSON.stringify({ cod: r.cod, dati, hm: await im(r.km), hp: await im(r.kp) }) });
  if (!a.ok) throw new Error('metti: ' + a.status + ' ' + await a.text()); return `#${m}=${r.cod}.${r.kc}.${r['k' + m]}`;
};
