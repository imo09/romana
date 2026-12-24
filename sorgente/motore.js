// romana - motore: calcoli puri, nessun accesso al DOM
const P = (() => {
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const CASSA = 'cassa', VD = 6; // id fisso della Cassa: due telefoni che la accendono ne ottengono una sola. VD: versione dei dati che questa app conosce

  // ---------- importi (sempre in centesimi interi) ----------
  function parseImporto(s) {
    if (s == null) return NaN;
    s = String(s).trim().replace(/\s|€/g, '');
    if (!s) return NaN;
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    if (!/^\d+(\.\d{0,2})?$/.test(s)) return NaN;
    return Math.round(parseFloat(s) * 100);
  }
  function fmt(c) {
    const neg = c < 0; c = Math.abs(Math.round(c));
    const int = Math.floor(c / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + int + ',' + String(c % 100).padStart(2, '0');
  }
  const fmtV = (c, v) => fmt(c) + ' ' + (v || '€');

  // ---------- valute ----------
  // il conto ha una valuta sola: saldi e pareggio sono lì. Un movimento può averne un'altra (val): importo e parti
  // restano come sono stati scritti e si convertono con il cambio del conto, uno per valuta
  const VALUTE = ['€', 'USD', 'GBP', 'CHF']; // quelle pronte da scegliere
  const NOMI_VAL = { '€': '€ eur euro', USD: 'usd $ dollari dollaro', GBP: 'gbp £ sterline sterlina', CHF: 'chf franchi', JPY: 'jpy ¥ yen', DKK: 'dkk', SEK: 'sek', NOK: 'nok', PLN: 'pln zloty', CZK: 'czk', HUF: 'huf fiorini' }; // "corone" è ambiguo e resta fuori
  const SIGLE = new Map(Object.entries(NOMI_VAL).flatMap(([k, L]) => L.split(' ').map(x => [x, k])));
  // la stessa valuta scritta in modi diversi diventa una sigla sola: "eur" e "euro" sono €, "$" è USD
  const sigla = (v) => { const s = String(v ?? '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 8).trim(); return SIGLE.get(s.toLowerCase()) || (/^[a-z]{3}$/i.test(s) ? s.toUpperCase() : s); };
  const MAX_CAMBIO = 1e9, MAX_IMP = 1e11, MAX_DATI = 1e14; // oltre un miliardo è un errore di battitura; oltre il secondo i conti al centesimo non sarebbero più esatti
  const cambioOk = (x) => Number.isFinite(x) && x >= 1e-8 && x <= MAX_CAMBIO;
  // quante unità di v valgono una unità della valuta del conto (1 € = 1,08 USD); 0 se il conto non lo sa
  const cambioDi = (c, v) => !v || sigla(v) === sigla(c.valuta) ? 1 : c.cambi && Object.hasOwn(c.cambi, v) ? c.cambi[v].x : 0;
  const converti = (imp, x) => Math.min(MAX_DATI, Math.max(1, Math.round(imp / x)));
  const troppo = (imp, x) => imp > MAX_DATI || imp / (x || 1) > MAX_IMP; // quando si scrive un importo
  const ultimoCambio = (a, b) => (a.u || 0) - (b.u || 0) || a.x - b.x; // a pari ora vince il più alto, su ogni telefono
  const segnaCambio = (c, v, x, t) => { (c.cambi = c.cambi || {})[v] = { x, u: t }; };
  // un movimento con importo e parti nella valuta del conto. Si arrotonda una volta sola, sul totale: le parti dividono quello
  function nelConto(c, m) {
    const x = m.val ? cambioDi(c, m.val) : 1; if (x === 1 || !x) return m;
    const y = { ...m, imp: converti(m.imp, x) };
    if (m.div === 'importi' && m.quote) y.quote = quoteDi({ id: m.id, imp: y.imp, div: 'quote', per: Object.keys(m.quote).filter(k => m.quote[k]).sort(), pesi: m.quote });
    return y;
  }
  const valore = (c, m) => nelConto(c, m).imp;
  const originale = (c, m) => fmtV(m.imp, m.val || c.valuta); // com'è stato scritto, con la sua valuta
  // un cambio si scrive con la virgola: "1.085" può essere uno virgola zero o mille, quindi non si indovina
  function parseCambio(s) {
    s = String(s ?? '').replace(/\s/g, '');
    if (s.includes(',')) { if (!/^(\d+|\d{1,3}(\.\d{3})+),\d+$/.test(s)) return NaN; s = s.replace(/\./g, '').replace(',', '.'); }
    else if (/^[1-9]\d{0,2}(\.\d{3}){2,}$/.test(s)) s = s.replace(/\./g, '');
    else if (/^[1-9]\d{0,2}\.\d{3}$/.test(s) || !/^\d+(\.\d+)?$/.test(s)) return NaN;
    const x = Math.round(parseFloat(s) * 1e8) / 1e8;
    return cambioOk(x) ? x : NaN;
  }
  // cambio di riferimento: i tassi della Banca centrale europea sono rispetto all'euro, qui rispetto alla valuta del conto. Zero se manca
  const cambioBCE = (b, conto, v) => { const di = (k) => { k = sigla(k); return k === '€' ? 1 : b?.x && Object.hasOwn(b.x, k) ? +b.x[k] : 0; }, x = di(v) / di(conto); return cambioOk(x) ? +x.toPrecision(5) : 0; };
  function fmtCambio(x) { // da due a otto decimali, solo quelli che servono
    const [i, d] = x.toFixed(8).split('.');
    return i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + d.replace(/0+$/, '').padEnd(2, '0');
  }
  const testoCambio = (c, v, x) => `1 ${c.valuta} = ${fmtCambio(x)} ${v}`;
  const inverso = (c, v, x) => `1 ${v} = ${fmtCambio(Number((1 / x).toPrecision(5)))} ${c.valuta}`;
  // la valuta del conto non si cambia più quando ci sono dei cambi: sono scritti rispetto a quella
  const valutaFissa = (c) => Object.keys(c.cambi || {}).length > 0 || (c.prop || []).some(p => !p.del && p.stato === 'attesa' && p.mov && p.mov.val);

  // ---------- persone e movimenti attivi ----------
  const persone = (c) => c.persone.filter(p => !p.del && p.id !== CASSA); // la Cassa non è fra le persone
  const haCassa = (c) => c.persone.some(p => p.id === CASSA && !p.del);
  const movimenti = (c) => c.mov.filter(m => !m.del);
  const contati = (c) => movimenti(c).map(m => nelConto(c, m)); // gli stessi, con gli importi nella valuta del conto
  const perData = (a, b) => (a.data || '').localeCompare(b.data || '') || (a.c || 0) - (b.c || 0);
  const nomeDi = (c, id) => (c.persone.find(p => p.id === id) || (c.prop || []).find(p => p.tipo === 'persona' && p.per.id === id)?.per || { nome: '?' }).nome; // chi propone sé stesso ha un nome prima di entrare
  const usata = (c, pid) => [...movimenti(c), ...regole(c).map(r => r.m)].some(m => m.da === pid || (m.per || []).includes(pid) || (m.quote && m.quote[pid]));

  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  // parte di ciascuno in un movimento. Quote: resti più alti; a pari resto decide l'id del movimento,
  // così il risultato è lo stesso su ogni dispositivo. Uguale = tutte le quote a 1
  function quoteDi(m) {
    const out = {};
    if (m.div === 'importi' && m.quote) {
      for (const k in m.quote) if (m.quote[k]) out[k] = m.quote[k];
      return out;
    }
    const per = m.per || [], n = per.length; if (!n) return out;
    const peso = per.map(k => (m.div === 'quote' && m.pesi && m.pesi[k]) || 1);
    const tot = peso.reduce((a, b) => a + b, 0), off = hash(m.id || '') % n;
    let resto = m.imp;
    const r = per.map((k, i) => {
      const x = m.imp * peso[i], grande = x > Number.MAX_SAFE_INTEGER, X = grande && BigInt(m.imp) * BigInt(peso[i]);
      const base = grande ? Number(X / BigInt(tot)) : Math.floor(x / tot);
      out[k] = base; resto -= base;
      return { k, f: grande ? Number(X % BigInt(tot)) : x - base * tot, o: (i - off + n) % n };
    }).sort((a, b) => b.f - a.f || a.o - b.o);
    for (let i = 0; i < resto; i++) out[r[i].k]++;
    return out;
  }

  // la percentuale di ognuno, in centesimi di punto: fa sempre 100,00 e il centesimo che avanza va a chi lo prende nelle quote
  const percentuali = (m) => quoteDi({ id: m.id, imp: 10000, div: 'quote', per: m.per, pesi: m.pesi });

  function saldi(c) {
    const r = {};
    const riga = (id, nome) => r[id] = { id, nome, pagato: 0, quota: 0, versato: 0, ricevuto: 0, saldo: 0 };
    persone(c).forEach(p => riga(p.id, p.nome)); if (haCassa(c)) riga(CASSA, 'Cassa');
    const g = (id) => r[id] || riga(id, nomeDi(c, id));
    for (const m of contati(c)) {
      const q = quoteDi(m);
      if (m.tipo === 'versa') {
        g(m.da).versato += m.imp;
        for (const k in q) g(k).ricevuto += q[k];
      } else {
        g(m.da).pagato += m.imp;
        for (const k in q) g(k).quota += q[k];
      }
    }
    for (const k in r) { const x = r[k]; x.saldo = x.pagato + x.versato - x.quota - x.ricevuto; }
    return Object.values(r);
  }

  const totaleSpese = (c) => contati(c).filter(m => m.tipo !== 'versa').reduce((a, m) => a + m.imp, 0);

  // ---------- Cassa: un partecipante speciale, nessuna formula nuova ----------
  // in cassa = ricevuto meno pagato e reso; per ognuno: versato in cassa (al netto di quanto gli è stato reso),
  // la sua parte delle spese e il resto che gli spetta, cioè il suo saldo
  function cassa(c) {
    if (!haCassa(c)) return null;
    const sal = saldi(c), k = sal.find(s => s.id === CASSA), dato = {}, n = persone(c).length || 1, passo = c.arr || 1;
    for (const m of contati(c)) if (m.tipo === 'versa') {
      const q = quoteDi(m);
      if (m.da === CASSA) for (const id in q) dato[id] = (dato[id] || 0) - q[id];
      else if (q[CASSA]) dato[m.da] = (dato[m.da] || 0) + q[CASSA];
    }
    const dentro = k.ricevuto - k.pagato - k.versato;
    return { dentro, versato: k.ricevuto, speso: k.pagato, reso: k.versato, rosso: dentro < 0,
      ricarica: dentro < 0 ? Math.ceil(-dentro / n / passo) * passo : 0,
      tiene: persone(c).some(p => p.id === c.tiene) ? c.tiene : null,
      righe: sal.filter(s => s.id !== CASSA).map(s => ({ id: s.id, nome: s.nome, versato: dato[s.id] || 0, parte: s.quota, resto: s.saldo })) };
  }

  // gruppi più piccoli possibile che al loro interno vanno a zero: più gruppi, meno pagamenti.
  // Con n persone il minimo è n meno il numero di gruppi; si provano tutte le combinazioni, fino a 12 persone con un saldo
  const perId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  function gruppiPari(L) {
    const n = L.length;
    if (n < 4 || n > 12) return [L];
    const N = 1 << n, som = new Float64Array(N), dp = new Uint8Array(N);
    for (let m = 1; m < N; m++) som[m] = som[m & (m - 1)] + L[31 - Math.clz32(m & -m)].v;
    if (som[N - 1] !== 0) return [L];
    const meglio = (m) => { let bi = -1, best = -1; for (let i = 0; i < n; i++) if (m >> i & 1) { const x = dp[m ^ (1 << i)]; if (x > best) { best = x; bi = i; } } return [bi, best]; };
    for (let m = 1; m < N; m++) dp[m] = meglio(m)[1] + (som[m] === 0 ? 1 : 0);
    const out = []; let m = N - 1, ult = m;
    while (m) { m ^= 1 << meglio(m)[0]; if (som[m] === 0) { out.push(L.filter((_, i) => (ult ^ m) >> i & 1)); ult = m; } }
    return out;
  }

  // pagamenti per andare in pari: dentro ogni gruppo chi deve di più paga chi riceve di più.
  // A parità decide l'id, così il piano è lo stesso su ogni dispositivo
  function pareggio(sal, passo) {
    passo = passo || 1;
    const out = [], ord = (a, b) => b.v - a.v || perId(a, b);
    for (const g of gruppiPari(sal.filter(s => s.saldo).map(s => ({ id: s.id, v: s.saldo })).sort(perId))) {
      const cr = g.filter(x => x.v > 0).map(x => ({ ...x })), de = g.filter(x => x.v < 0).map(x => ({ id: x.id, v: -x.v }));
      while (cr.length && de.length) {
        cr.sort(ord); de.sort(ord);
        const a = cr[0], d = de[0], x = Math.min(a.v, d.v);
        out.push({ da: d.id, a: a.id, imp: x });
        a.v -= x; d.v -= x;
        if (!a.v) cr.shift(); if (!d.v) de.shift();
      }
    }
    out.sort((x, y) => y.imp - x.imp || perId({ id: x.da }, { id: y.da }) || perId({ id: x.a }, { id: y.a }));
    if (passo === 1) return out;
    return out.map(t => ({ ...t, esatto: t.imp, imp: Math.round(t.imp / passo) * passo })).filter(t => t.esatto * 2 > passo);
  }

  // pagamenti di pareggio già spuntati in questa chiusura
  const fatti = (c) => movimenti(c).filter(m => m.pg && (m.c || 0) >= (c.uf.stato || 0)).sort((a, b) => a.c - b.c);

  // pagamenti ancora da fare: il piano resta quello della chiusura, meno le spunte;
  // se nel frattempo i movimenti sono cambiati, si ricalcola dai saldi attuali
  function pagamenti(c) {
    const f = c.stato === 'chiuso' ? fatti(c) : [];
    const piano = pareggio(saldi({ ...c, mov: c.mov.filter(m => !f.includes(m)) }), c.arr);
    for (const m of f) {
      const i = piano.findIndex(t => t.da === m.da && t.a === m.per[0] && t.imp === m.imp);
      if (i < 0) return pareggio(saldi(c), c.arr);
      piano.splice(i, 1);
    }
    return piano;
  }

  // l'id dipende solo da chi, a chi, quanto e quando si è chiuso: due spunte uguali diventano una
  function movPagato(c, p, t, data) {
    const base = ['pg', p.da, p.a, p.imp, c.uf.stato || 0].join('-');
    let id = base, n = 1, m;
    while ((m = c.mov.find(x => x.id === id)) && !m.del) id = base + '-' + (++n);
    return { id, c: t, u: t, tipo: 'versa', imp: p.imp, da: p.da, per: [p.a], div: 'uguale', quote: null, desc: '', data, pg: true };
  }
  function spunta(c, p, t, data) {
    const y = movPagato(c, p, t, data), m = c.mov.find(x => x.id === y.id);
    if (m) { m.del = false; m.u = t; return m; }
    c.mov.push(y);
    return y;
  }
  // "ho pagato": chi partecipa segna un pagamento del pareggio, e resta in attesa di chi ha il link di modifica
  const pagato = (c, p, t, data) => ({ tipo: 'pagato', mov: movPagato(c, p, t, data) });
  const segnato = (c, p) => inAttesa(c).find(x => x.tipo === 'pagato' && x.mov.da === p.da && x.mov.per[0] === p.a && x.mov.imp === p.imp) || null;

  // movimenti che toccano una persona, con i suoi importi in ciascuno
  function estratto(c, id) {
    return movimenti(c).map(m => {
      const k = nelConto(c, m), q = quoteDi(k)[id] || 0, suo = m.da === id ? k.imp : 0, v = m.tipo === 'versa';
      return { m, pagato: v ? 0 : suo, parte: v ? 0 : q, versato: v ? suo : 0, ricevuto: v ? q : 0 };
    }).filter(r => r.pagato || r.parte || r.versato || r.ricevuto).sort((a, b) => perData(b.m, a.m));
  }

  // ---------- persone dopo un'unione ----------
  // Chi è stato tolto ma ha dei movimenti torna attivo. Due persone con lo stesso nome diventano una: resta quella
  // con l'id minore e i movimenti dell'altra passano a lei. Tutto dipende solo dai dati, non dall'ora del telefono:
  // ogni dispositivo arriva allo stesso risultato
  const chiaveNome = (n) => String(n ?? '').trim().toLowerCase();
  const VIETATI = ['cassa', 'fondo', 'comune', 'cassa comune', 'fondo comune', 'tutti']; // si confonderebbero con la Cassa o con "Tutti"
  const vietato = (n) => VIETATI.includes(piega(chiaveNome(n)).replace(/\s+/g, ' '));
  function canonica(c, id) {
    for (let n = 0; n < 20; n++) { const p = c.persone.find(x => x.id === id); if (!p || !p.in || p.in === id) break; id = p.in; }
    return id;
  }
  const tocca = (m, id) => m.da === id || (m.per || []).includes(id) || !!(m.quote && m.quote[id]);
  function sposta(m, alias) {
    const k = (id) => alias.get(id) || id; let mosso = false;
    if (alias.has(m.da)) { m.da = k(m.da); mosso = true; }
    if ((m.per || []).some(id => alias.has(id))) { m.per = [...new Set(m.per.map(k))]; mosso = true; }
    for (const campo of ['quote', 'pesi']) {
      const o = m[campo]; if (!o || !Object.keys(o).some(id => alias.has(id))) continue;
      const n = {}; for (const id in o) { const j = k(id); n[j] = campo === 'quote' ? (n[j] || 0) + o[id] : Math.max(n[j] || 0, o[id]); }
      m[campo] = n; mosso = true;
    }
    return mosso;
  }
  function sistema(c) {
    const uniti = [], tornati = [], voci = [];
    const voce = (id, t, k, v) => { if (!c.log.some(l => l.id === id) && !voci.some(l => l.id === id)) voci.push({ id, t, a: 'romana', x: frase(k, v), k, v }); };
    for (let giro = 0; giro < 4; giro++) {
      let mosso = false;
      const alias = new Map();
      for (const p of c.persone) if (p.in) { const k = canonica(c, p.id); if (k !== p.id) alias.set(p.id, k); }
      if (alias.size) for (const m of c.mov) if (sposta(m, alias)) { m.u = (m.u || 0) + 1; mosso = true; }
      if (alias.size) for (const x of c.ric || []) if (sposta(x.m, alias)) { x.u = (x.u || 0) + 1; mosso = true; }
      if (alias.size) for (const p of c.prop || []) { // anche le proposte seguono la persona rimasta
        let via = p.mov && p.mov.da ? sposta(p.mov, alias) : false;
        if (alias.has(p.da)) { p.da = alias.get(p.da); via = true; }
        if (via) { p.u = (p.u || 0) + 1; mosso = true; }
      }
      for (const p of c.persone) if (p.del && !p.in && c.mov.some(m => !m.del && tocca(m, p.id))) {
        p.del = false; p.u = (p.u || 0) + 1; mosso = true; tornati.push(p.nome);
        voce('ri-' + p.id + '-' + p.u, p.u, ...(p.id === CASSA ? ['casTorna', {}] : ['torna', { chi: p.nome }]));
      }
      const g = new Map();
      for (const p of c.persone) if (!p.del && p.id !== CASSA) { const k = chiaveNome(p.nome); g.has(k) ? g.get(k).push(p) : g.set(k, [p]); }
      for (const L of g.values()) if (L.length > 1) {
        L.sort(perId);
        const t = Math.max(...L.map(p => p.u || 0)) + 1;
        for (const p of L.slice(1)) { p.del = true; p.in = L[0].id; p.u = t; voce('un-' + p.id + '-' + t, t, 'uni', { chi: L[0].nome }); }
        uniti.push(L[0].nome); mosso = true;
      }
      if (!mosso) break;
    }
    // un pagamento che risulta già spuntato è confermato, chiunque l'abbia spuntato
    for (const p of c.prop || []) if (!p.del && p.stato === 'attesa' && p.tipo === 'pagato' && c.mov.some(m => m.id === p.mov.id && !m.del)) { p.stato = 'ok'; p.rif = p.mov.id; p.nota = ''; delete p.mov; p.u = (p.u || 0) + 1; }
    sfoltisci(c);
    if (c.stato === 'chiuso') rifiutaTutte(c); // una proposta arrivata a conto chiuso è già rifiutata, su ogni telefono allo stesso modo
    if (voci.length) c.log = [...c.log, ...voci].sort((a, b) => a.t - b.t);
    return { uniti, tornati };
  }

  // spese già segnate in cui una persona può ancora entrare (non quelle a importi: lì le parti sono scritte a mano)
  const entrabili = (c, pid) => movimenti(c).filter(m => m.tipo !== 'versa' && m.div !== 'importi' && !(m.per || []).includes(pid)).sort((a, b) => perData(b, a));
  function entra(c, pid, ids, t) {
    const prima = [];
    for (const m of c.mov) if (ids.includes(m.id) && !m.del && m.tipo !== 'versa' && m.div !== 'importi' && !(m.per || []).includes(pid)) {
      prima.push({ id: m.id, per: [...(m.per || [])], pesi: m.pesi ? { ...m.pesi } : null });
      m.per = [...(m.per || []), pid]; if (m.div === 'quote') m.pesi = { ...m.pesi, [pid]: 1 }; m.u = t;
    }
    return prima;
  }
  function esci(c, prima, t) {
    for (const x of prima) { const m = c.mov.find(y => y.id === x.id); if (!m) continue; m.per = [...x.per]; if (x.pesi) m.pesi = { ...x.pesi }; m.u = t; }
  }

  // Cassa accesa: una quota iniziale a testa diventa un versamento, e le spese scelte risultano pagate dalla Cassa.
  // Torna quello che serve per annullare
  const passabili = (c) => movimenti(c).filter(m => m.tipo !== 'versa' && m.da !== CASSA).sort((a, b) => perData(b, a));
  function accendi(c, quote, ids, t, data, aut) {
    const k = c.persone.find(p => p.id === CASSA), prima = { versati: [], spese: [] };
    if (!k) c.persone.push({ id: CASSA, nome: 'Cassa', u: t }); else if (k.del) { k.del = false; k.u = t; }
    for (const p of persone(c)) if (quote[p.id] > 0) {
      const m = { id: uid(), c: t, u: t, tipo: 'versa', imp: quote[p.id], da: p.id, per: [CASSA], div: 'uguale', quote: null, desc: FISSI.quota, data };
      if (aut) m.aut = aut; c.mov.push(m); prima.versati.push(m.id);
    }
    for (const m of passabili(c)) if (ids.includes(m.id)) { prima.spese.push([m.id, m.da]); m.da = CASSA; m.u = t; }
    return prima;
  }
  function spegni(c, prima, t) {
    for (const m of c.mov) {
      const s = prima.spese.find(x => x[0] === m.id);
      if (s) { m.da = s[1]; m.u = t; } else if (prima.versati.includes(m.id)) { m.del = true; m.u = t; }
    }
    if (!usata(c, CASSA)) { const k = c.persone.find(p => p.id === CASSA); k.del = true; k.u = t; }
  }

  // ---------- vista dell'elenco: cerca, raggruppa, ordina, filtra ----------
  const VISTA = { cerca: '', per: 'giorno', ord: 'data', chi: '' };
  const etichetta = (m) => m.pg ? 'Pareggio' : m.desc || (m.tipo === 'versa' ? 'Versamento' : 'Spesa');
  function vedi(c, vista) {
    const v = { ...VISTA, ...vista }, q = piega(v.cerca.trim()), versa = (m) => m.tipo === 'versa';
    const val = (m) => valore(c, m);
    const ORD = { su: (a, b) => val(a) - val(b), giu: (a, b) => val(b) - val(a), nome: (a, b) => etichetta(a).localeCompare(etichetta(b), 'it') };
    const CH = {
      giorno: (m) => [m.data || '', ''], niente: () => ['', ''], tipo: (m) => versa(m) ? ['versa', 'Versamenti'] : ['spesa', 'Spese'], chi: (m) => [m.da, nomeDi(c, m.da)],
      cat: (m) => { if (versa(m)) return ['versa', 'Versamenti']; const k = CAT[catDi(m)] ? catDi(m) : 'altro'; return [k, CAT[k][0]]; }
    };
    const L = movimenti(c).filter(m => (!q || piega(etichetta(m)).includes(q)) && (!v.chi || tocca(m, v.chi)))
      .sort((a, b) => (ORD[v.ord] ? ORD[v.ord](a, b) : 0) || perData(b, a));
    const g = new Map();
    for (const m of L) { const [k, tit] = (CH[v.per] || CH.giorno)(m); if (!g.has(k)) g.set(k, { k, tit, mov: [], tot: 0 }); g.get(k).mov.push(m); }
    const G = [...g.values()];
    for (const x of G) { const sp = x.mov.filter(m => !versa(m)); x.tot = (sp.length || v.per === 'giorno' ? sp : x.mov).reduce((a, m) => a + val(m), 0); } // il totale conta le spese; un gruppo di soli versamenti somma quelli
    return G.sort((a, b) => v.per === 'giorno' ? b.k.localeCompare(a.k) : b.tot - a.tot);
  }

  // ---------- analisi dei costi ----------
  // date come testo "aaaa-mm-gg": i conti si fanno a mezzanotte UTC, così l'ora legale non sposta i giorni
  const msDi = (s) => Date.parse(s + 'T00:00:00Z'), piuG = (s, n) => new Date(msDi(s) + n * 864e5).toISOString().slice(0, 10), nM = (s) => +s.slice(0, 4) * 12 + +s.slice(5, 7) - 1;
  const piuM = (s, n) => { const k = nM(s) + n, y = Math.floor(k / 12), m = k - y * 12, due = (x) => String(x).padStart(2, '0'); return `${y}-${due(m + 1)}-${due(Math.min(+s.slice(8), new Date(Date.UTC(y, m + 1, 0)).getUTCDate()))}`; }; // il 31 diventa l'ultimo del mese
  // i mesi a cui si riferisce una spesa, se non è quello della data: cp = { da: 'aaaa-mm', n }
  const cpOk = (x) => !!x && typeof x === 'object' && /^\d{4}-(0[1-9]|1[0-2])$/.test(x.da) && !!datata(x.da + '-01') && Number.isInteger(x.n) && x.n > 0 && x.n <= 24;
  const testoCp = (x) => { const k = nM(x.da), f = (j) => [MESI[12 + j % 12], Math.floor(j / 12)], a = f(k), b = f(k + x.n - 1); return x.n === 1 ? a.join(' ') : `${a[1] === b[1] ? a[0] : a.join(' ')} - ${b.join(' ')}`; };
  // una spesa divisa sui mesi che copre: stesso giorno di ogni mese, e le parti rifanno il totale al centesimo
  const suiMesi = (m, q) => Array.from({ length: m.cp.n }, (_, i) => ({ d: piuM(m.cp.da + '-' + ((datata(m.data) || '').slice(8) || '01'), i), q: q.map(([id, x]) => [id, Math.floor(x * (i + 1) / m.cp.n) - Math.floor(x * i / m.cp.n)]).filter(y => y[1]) }));
  const iniM = (s) => s.slice(0, 8) + '01', iniA = (s) => s.slice(0, 4) + '-01-01', lunedi = (s) => piuG(s, -((new Date(msDi(s)).getUTCDay() + 6) % 7));
  const datata = (s) => s >= '1970' && s < '2200' ? s : ''; // una data fuori da qui è un errore: la spesa conta solo in "Tutto", senza una colonna
  // per ogni passo: da dove parte la colonna di un giorno, la colonna dopo, quante ce ne sono, quante se ne disegnano al massimo e quante si leggono bene
  const PASSI = {
    giorno: [(s) => s, (s) => piuG(s, 1), (a, b) => (msDi(b) - msDi(a)) / 864e5 + 1, 31, 16],
    settimana: [lunedi, (s) => piuG(s, 7), (a, b) => (msDi(lunedi(b)) - msDi(lunedi(a))) / 6048e5 + 1, 27, 10],
    mese: [iniM, (s) => piuM(s, 1), (a, b) => nM(b) - nM(a) + 1, 60, 24],
    anno: [iniA, (s) => piuM(s, 12), (a, b) => b.slice(0, 4) - a.slice(0, 4) + 1, 300, 300]
  };
  const chiaveCat = (m) => { const k = catDi(m); return Object.hasOwn(CAT, k) ? k : 'altro'; };
  // le spese di un periodo, con quanti filtri si vuole insieme: categorie, persone, una colonna del grafico.
  // Una spesa che copre più mesi si divide su quelli, se non si chiede di contarla tutta alla sua data (comp: 'data').
  // v: per (mese, anno, tutto, date), rif (un giorno del mese o dell'anno), da e a, passo, sel (colonna scelta), cat, chi, mis: con delle persone conta la loro parte, oppure quello che hanno pagato
  function analisi(c, v, oggi) {
    const S = contati(c).filter(m => m.tipo !== 'versa'), cat = v.cat || [], chi = v.chi || [], pagato = v.mis === 'pagato', diviso = (m) => v.comp !== 'data' && cpOk(m.cp);
    const D = S.flatMap(m => diviso(m) ? suiMesi(m, []).map(y => y.d) : [datata(m.data)]).filter(Boolean).sort(), prima = D[0] || oggi, ultima = D[D.length - 1] || oggi, fine = ultima > oggi ? ultima : oggi;
    const per = v.per || (PASSI.giorno[2](prima, ultima) > 45 ? 'anno' : 'tutto'), rif = datata(v.rif || '') || D.filter(d => d <= oggi).pop() || prima, n = { mese: 1, anno: 12 }[per];
    let da = prima, a = ultima;
    if (n) { da = n === 1 ? iniM(rif) : iniA(rif); a = piuG(piuM(da, n), -1); }
    else if (per === 'date') { da = datata(v.da || '') || prima; a = datata(v.a || '') || ultima; if (da > a) [da, a] = [a, da]; }
    // quanto conta ogni spesa con questi filtri, diviso fra le persone
    const righe = [];
    for (const m of S) {
      const k = chiaveCat(m); if (cat.length && !cat.includes(k)) continue;
      const q = Object.entries(pagato ? { [m.da]: m.imp } : quoteDi(m)).filter(([id, x]) => x && (!chi.length || chi.includes(id))), x = q.reduce((s, y) => s + y[1], 0);
      if (x) for (const y of diviso(m) ? suiMesi(m, q) : [{ d: datata(m.data), q }]) { const z = y.q.reduce((s, w) => s + w[1], 0); if (z) righe.push({ m, k, q: y.q, x: z, d: y.d }); }
    }
    const somma = (L) => L.reduce((s, r) => s + r.x, 0), fra = (x, y) => righe.filter(r => r.d && r.d >= x && r.d <= y), T = per === 'tutto' ? righe : fra(da, a);
    const passi = Object.keys(PASSI).filter(p => { const k = PASSI[p][2](da, a); return k > 1 && k <= PASSI[p][3]; }), di = { mese: 'settimana', anno: 'mese' }[per];
    const passo = passi.includes(v.passo) ? v.passo : passi.includes(di) ? di : passi.find(p => PASSI[p][2](da, a) <= PASSI[p][4]) || passi[passi.length - 1] || '';
    const col = new Map(); if (passo) for (let k = PASSI[passo][0](da); k <= a; k = PASSI[passo][1](k)) { const dopo = piuG(PASSI[passo][1](k), -1); col.set(k, { k, da: k < da ? da : k, a: dopo > a ? a : dopo, tot: 0 }); }
    if (passo) for (const r of T) if (r.d) col.get(PASSI[passo][0](r.d)).tot += r.x;
    const sel = col.has(v.sel) ? v.sel : '', R = sel ? fra(col.get(sel).da, col.get(sel).a) : T, tot = somma(R);
    // le voci di una distribuzione, dalla più alta: totale, quante spese (una divisa su più mesi conta una volta) e quanto in ogni colonna del grafico
    const raccogli = (voci, nome) => {
      const g = new Map(), prendi = (k) => g.get(k) || g.set(k, { k, nome: nome(k), tot: 0, viste: new Set(), col: new Map() }).get(k);
      for (const r of R) for (const [k, x] of voci(r)) { const y = prendi(k); y.tot += x; y.viste.add(r.m.id); }
      if (passo) for (const r of T) if (r.d) for (const [k, x] of voci(r)) { const y = g.get(k), j = PASSI[passo][0](r.d); if (y) y.col.set(j, (y.col.get(j) || 0) + x); }
      return [...g.values()].map(({ viste, col: q, ...y }) => ({ ...y, n: viste.size, col: [...col.keys()].map(j => q.get(j) || 0) })).sort((x, y) => y.tot - x.tot || x.nome.localeCompare(y.nome));
    };
    const una = new Map(); for (const r of R) { const y = una.get(r.m.id); if (y) y.x += r.x; else una.set(r.m.id, { ...r }); }
    // il periodo prima; se quello guardato è ancora in corso, si confrontano gli stessi giorni
    let conf = null;
    if (n && !sel && da <= oggi) { const corso = oggi < a, x = piuM(da, -n), y = corso ? piuM(oggi, -n) : piuG(da, -1), era = somma(fra(x, y)); if (era && x >= iniM(prima)) conf = { era, ora: corso ? somma(fra(da, oggi)) : tot, da: x, corso }; }
    const m0 = da > prima ? da : prima, m1 = a < fine ? a : fine, mesi = m0 <= m1 ? nM(m1) - nM(m0) + 1 : 0;
    return { per, rif, da, a, passi, passo, col: [...col.values()], sel, tot, n: una.size, conf, cp: S.some(m => cpOk(m.cp)), mesi, media: !sel && mesi > 1 ? Math.round(tot / mesi) : 0, indietro: !!n && da > prima, avanti: !!n && a < fine, senza: T.filter(r => !r.d).length,
      cat: raccogli(r => [[r.k, r.x]], k => CAT[k][0]), chi: raccogli(r => r.q, k => nomeDi(c, k)),
      righe: [...una.values()].sort((x, y) => perData(y.m, x.m)) };
  }
  // spese che tornano: stessa descrizione (senza numeri e nomi dei mesi) in almeno tre mesi diversi, circa una volta al mese o meno.
  // manca: di solito a questo punto c'è già
  const MESI = 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre gen feb mar apr mag giu lug ago set ott nov dic'.split(' ');
  const chiaveDesc = (s) => (piega(s || '').match(/\p{L}+/gu) || []).filter(w => !MESI.includes(w)).join(' ');
  function ricorrenti(c, oggi) { // quelle che entrano già da sole non ci sono
    const g = new Map(), sole = new Set(regole(c).map(r => chiaveDesc(r.m.desc)));
    for (const m of movimenti(c)) { const d = m.tipo !== 'versa' && datata(m.data); if (!d || d > oggi) continue; const k = chiaveDesc(m.desc); if (k && !sole.has(k)) g.has(k) ? g.get(k).push(m) : g.set(k, [m]); }
    const out = [];
    for (const L of g.values()) {
      const mesi = [...new Set(L.map(m => nM(m.data)))].sort((x, y) => x - y); if (mesi.length < 3 || L.length > mesi.length * 1.5) continue;
      const salti = mesi.slice(1).map((x, i) => x - mesi[i]).sort((x, y) => x - y), ogni = salti[salti.length >> 1], da = nM(oggi) - mesi[mesi.length - 1]; if (da > ogni * 2) continue; // finita
      const m = L.sort(perData)[L.length - 1]; out.push({ m, ogni, media: Math.round(L.reduce((s, x) => s + valore(c, x), 0) / L.length), manca: da >= ogni && piuM(m.data, ogni) <= oggi });
    }
    return out.sort((x, y) => y.manca - x.manca || y.media - x.media || perId(x.m, y.m));
  }

  // ---------- ricorrenti che entrano da sole ----------
  // una regola: ogni quanti mesi (ogni), da quando (dal, la prima volta), il giorno del mese (g), il movimento da ripetere (m)
  // e, se copre dei mesi, quanti (n) e a partire da quale rispetto a quello della data (s: -1 è il mese prima)
  const OGNI = [1, 2, 3, 4, 6, 12], RIPETE = ['tipo', 'imp', 'val', 'da', 'desc', 'div', 'per', 'quote', 'pesi', 'cat'];
  const regole = (c) => (c.ric || []).filter(r => !r.del);
  const alGiorno = (mese, g) => piuM(mese + '-' + String(g).padStart(2, '0'), 0); // il 31 diventa l'ultimo del mese
  const idRic = (r, d) => `rc-${r.id}-${d.slice(0, 4)}${d.slice(5, 7)}`;
  const volte = (r, da, a) => { const L = []; for (let i = Math.max(0, Math.ceil((nM(da) - nM(r.dal)) / r.ogni)); ; i++) { const d = alGiorno(piuM(iniM(r.dal), i * r.ogni).slice(0, 7), r.g); if (d > a) return L; if (d >= da && d >= r.dal) L.push(d); } };
  // la prossima volta che tocca, saltando quelle già entrate
  const prossima = (c, r, oggi) => volte(r, oggi > r.dal ? oggi : r.dal, piuM(oggi > r.dal ? oggi : r.dal, r.ogni * 3)).find(d => !c.mov.some(m => m.id === idRic(r, d))) || '';
  // il movimento di una regola per quella data, o niente se non si può: manca chi paga, una parte scritta a mano, il cambio
  function daRegola(c, r, d) {
    const m = JSON.parse(JSON.stringify(r.m)), ci = (id) => c.persone.some(p => p.id === id && !p.del);
    if (!ci(m.da) || !cambioDi(c, m.val)) return null;
    if (m.div === 'importi' ? !Object.keys(quoteDi(m)).every(ci) : !(m.per = m.per.filter(ci)).length) return null;
    // le ore vengono dai dati: due telefoni che la inseriscono insieme scrivono la stessa cosa. u è l'ora della regola: se le regole sono due versioni, vale il movimento della più recente
    return { ...m, id: idRic(r, d), c: Math.max(msDi(d), r.u || 0), u: r.u || 0, data: d, rc: r.id, ...(r.aut && { aut: r.aut }), ...(r.cp && m.tipo !== 'versa' && { cp: { da: piuM(iniM(d), r.cp.s).slice(0, 7), n: r.cp.n } }) };
  }
  // mette nel conto quello che tocca fino a oggi, e lo scrive nel Registro. Ogni volta ha il suo id: non entra due volte, e una eliminata non torna.
  // Non si recupera più di due anni, e oltre 100 regole le altre non entrano: un conto guasto non deve bloccare il telefono. Torna i movimenti nuovi
  const MAXRIC = 100;
  function inserisci(c, oggi) {
    const nuovi = []; if (c.stato === 'chiuso' || !(c.ric || []).length) return nuovi;
    const ci = new Set(c.mov.map(m => m.id));
    for (const r of regole(c).sort(perId).slice(0, MAXRIC)) if (!r.ferma) for (const d of volte(r, piuM(oggi, -24), oggi)) {
      if (ci.has(idRic(r, d))) continue;
      const m = daRegola(c, r, d); if (!m) break;
      const v = { m: istanza(c, m) }; ci.add(m.id); c.mov.push(m); nuovi.push(m); c.log.push({ id: m.id, t: m.c, a: 'romana', x: frase('auto', v), k: 'auto', v });
    }
    if (nuovi.length) c.log.sort((a, b) => a.t - b.t || perId(a, b));
    return nuovi;
  }
  // unendo due copie: quello che una copia rimasta indietro ha inserito dopo che la regola era cambiata, e nessuno ha toccato, segue la regola nuova o esce.
  // Il giorno di margine è per i fusi orari
  function riallinea(c) {
    for (const r of c.ric || []) { const k = `rc-${r.id}-`;
      c.mov.forEach((m, i) => {
        if (m.del || !m.id.startsWith(k) || !((m.u || 0) < (r.u || 0)) || !datata(m.data) || m.id !== idRic(r, m.data) || m.c !== msDi(m.data) || m.c <= r.u + 864e5) return;
        const n = !r.del && !r.ferma && volte(r, m.data, m.data).length ? daRegola(c, r, m.data) : null;
        c.mov[i] = n ? { ...n, ...(m.foto && { foto: m.foto }), ...(m.fu && { fu: m.fu }) } : { ...m, del: true, u: r.u };
      }); }
  }
  // una regola nata da un movimento: la prossima volta è la prima dopo di lui, da oggi in poi
  function regolaDa(m, ogni, oggi, t) {
    const d = datata(m.data) || oggi, r = { id: uid(), c: t, u: t, ogni, g: +d.slice(8), m: Object.fromEntries(RIPETE.filter(k => m[k] !== undefined && m[k] !== null).map(k => [k, JSON.parse(JSON.stringify(m[k]))])) };
    if (m.cp) r.cp = { n: m.cp.n, s: nM(m.cp.da) - nM(d) };
    let i = 1; while (alGiorno(piuM(iniM(d), i * ogni).slice(0, 7), r.g) < oggi) i++;
    r.dal = alGiorno(piuM(iniM(d), i * ogni).slice(0, 7), r.g); return r;
  }

  // ---------- unione di due copie dello stesso conto ----------
  // scrittura unica di un valore: chiavi in ordine, senza ciò che non è definito. Due telefoni con gli stessi dati ottengono lo stesso testo
  const canonico = (x) => Array.isArray(x) ? '[' + x.map(canonico).join() + ']' : x && typeof x === 'object' ? '{' + Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => JSON.stringify(k) + ':' + canonico(x[k])).join() + '}' : JSON.stringify(x ?? null);
  const CAMPI = ['nome', 'valuta', 'arr', 'stato', 'icona', 'tiene', 'noprop'];
  // impronta di quello che viaggia: cambia solo se c'è qualcosa da mandare agli altri
  function forma(c) {
    const y = { id: c.id, creato: c.creato, cambi: c.cambi || {}, uf: {} }, per = (L) => [...(L || [])].sort(perId);
    for (const k of CAMPI) { y[k] = c[k]; y.uf[k] = (c.uf || {})[k] || 0; }
    for (const k of ['persone', 'mov', 'prop', 'log']) y[k] = per(c[k]);
    if (c.ric?.length) y.ric = per(c.ric);
    const s = canonico(y); let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); a = Math.imul(a ^ ch, 2654435761); b = Math.imul(b ^ ch, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36) + '.' + s.length.toString(36);
  }
  // l'ora più recente scritta nel conto: una modifica nuova viene sempre dopo, anche con orologi diversi
  const ultimaOra = (c) => [c.persone, c.mov, c.prop || [], c.ric || [], c.log].reduce((a, L) => L.reduce((b, x) => Math.max(b, x.u || 0, x.fu || 0, x.t || 0), a), Math.max(c.creato || 0, ...Object.values(c.uf || {}), ...Object.values(c.cambi || {}).map(x => x.u || 0)));
  // fra due copie della stessa cosa vince la più recente; a pari ora vince la stessa su ogni telefono. Una proposta approvata è già nei conti: non torna rifiutata
  const vince = (x, y) => (y.stato === 'ok') !== (x.stato === 'ok') ? x.stato === 'ok' : (x.u || 0) !== (y.u || 0) ? (x.u || 0) > (y.u || 0) : canonico(x) > canonico(y);
  // la foto di un movimento ha la sua ora (fu): chi cambia la descrizione non riporta indietro la foto, e viceversa
  const insieme = (x, y) => {
    const nudo = ({ foto, fu, ...m }) => m, f = (m) => canonico([m.foto || '']), w = vince(nudo(x), nudo(y)) ? x : y, l = w === x ? y : x, d = (l.fu || 0) - (w.fu || 0);
    if (!(d > 0 || (!d && f(l) > f(w)))) return { ...w };
    const z = nudo(w); if (l.foto) z.foto = l.foto; if (l.fu) z.fu = l.fu; return z;
  };
  // il segno del telefono di una proposta non si perde se una delle due copie è passata da un'app che non lo conosce
  const conSegno = (x, y) => {
    const nudo = ({ fk, ...p }) => p, a = nudo(x), b = nudo(y), w = vince(a, b) ? x : y, l = w === x ? y : x, fk = canonico(a) === canonico(b) && x.fk && y.fk ? (x.fk > y.fk ? x.fk : y.fk) : w.fk || l.fk;
    return fk ? { ...w, fk } : w;
  };
  function unisci(loc, inc) {
    const pr = { nuove: 0, ok: 0, no: 0 }; // proposte arrivate in attesa, proposte che risultano decise
    if (!loc) { const c = JSON.parse(JSON.stringify(inc)); c.log = c.log || []; const s = sistema(c); return { c, nuovi: c.mov.filter(m => !m.del).length, agg: 0, uniti: s.uniti, pr }; }
    const c = JSON.parse(JSON.stringify(loc));
    let nuovi = 0, agg = 0;
    c.uf = c.uf || {}; c.v = Math.max(c.v || 1, inc.v || 1); c.creato = Math.min(c.creato || inc.creato, inc.creato || c.creato);
    for (const k of CAMPI) {
      const ti = (inc.uf || {})[k] || 0;
      // i cambi sono scritti rispetto alla valuta del conto: se una sola delle due copie ne ha, vale la sua valuta
      if (k === 'valuta' && !c.cambi !== !inc.cambi) { if (inc.cambi) { c[k] = inc[k]; c.uf[k] = ti; } continue; }
      if (ti > (c.uf[k] || 0) || (ti === (c.uf[k] || 0) && canonico(inc[k]) > canonico(c[k]))) { c[k] = inc[k]; c.uf[k] = ti; }
    }
    for (const [v, x] of Object.entries(inc.cambi || {})) { const y = c.cambi && Object.hasOwn(c.cambi, v) && c.cambi[v]; if (!y || ultimoCambio(x, y) > 0) segnaCambio(c, v, x.x, x.u); }
    for (const key of ['persone', 'mov', 'prop', 'ric']) { // le proposte si uniscono come i movimenti: per id, vince la più recente
      const map = new Map((c[key] || []).map(x => [x.id, x]));
      for (const x of inc[key] || []) {
        const y = map.get(x.id);
        if (!y) { map.set(x.id, { ...x }); if (key === 'mov' && !x.del) nuovi++; }
        else if (key === 'mov') { const z = insieme(x, y); if (canonico(z) !== canonico(y)) { map.set(x.id, z); agg++; } }
        else map.set(x.id, key === 'prop' ? conSegno(x, y) : vince(x, y) ? { ...x } : y);
      }
      if (['persone', 'mov'].includes(key) || map.size) c[key] = [...map.values()];
    }
    const lm = new Map(c.log.map(l => [l.id, l]));
    (inc.log || []).forEach(l => { const y = lm.get(l.id); if (!y || canonico(l) > canonico(y)) lm.set(l.id, l); });
    c.log = [...lm.values()].sort((a, b) => a.t - b.t || perId(a, b));
    const { uniti } = sistema(c); riallinea(c);
    for (const p of c.prop || []) if (!p.del) {
      const y = (loc.prop || []).find(x => x.id === p.id);
      if (p.stato === 'attesa' ? !y || y.stato !== 'attesa' || JSON.stringify([y.mov, y.per, y.rif]) !== JSON.stringify([p.mov, p.per, p.rif]) : (y ? y.stato === 'attesa' : (inc.prop || []).some(x => x.id === p.id && x.stato === 'attesa'))) pr[p.stato === 'attesa' ? 'nuove' : p.stato]++;
    }
    return { c, nuovi, agg, uniti, pr };
  }
  // le proposte già decise non devono riempire il conto: restano le più recenti, le stesse su ogni telefono. Quelle in attesa non si toccano
  const DECISE = 500, PESO_DECISE = 100000, ATTESA = 300, PESO_ATTESA = 150000; // quante e quanti caratteri
  function sfoltisci(c) {
    if (!(c.prop || []).some(p => p.del || p.stato !== 'attesa')) return c;
    let n = 0, peso = 0; const via = new Set();
    for (const p of c.prop.filter(p => p.del || p.stato !== 'attesa').sort((a, b) => (b.u || 0) - (a.u || 0) || perId(a, b))) {
      if (++n > DECISE) { via.add(p.id); continue; }
      const k = JSON.stringify(p).length; if (peso + k <= PESO_DECISE || p.del || p.stato === 'ok') { peso += k; continue; }
      p.del = true; p.u = (p.u || 0) + 1; p.nota = ''; for (const x of ['mov', 'cambio', 'pers']) delete p[x]; // una rifiutata pesante resta come segno: se sparisse, potrebbe tornare in attesa
      peso += JSON.stringify(p).length;
    }
    if (via.size) c.prop = c.prop.filter(p => !via.has(p.id));
    return c;
  }
  // le proposte arrivate nella cassetta del servizio, viste da chi modifica. Chi partecipa può solo proporre e ritirare:
  // ciò che è già deciso non si tocca, e l'ora non può essere nel futuro. Una proposta la cambia o la ritira solo il telefono che l'ha fatta (fk).
  // In fuori vanno i codici di quelle che per ora non entrano: troppe in attesa insieme
  function cassetta(c, L, adesso, fuori = []) {
    const att = inAttesa(c); let n = att.length, peso = att.reduce((s, p) => s + JSON.stringify(p).length, 0);
    for (const x0 of L) {
      const x = { ...x0, c: Math.min(x0.c, adesso), u: Math.min(x0.u, adesso) }, y = (c.prop || []).find(p => p.id === x.id);
      delete x.chi; delete x.nota; x.nota = '';
      if (!y) { if (x.del || x.stato !== 'attesa') continue; if (!c.noprop && (++n > ATTESA || (peso += JSON.stringify(x).length) > PESO_ATTESA)) { fuori.push(x.id); continue; } if (c.noprop) { x.stato = 'no'; x.nota = FISSI.spente; x.u++; } (c.prop = c.prop || []).push(x); }
      else if (y.del || y.stato === 'ok' || (y.fk && x.fk !== y.fk)) continue;
      else if (x.del) { y.del = true; y.u = Math.max(x.u, y.u + 1); delete y.mov; }
      else if (y.stato === 'attesa' && x.stato === 'attesa' && x.u > y.u) { // anche chi allunga una proposta già entrata resta sotto il tetto
        const d = JSON.stringify(x).length - JSON.stringify(y).length; if (d > 0 && peso + d > PESO_ATTESA) { fuori.push(x.id); continue; }
        peso += d; c.prop[c.prop.indexOf(y)] = x;
      }
    }
    sistema(c); return c;
  }
  // il conto visto da chi partecipa: vale quello online, più le proprie proposte che non ci sono ancora arrivate
  function partecipa(inc, loc, mie) {
    const c = JSON.parse(JSON.stringify(inc));
    for (const id of mie) {
      const p = (loc.prop || []).find(x => x.id === id), q = (c.prop || []).find(x => x.id === id); if (!p) continue;
      if (!q) { if (p.del || p.stato === 'attesa') (c.prop = c.prop || []).push(JSON.parse(JSON.stringify(p))); }
      else if (q.del || q.stato === 'ok') continue;
      else if (p.del) { q.del = true; q.u = Math.max(p.u || 0, (q.u || 0) + 1); } // il ritiro deve ancora partire: conta come una modifica nuova
      else if (q.stato === 'attesa' && p.stato === 'attesa' && p.u > q.u) c.prop[c.prop.indexOf(q)] = JSON.parse(JSON.stringify(p));
    }
    return c;
  }

  // ---------- confronto fra due stati dello stesso conto ----------
  // a prima, b dopo: totale, cassa e saldi delle persone toccate
  function confronto(a, b) {
    const A = Object.fromEntries(saldi(a).map(s => [s.id, s.saldo])), ka = cassa(a), kb = cassa(b);
    return { tot: [totaleSpese(a), totaleSpese(b)], cassa: ka || kb ? [ka ? ka.dentro : 0, kb ? kb.dentro : 0] : null,
      saldi: saldi(b).filter(s => s.id !== CASSA && (A[s.id] || 0) !== s.saldo).map(s => ({ id: s.id, nome: s.nome, da: A[s.id] || 0, a: s.saldo })) };
  }
  // cosa cambia passando da a a b, in ordine: movimenti, persone, conto
  function novita(a, b) {
    const nuovi = [], cambiati = [], tolti = [], voci = [], att = (c) => new Map(movimenti(c).map(m => [m.id, m])), A = att(a), B = att(b);
    for (const m of B.values()) { const x = A.get(m.id); if (!x) nuovi.push(m); else { const dif = differenze(b, x, m); if (dif) cambiati.push({ m, dif }); } }
    for (const m of A.values()) if (!B.has(m.id)) tolti.push(m);
    const pa = new Map(a.persone.map(p => [p.id, p]));
    for (const p of b.persone) {
      const x = pa.get(p.id), era = !!x && !x.del;
      if (p.id === CASSA) { if (era === !!p.del) voci.push(p.del ? 'Cassa spenta' : 'Cassa accesa'); continue; }
      if (!p.del && !era) voci.push(`Entra ${p.nome}`);
      else if (p.del && era) voci.push(p.in ? `${x.nome}: due persone con lo stesso nome diventano una` : `Esce ${p.nome}`);
      else if (era && x.nome !== p.nome) voci.push(`${x.nome} → ${p.nome}`);
    }
    if (a.nome !== b.nome) voci.push(`Nome: ${a.nome} → ${b.nome}`);
    if (a.valuta !== b.valuta) voci.push(`Valuta: ${a.valuta} → ${b.valuta}`);
    for (const v in b.cambi || {}) { const x = a.cambi && Object.hasOwn(a.cambi, v) ? a.cambi[v].x : 0, y = b.cambi[v].x; if (x !== y) voci.push(`Cambio: 1 ${b.valuta} = ${x ? fmtCambio(x) + ' → ' : ''}${fmtCambio(y)} ${v}`); }
    if (a.arr !== b.arr) voci.push(`Arrotondamento: ${fmt(a.arr)} → ${fmt(b.arr)}`);
    if (a.stato !== b.stato) voci.push(b.stato === 'chiuso' ? 'Conto chiuso' : 'Conto riaperto');
    if (!!a.noprop !== !!b.noprop) voci.push(b.noprop ? 'Proposte spente' : 'Proposte riaccese');
    if ((a.tiene || '') !== (b.tiene || '')) voci.push(b.tiene ? `La cassa la tiene ${nomeDi(b, b.tiene)}` : 'La cassa resta senza un nome');
    if ((a.icona || '') !== (b.icona || '')) voci.push('Icona del conto cambiata');
    for (const x of b.ric || []) { const y = regole(a).find(z => z.id === x.id); if (!x.del && !y) voci.push(`Ricorrente: ${etichetta(x.m)}, ${testoOgni(x.ogni)}`); else if (y && x.del) voci.push(`Non più ricorrente: ${etichetta(y.m)}`); else if (y && canonico(x) !== canonico(y)) voci.push(`Ricorrente cambiata: ${etichetta(x.m)}`); }
    return { nuovi, cambiati, tolti, voci };
  }

  // controlla un conto ricevuto da un link o da un file: torna una copia pulita, o null se non è un conto
  // chi paga e chi divide devono essere fra le persone del conto (anche tolte)
  const conosce = (c, m) => [m.da, ...(m.per || []), ...Object.keys((m.div === 'importi' && m.quote) || {}).filter(k => m.quote[k])].every(id => c.persone.some(p => p.id === id));
  const idOk = (s) => typeof s === 'string' && !(s in {}) && /^[a-z0-9][\w-]{0,99}$/i.test(s);
  const troppoNuovo = (x) => !!x && x.v > VD; // conto di una versione che questa app non conosce: meglio rifiutarlo che leggerlo male
  function controlla(x) {
    if (!x || !idOk(x.id) || !Array.isArray(x.mov) || !Array.isArray(x.persone) || troppoNuovo(x)) return null;
    const num = (n) => Number.isFinite(n) && n > 0 ? Math.min(Math.trunc(n), MAX_DATI) : 0, str = (s, n) => String(s ?? '').slice(0, n);
    const mappa = (o, min, max) => o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k, v]) => idOk(k) && Number.isInteger(v) && v >= min && v <= max)) : null;
    const parti = (m) => [...new Set((Array.isArray(m.per) ? m.per : []).filter(k => idOk(k) && !(m.tipo !== 'versa' && k === CASSA)))];
    const movOk = (m) => m && idOk(m.da) && Number.isInteger(m.imp) && m.imp > 0 && m.imp <= MAX_DATI && parti(m).length > 0;
    const giorno = (s) => { const g = typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && new Date(s + 'T00:00:00Z'); return g && !isNaN(g) && g.toISOString().slice(0, 10) === s ? s : ''; };
    const valuta = str(x.valuta, 8).replace(/[<>&"'`]/g, '') || '€', cambi = {}, valOk = (v) => typeof v === 'string' && !!v && v.length <= 8 && sigla(v) === v;
    for (const [v, y] of Object.entries(x.cambi && typeof x.cambi === 'object' ? x.cambi : {})) if (valOk(v) && y && cambioOk(y.x)) cambi[v] = { x: y.x, u: num(y.u) };
    const mov1 = (m) => {
      const spesa = m.tipo !== 'versa';
      const y = { ...m, tipo: spesa ? 'spesa' : 'versa', c: num(m.c), u: num(m.u), desc: str(m.desc, 60),
        data: giorno(m.data), div: ['quote', 'importi'].includes(m.div) ? m.div : 'uguale', per: parti(m), quote: mappa(m.quote, 0, m.imp) };
      if (m.pesi) y.pesi = mappa(m.pesi, 1, 9999);
      // a importi le parti devono fare il totale: altrimenti si divide in parti uguali, e i saldi sommano sempre a zero
      if (y.div === 'importi' && y.quote && Object.entries(y.quote).reduce((a, [k, v]) => a + (spesa && k === CASSA ? NaN : v), 0) !== m.imp) { y.div = 'uguale'; y.quote = null; }
      if (!m.val || (x.valuta && m.val === sigla(valuta))) { if (m.val === undefined) delete y.val; else y.val = null; } // null in una modifica proposta: si torna alla valuta del conto
      if (m.cat && !(typeof m.cat === 'string' && Object.hasOwn(CAT, m.cat))) delete y.cat;
      if (!cpOk(m.cp) || !spesa) { if (m.cp === null) y.cp = null; else delete y.cp; } else y.cp = { da: m.cp.da, n: m.cp.n }; // null in una modifica proposta: torna il mese della data
      if (!idOk(m.rc)) delete y.rc;
      if (m.fu !== undefined) { y.fu = num(m.fu); if (!y.fu) delete y.fu; }
      if (!idOk(m.foto) && m.foto !== null) delete y.foto; // null in una modifica proposta: la foto si toglie
      delete y.ok; if (!idOk(y.aut)) delete y.aut; // ok: la vecchia spunta a mano, non serve più
      if (m.pr && typeof m.pr === 'object') { y.pr = { c: num(m.pr.c), u: num(m.pr.u) }; for (const k of ['da', 'chi']) if (idOk(m.pr[k])) y.pr[k] = m.pr[k]; } else delete y.pr;
      return y;
    };
    if (!x.persone.every(p => p && idOk(p.id)) || !x.mov.every(m => movOk(m) && idOk(m.id))) return null;
    // un importo in un'altra valuta senza il suo cambio non si può contare: meglio rifiutare il conto che sbagliare i saldi
    if (!x.mov.every(m => !m.val || m.val === sigla(valuta) || (valOk(m.val) && Object.hasOwn(cambi, m.val)))) return null;
    if (!x.mov.every(m => conosce(x, m))) return null; // nomina una persona che nel conto non c'è
    const uf = {}; for (const k in x.uf || {}) uf[k] = num(x.uf[k]);
    const pagOk = (m) => movOk(m) && idOk(m.id) && m.id.startsWith('pg-') && m.tipo === 'versa' && m.pg === true && !m.val && !m.del && Array.isArray(m.per) && m.per.length === 1 && idOk(m.per[0]) && m.per[0] !== m.da;
    // di una proposta si tiene solo quello che serve: arriva da chi può proporre, non da chi può scrivere
    const CAMPI = ['id', 'tipo', 'imp', 'val', 'da', 'desc', 'data', 'div', 'per', 'quote', 'pesi', 'cat', 'foto', 'cp', 'c', 'u'], soli = (m) => Object.fromEntries([...CAMPI, ...(m.pg === true ? ['pg'] : [])].filter(k => m[k] !== undefined).map(k => [k, m[k]]));
    const TIPI = ['nuova', 'modifica', 'elimina', 'pagato'], persOk = (q) => !!q && idOk(q.id) && q.id !== CASSA && !!chiaveNome(q.nome) && !vietato(q.nome), pers1 = (q) => ({ id: q.id, nome: str(q.nome, 30).trim() });
    const prop = (Array.isArray(x.prop) ? x.prop : []).filter(p => p && idOk(p.id) && (!p.mov || !p.mov.val || valOk(p.mov.val)) && (p.tipo === 'persona' ? persOk(p.per) : p.del ? TIPI.includes(p.tipo) : p.stato === 'ok' ? TIPI.includes(p.tipo) && idOk(p.rif) : p.tipo === 'nuova' ? movOk(p.mov) && idOk(p.mov.id) : p.tipo === 'pagato' ? pagOk(p.mov) : idOk(p.rif) && (p.tipo === 'elimina' || (p.tipo === 'modifica' && movOk(p.mov)))))
      .map(p => {
        const y = { id: p.id, c: num(p.c), u: num(p.u), tipo: p.tipo, stato: ['ok', 'no'].includes(p.stato) ? p.stato : 'attesa', nota: str(p.nota, 120) };
        if (p.tipo === 'persona') y.per = pers1(p.per); else if (idOk(p.rif)) y.rif = p.rif;
        if (y.stato !== 'ok' && !p.del && ['nuova', 'modifica', 'pagato'].includes(p.tipo)) { y.mov = mov1(soli(p.mov)); if (p.tipo !== 'pagato') delete y.mov.pg; if (y.mov.val && p.cambio && p.cambio.v === y.mov.val && cambioOk(p.cambio.x)) y.cambio = { v: y.mov.val, x: p.cambio.x }; const L = (Array.isArray(p.pers) ? p.pers : []).filter(persOk).map(pers1); if (L.length) y.pers = L; }
        for (const k of ['da', 'chi']) if (idOk(p[k])) y[k] = p[k];
        if (/^[0-9a-f]{32}$/.test(p.fk)) y.fk = p.fk; // impronta del telefono che l'ha mandata
        if (p.del) y.del = true;
        return y;
      });
    const ric = (Array.isArray(x.ric) ? x.ric : []).filter(r => r && idOk(r.id) && r.id.length <= 60 && OGNI.includes(r.ogni) && datata(giorno(r.dal)) && Number.isInteger(r.g) && r.g > 0 && r.g < 32 && movOk(r.m) && conosce(x, r.m) && (!r.m.val || valOk(r.m.val)))
      .map(r => {
        const m = mov1(Object.fromEntries(RIPETE.filter(k => r.m[k] !== undefined && r.m[k] !== null).map(k => [k, r.m[k]]))); for (const k of ['c', 'u', 'data']) delete m[k];
        const y = { id: r.id, c: num(r.c), u: num(r.u), ogni: r.ogni, g: r.g, dal: r.dal, m }; if (r.cp && Number.isInteger(r.cp.n) && r.cp.n > 0 && r.cp.n <= 24 && Number.isInteger(r.cp.s) && Math.abs(r.cp.s) <= 36) y.cp = { n: r.cp.n, s: r.cp.s };
        if (idOk(r.aut)) y.aut = r.aut; for (const k of ['ferma', 'del']) if (r[k]) y[k] = true; return y;
      });
    const k = { ...x, v: x.v > 1 ? x.v : 1, uf, nome: str(x.nome, 60) || 'Conto', valuta, arr: [1, 10, 50, 100].includes(x.arr) ? x.arr : 1,
      stato: x.stato === 'chiuso' ? 'chiuso' : 'aperto', creato: num(x.creato),
      persone: x.persone.map(p => { const y = { ...p, nome: p.id === CASSA ? 'Cassa' : str(p.nome, 30) || '?', u: num(p.u) }; if (!idOk(y.in)) delete y.in; delete y.ap; return y; }),
      mov: x.mov.map(mov1),
      log: (Array.isArray(x.log) ? x.log : []).filter(l => l && idOk(l.id)).map(l => { const y = { ...l, t: num(l.t), a: str(l.a, 30), x: str(l.x, 600) }; if (!idOk(y.q)) delete y.q; if (!(typeof y.k === 'string' && y.k.length <= 20 && y.v && typeof y.v === 'object' && JSON.stringify(y.v).length <= 6000)) { delete y.k; delete y.v; } return y; }) };
    if (!idOk(k.tiene)) delete k.tiene;
    if (x.noprop) k.noprop = true; else delete k.noprop;
    if (Object.keys(cambi).length) k.cambi = cambi; else delete k.cambi;
    delete k.ex; // i link rinnovati della 0.5 e della 0.6: ora li gestisce il servizio
    if (prop.length) k.prop = prop; else delete k.prop;
    if (ric.length) k.ric = ric; else delete k.ric;
    // un id conta una volta sola, e la stessa su ogni telefono
    for (const n of ['persone', 'mov', 'prop', 'ric', 'log']) if (k[n] && new Set(k[n].map(y => y.id)).size < k[n].length) { const m = new Map(); for (const y of k[n]) { const z = m.get(y.id); m.set(y.id, !z ? y : n === 'mov' ? insieme(y, z) : vince(y, z) ? y : z); } k[n] = [...m.values()]; }
    return k;
  }
  // una proposta arrivata dalla cassetta: torna pulita, o null
  const controllaProposta = (p) => { const k = controlla({ id: 'x', mov: [], persone: [], prop: [p] }), y = k && k.prop ? k.prop[0] : null; return y && JSON.stringify(y).length <= 12000 && !(y.tipo === 'nuova' && y.mov && y.mov.id.startsWith('rc-')) ? y : null; }; // più grande di così non è una spesa. Gli id rc- sono delle ricorrenti: occupandone uno, quella vera non entrerebbe

  // ---------- proposte con approvazione ----------
  // una proposta resta in attesa e non entra nei saldi; chi approva la applica ai movimenti, oppure la rifiuta
  const proposte = (c) => (c.prop || []).filter(p => !p.del);
  const inAttesa = (c) => proposte(c).filter(p => p.stato === 'attesa').sort((a, b) => a.c - b.c);
  const riferito = (c, p) => p.rif ? c.mov.find(m => m.id === p.rif && !m.del) || null : null;
  // persone che una proposta porta nel conto: da sola, o insieme alla spesa che le nomina
  const nuovePersone = (p) => p.tipo === 'persona' ? [p.per] : p.pers || [];
  // il conto come lo vede una proposta: con le persone nuove e il cambio che porta con sé
  const conPersone = (c, p) => {
    const L = nuovePersone(p).filter(n => !c.persone.some(x => x.id === n.id)), k = p.cambio && !cambioDi(c, p.cambio.v);
    return L.length || k ? { ...c, persone: [...c.persone, ...L], ...(k && { cambi: { ...c.cambi, [p.cambio.v]: { x: p.cambio.x, u: 0 } } }) } : c;
  };
  // il movimento come sarebbe dopo l'approvazione (per un'eliminazione: quello che sparisce); null se non c'è più
  function movProposto(c, p) {
    if (p.tipo === 'persona') return null;
    if (p.tipo === 'nuova' || p.tipo === 'pagato') return p.mov || riferito(c, p);
    const o = riferito(c, p); if (!o) return null;
    if (p.tipo === 'elimina') return o;
    const { id, c: _c, u: _u, aut, pr, pg, ...campi } = p.mov || {};
    return { ...o, ...campi };
  }
  function proponi(c, x, chi, t) {
    const p = { id: uid(), c: t, u: t, stato: 'attesa', da: chi, ...x };
    (c.prop = c.prop || []).push(p);
    return p;
  }
  // applica una proposta al conto: le persone nuove entrano (se il nome c'è già, vale quella persona), poi il movimento.
  // Il movimento ricorda da quale proposta nasce: chi e quando l'ha fatta, chi e quando l'ha approvata
  // perché una proposta non si può più approvare; niente se si può
  function ostacolo(c, p) {
    if (p.tipo === 'persona') return '';
    const m = movProposto(c, p), d = conPersone(c, p);
    if (!m) return 'Il movimento non c\'è più';
    if (p.tipo === 'elimina') return '';
    if (!cambioDi(d, m.val)) return 'Manca il cambio ' + m.val; // senza cambio l'importo non si può contare
    if (p.tipo === 'pagato' && !pagamenti(c).some(x => x.da === m.da && x.a === m.per[0] && x.imp === m.imp)) return 'Questo pagamento non è più fra quelli da fare';
    return conosce(d, m) ? '' : 'Nomina una persona che non è nel conto';
  }
  function applica(c, p, chi, t) {
    if (ostacolo(c, p)) return false;
    let m = movProposto(c, p);
    if (p.tipo === 'pagato') { // è una spunta come le altre: l'id si ricalcola, perché nel frattempo il conto può essere stato riaperto e richiuso
      const s = spunta(c, { da: m.da, a: m.per[0], imp: m.imp }, t, m.data);
      s.pr = { c: p.c, u: t }; if (p.da) s.aut = s.pr.da = p.da; if (chi) s.pr.chi = chi;
      p.mov = { ...p.mov, id: s.id }; sistema(c); return true;
    }
    if (p.cambio && !cambioDi(c, p.cambio.v)) segnaCambio(c, p.cambio.v, p.cambio.x, t); // il cambio della proposta vale solo se il conto non ne ha uno suo
    const alias = new Map();
    for (const n of nuovePersone(p)) {
      const x = c.persone.find(y => y.id === n.id), om = persone(c).find(y => y.id !== n.id && chiaveNome(y.nome) === chiaveNome(n.nome));
      if (x && !x.del) continue;
      if (x && x.in) alias.set(n.id, canonica(c, n.id)); else if (om) alias.set(n.id, om.id);
      else if (x) { x.del = false; x.u = t; } else c.persone.push({ id: n.id, nome: n.nome, u: t });
    }
    if (p.tipo === 'elimina') { m.del = true; m.u = t; }
    else if (m) {
      m = JSON.parse(JSON.stringify(m)); if (alias.size) sposta(m, alias);
      const pr = { c: p.c, u: t }; if (p.da) pr.da = p.da; if (chi) pr.chi = chi;
      if (!m.val || sigla(m.val) === sigla(c.valuta)) m.val = undefined;
      if (p.tipo === 'modifica') { const o = riferito(c, p), era = o.foto || ''; Object.assign(o, m, { u: t, pr }); if (!o.val) delete o.val; if (!o.cp) delete o.cp; if (!o.foto) delete o.foto; if ((o.foto || '') !== era) o.fu = t; }
      else if (!c.mov.some(x => x.id === m.id)) c.mov.push({ ...m, c: p.c || t, u: t, ...(m.foto && { fu: t }), ...(p.da && { aut: p.da }), pr });
    }
    sistema(c); // se la proposta usa una persona tolta, o la Cassa spenta, tornano attive
    return true;
  }
  function decidi(c, id, si, chi, nota, t) {
    const p = (c.prop || []).find(x => x.id === id); if (!p || p.del || p.stato !== 'attesa') return false;
    if (si) {
      if (!applica(c, p, chi, t)) return false;
      if (p.mov) { p.rif = p.rif || p.mov.id; delete p.mov; } delete p.cambio; // approvata: il contenuto è già nel movimento, e il link resta corto
    }
    p.stato = si ? 'ok' : 'no'; p.u = Math.max(t, (p.u || 0) + 1); p.nota = String(nota || '').trim().slice(0, 120);
    if (chi) p.chi = chi;
    return true;
  }
  // chiudendo il conto le proposte in attesa si rifiutano, tranne i pagamenti segnati come fatti: torna quante sono
  const daRifiutare = (c) => inAttesa(c).filter(p => p.tipo !== 'pagato');
  function rifiutaTutte(c, chi, t, nota = FISSI.chiuso) {
    const L = daRifiutare(c);
    for (const p of L) { p.stato = 'no'; p.nota = nota; p.u = t || (p.u || 0) + 1; if (chi) p.chi = chi; }
    return L.length;
  }
  // l'effetto di una proposta prima di decidere: il conto come sarebbe, e il confronto con quello di adesso
  function impatto(c, p) {
    const d = JSON.parse(JSON.stringify(c)), o = riferito(c, p), m = movProposto(c, p);
    if (!applica(d, JSON.parse(JSON.stringify(p)), null, (p.u || 0) + 1)) return null;
    return { ...confronto(c, d), dopo: d, dif: p.tipo === 'modifica' ? differenze(conPersone(c, p), o, m) : '', entra: persone(d).filter(x => !persone(c).some(y => y.id === x.id)).map(x => x.nome) };
  }
  // una proposta che dice di essere di una persona: 'altro' se non arriva da un telefono da cui ne è già stata approvata una, 'dubbio' se non ce ne sono di approvate ma ne arrivano da telefoni diversi
  const estranea = (c, p) => { const L = p.da ? proposte(c).filter(x => x.id !== p.id && x.da === p.da && x.fk) : [], ok = L.filter(x => x.stato === 'ok'); return ok.length ? (ok.some(x => x.fk === p.fk) ? '' : 'altro') : L.some(x => x.fk !== p.fk) ? 'dubbio' : ''; };
  // versione dei dati: 6 con delle ricorrenti che entrano da sole, o una proposta che dice i mesi coperti; 5 con una categoria della casa scelta a mano, che le versioni prima butterebbero; 4 con altre valute o pagamenti segnati da chi partecipa; 3 con proposte o proposte spente; 2 con la sola Cassa; 1 per tutto il resto
  const nuovaCat = (m) => !!m && !!m.cat && DELLA_CASA.includes(m.cat);
  const versioneProp = (p) => p.mov && p.mov.cp !== undefined ? 6 : nuovaCat(p.mov) ? 5 : 4;
  const versione = (c) => c.ric?.length || (c.prop || []).some(p => p.mov && p.mov.cp !== undefined) ? 6 : c.mov.some(nuovaCat) || (c.prop || []).some(p => nuovaCat(p.mov)) ? 5 : c.cambi || c.mov.some(m => m.val) || (c.prop || []).some(p => p.tipo === 'pagato' || (p.mov && p.mov.val)) ? 4 : c.noprop || (c.prop || []).length || c.mov.some(m => m.pr) ? 3 : haCassa(c) ? 2 : 1;

  // ---------- categorie ----------
  // nome a schermo, parole chiave, parole deboli (valgono solo se non c'è altro)
  const CAT = {
    carburante: ['Carburante', 'benzina gasolio diesel carburante gpl metano rifornimento benzinaio distributore'],
    pedaggio: ['Pedaggio', 'casello caselli pedaggio pedaggi autostrada autostrade telepass traforo vignetta'],
    parcheggio: ['Parcheggio', 'parcheggio parcheggi garage sosta parchimetro posteggio autorimessa'],
    treno: ['Treno', 'treno treni ferrovia frecciarossa italo regionale trenitalia'],
    aereo: ['Aereo', 'aereo aerei volo voli aeroporto bagaglio bagagli'],
    bus: ['Bus', 'bus autobus pullman metro metropolitana tram navetta corriera funicolare'],
    auto: ['Auto', 'taxi auto macchina noleggio autonoleggio uber ncc scooter moto monopattino'],
    traghetto: ['Traghetto', 'traghetto traghetti nave aliscafo barca gommone vaporetto crociera'],
    alloggio: ['Alloggio', 'hotel albergo ostello alloggio camera camere stanza appartamento airbnb booking agriturismo campeggio pernottamento soggiorno rifugio', 'notte notti'],
    ristorante: ['Ristorante', 'cena cene pranzo pranzi ristorante pizza pizze pizzeria trattoria osteria sushi kebab panino panini hamburger piadina piadine rosticceria brunch coperto', 'mangiare cibo'],
    bar: ['Bar', 'bar caffe colazione colazioni aperitivo aperitivi birra birre birreria pub spritz vino vini cocktail drink gelato gelati gelateria pasticceria cornetti sfogliatella sfogliatelle enoteca merenda', 'acqua'],
    spesa: ['Spesa', 'supermercato alimentari grigliata carbonella mercato panificio macelleria', 'spesa pane'],
    biglietti: ['Biglietti', 'museo musei mostra concerto cinema teatro stadio partita ingresso ingressi skipass parco zoo acquario terme visita escursione guida', 'biglietto biglietti'],
    acquisti: ['Acquisti', 'vestiti scarpe maglietta magliette libro libri souvenir abbigliamento negozio', 'acquisto acquisti shopping'],
    regalo: ['Regalo', 'regalo regali bomboniera fiori compleanno'],
    salute: ['Salute', 'farmacia farmaci medicina medicine medico dottore dentista cerotti'],
    affitto: ['Affitto', 'affitto affitti mutuo caparra locazione', 'canone'],
    condominio: ['Condominio', 'condominio condominiale condominiali ascensore portineria'],
    bollette: ['Bollette', 'utenza utenze', 'bolletta bollette'],
    luce: ['Luce', 'luce elettricita elettrica corrente', 'enel'],
    gas: ['Gas', 'gas riscaldamento teleriscaldamento'],
    acqua: ['Acqua', 'acquedotto idrica idrico'],
    internet: ['Internet', 'internet wifi fibra adsl modem telefono telefonia'],
    pulizie: ['Pulizie', 'pulizie pulizia detersivo detersivi lavanderia'],
    riparazioni: ['Riparazioni', 'idraulico elettricista caldaia manutenzione riparazione riparazioni fabbro imbianchino muratore tecnico spurgo'],
    arredo: ['Arredo', 'mobili mobile arredamento arredo lavatrice lavastoviglie frigorifero materasso divano lampada ikea'],
    tasse: ['Tasse', 'tari tasse tassa imu rifiuti rai bollo'],
    abbonamenti: ['Abbonamenti', 'abbonamento abbonamenti netflix spotify disney dazn'],
    casa: ['Casa', '', 'casa'],
    altro: ['Altro', '']
  };
  const DELLA_CASA = ['affitto', 'condominio', 'bollette', 'luce', 'gas', 'acqua', 'internet', 'pulizie', 'riparazioni', 'arredo', 'tasse', 'abbonamenti'];
  const FORTI = {}, DEBOLI = {};
  for (const k in CAT) { CAT[k][1].split(' ').forEach(w => FORTI[w] = k); (CAT[k][2] || '').split(' ').forEach(w => DEBOLI[w] = k); }
  delete FORTI['']; delete DEBOLI[''];
  // vince la prima parola riconosciuta della descrizione
  function categoria(desc) {
    const w = piega(desc || '').match(/[a-z]+/g) || [];
    const trova = (M) => { const x = w.find(y => Object.hasOwn(M, y)); return x && M[x]; };
    if (w.includes('acqua') && w.some(x => ['bolletta', 'bollette', 'utenza'].includes(x))) return 'acqua'; // da sola è una bottiglia
    return trova(FORTI) || trova(DEBOLI) || 'altro';
  }
  const catDi = (m) => m.cat || categoria(m.desc);

  // ---------- differenze per il registro ----------
  function perTesto(c, per) {
    const pers = persone(c), n = (ids) => ids.map(k => nomeDi(c, k)).join(', ');
    const fuori = pers.filter(p => !per.includes(p.id)).map(p => p.id);
    if (!fuori.length) return '';
    return fuori.length < per.length ? 'tranne ' + n(fuori) : 'per ' + n(per);
  }
  // cosa cambia fra due versioni di un movimento, come dati: k dice il campo, a e b il prima e il dopo. La frase la scrive testoDif
  function differenzeV(c, a, b) {
    const L = [], v = b.tipo === 'versa' ? 1 : 0, uguali = (x, y) => canonico(x) === canonico(y);
    const dif = (k, x, y, altro) => { if (!uguali(x, y)) L.push({ k, a: x, b: y, ...altro }); };
    const chi = (m) => m.div === 'importi' && m.quote ? Object.keys(m.quote).filter(k => m.quote[k]) : m.per || [], nomi = (L) => L.map(k => nomeDi(c, k));
    const tra = (m) => { const per = chi(m), fuori = persone(c).filter(p => !per.includes(p.id)); return m.tipo === 'versa' ? { a: nomi(per) } : !fuori.length ? {} : fuori.length < per.length ? { no: fuori.map(p => p.nome) } : { per: nomi(per) }; };
    const parti = (m) => Object.entries((m.div === 'importi' ? m.quote : m.div === 'quote' ? m.pesi : null) || {}).sort(), div = (m) => m.div || 'uguale';
    dif('tipo', a.tipo === 'versa' ? 1 : 0, v); dif('desc', a.desc || '', b.desc || '', { v });
    if ((a.val || '') === (b.val || '')) dif('imp', a.imp, b.imp, { val: b.val || c.valuta || '€' }); else L.push({ k: 'imp', a: a.imp, b: b.imp, va: a.val || c.valuta, vb: b.val || c.valuta });
    dif('da', nomeDi(c, a.da), nomeDi(c, b.da), { v }); dif('tra', tra(a), tra(b), { v }); dif('div', div(a), div(b));
    if (div(a) === div(b) && !uguali(parti(a), parti(b))) L.push({ k: b.div === 'quote' ? 'quote' : 'parti' });
    dif('data', a.data || '', b.data || ''); dif('cp', a.cp || 0, b.cp || 0);
    if ((a.cat || '') !== (b.cat || '')) L.push({ k: 'cat' });
    if ((a.foto || '') !== (b.foto || '')) L.push({ k: 'foto', a: a.foto ? 1 : 0, b: b.foto ? 1 : 0 });
    return L;
  }
  const differenze = (c, a, b) => testoDif(differenzeV(c, a, b));

  // ---------- Registro: ogni voce è un codice (k) con i suoi valori (v) ----------
  // La frase in italiano si scrive qui, e solo qui; resta anche nella voce (x) per le app fino alla 0.9.0, che leggono quella.
  // Nei valori ci sono nomi, descrizioni, importi in centesimi e date: niente parole dell'app
  const FISSI = { quota: 'Quota iniziale', chiuso: 'Conto chiuso', spente: 'Proposte spente', insieme: 'Rifiutate tutte insieme' }; // testi dell'app scritti nei dati come note o descrizioni
  const fisso = (x) => Object.keys(FISSI).find(k => FISSI[k] === x) || '';
  const testoOgni = (n) => n === 1 ? 'ogni mese' : n === 12 ? 'ogni anno' : `ogni ${n} mesi`;
  const istanza = (c, m) => ({ ...(m.tipo === 'versa' ? { a: Object.keys(quoteDi(m)).map(k => nomeDi(c, k)) } : { d: m.desc || '' }), i: m.imp, val: m.val || c.valuta, da: nomeDi(c, m.da) });
  const testoIst = (m) => m.a ? `${m.da} → ${m.a.join(', ')} ${fmtV(m.i, m.val)}` : `${m.d || 'Spesa'} ${fmtV(m.i, m.val)} (${m.da})`;
  function testoDif(L) {
    const D = { uguale: 'uguale', quote: 'a quote', importi: 'a importi' }, tra = (x) => x.a ? x.a.join(', ') : x.no ? 'tranne ' + x.no.join(', ') : x.per ? 'per ' + x.per.join(', ') : 'tutti';
    const da = (et, x, y, coda = '') => `${et} ${x || '-'} → ${y || '-'}${coda}`;
    return L.map(x => ({
      tipo: () => da('tipo', x.a ? 'versamento' : 'spesa', x.b ? 'versamento' : 'spesa'), desc: () => da(x.v ? 'nota' : 'descrizione', x.a, x.b),
      imp: () => x.val ? da('importo', fmt(x.a), fmt(x.b), ' ' + x.val) : da('importo', fmtV(x.a, x.va), fmtV(x.b, x.vb)), da: () => da(x.v ? 'da' : 'pagato da', x.a, x.b), tra: () => da(x.v ? 'a' : 'divisa', tra(x.a), tra(x.b)),
      div: () => da('divisione', D[x.a], D[x.b]), quote: () => 'quote cambiate', parti: () => 'parti cambiate', data: () => da('data', dataIt(x.a), dataIt(x.b)), cp: () => da('mesi coperti', x.a && testoCp(x.a), x.b && testoCp(x.b)),
      cat: () => 'icona cambiata', foto: () => !x.a ? 'foto aggiunta' : x.b ? 'foto cambiata' : 'foto tolta', ogni: () => da('si ripete', testoOgni(x.a), testoOgni(x.b)), dal: () => da('prossima', dataIt(x.a), dataIt(x.b)), cps: () => 'mesi coperti spostati', cpn: () => da('mesi coperti', x.a && String(x.a), x.b && String(x.b))
    })[x.k]()).join('; ');
  }
  // cosa chiede una proposta
  const testoCosa = (w) => w.t === 'persona' ? 'la persona ' + w.chi : w.t === 'niente' ? 'un movimento che non c\'è più' : w.t === 'modifica' ? `modifica di ${w.s ? 'un versamento' : w.d || 'Spesa'}${w.dif && w.dif.length ? ': ' + testoDif(w.dif) : ''}` : ({ elimina: 'eliminazione di ', pagato: 'pagamento ' }[w.t] || '') + testoIst(w.m);
  const nSpese = (n) => n === 1 ? '1 spesa' : n + ' spese', nProp = (n) => n === 1 ? '1 proposta' : n + ' proposte', nota = (v) => v.n ? ' - ' + v.n : '';
  const conCambio = (x) => `1 ${x.c} = ${fmtCambio(x.x)} ${x.v}`, conCoda = (v) => v.x ? ` - cambio ${conCambio(v.x)}` : '', elenco = (v) => v.L.slice(0, 6).map(x => x || 'Spesa').join(', ') + (v.n > 6 ? ` e altre ${v.n - 6}` : '');
  // codice: [tipo, frase]. Il tipo decide l'icona
  const FRASI = {
    crea: ['conto', () => 'ha creato il conto'], copia: ['conto', v => `ha creato questo conto da una copia di "${v.d}"`],
    agg: ['aggiunta', v => 'ha aggiunto ' + testoIst(v.m) + conCoda(v)], auto: ['ripete', v => 'ha aggiunto da sola ' + testoIst(v.m)],
    mod: ['modifica', v => `ha modificato ${v.s ? 'il versamento' : v.d || 'Spesa'}: ${testoDif(v.dif)}${conCoda(v)}`], eli: ['eliminazione', v => 'ha eliminato ' + testoIst(v.m)], rip: ['ripristino', v => 'ha ripristinato ' + testoIst(v.m)],
    ric: ['ripete', v => `ha reso ricorrente ${testoIst(v.m)}, ${testoOgni(v.o)}`], ricMod: ['ripete', v => `ha modificato la ricorrente ${v.d || 'Spesa'}: ${testoDif(v.dif)}`], ricVia: ['ripete', v => `ha tolto la ricorrente ${v.d || 'Spesa'}`], ricFerma: ['ripete', v => `ha sospeso la ricorrente ${v.d || 'Spesa'}`], ricVa: ['ripete', v => `ha ripreso la ricorrente ${v.d || 'Spesa'}`],
    pSi: ['approvazione', v => `ha approvato la proposta di ${v.da}: ${testoCosa(v.w)}`], pNo: ['rifiuto', v => `ha rifiutato la proposta di ${v.da}: ${testoCosa(v.w)}${nota(v)}`], pTutte: ['rifiuto', v => `ha rifiutato ${nProp(v.n)} in sospeso`],
    gSi: ['pareggio', v => 'ha confermato il ' + testoCosa(v.w) + nota(v)], gNo: ['rifiuto', v => 'ha rifiutato il ' + testoCosa(v.w) + nota(v)],
    cam: ['conto', v => 'ha impostato il cambio ' + conCambio(v)], camMod: ['conto', v => `ha cambiato il cambio: 1 ${v.c} = ${fmtCambio(v.e)} → ${fmtCambio(v.x)} ${v.v}`],
    entra: ['persone', v => `ha fatto entrare ${v.chi} in ${nSpese(v.n)} già segnate: ${elenco(v)}`], esce: ['persone', v => `ha tolto ${v.chi} da ${nSpese(v.n)} già segnate`], fuori: ['persone', v => `ha lasciato ${v.chi} fuori dalle spese già segnate`],
    sp: ['pareggio', v => 'ha segnato come fatto ' + testoIst(v.m)], spNo: ['ripristino', v => 'ha tolto la spunta a ' + testoIst(v.m)],
    chiu: ['chiusura', v => 'ha chiuso i movimenti' + (v.n ? ` e rifiutato ${nProp(v.n)} in sospeso` : '')], apr: ['riapertura', () => 'ha riaperto i movimenti'],
    ico: ['conto', () => 'ha cambiato l\'icona del conto'], nome: ['conto', v => 'ha rinominato il conto in ' + v.a], val: ['conto', v => 'ha impostato la valuta ' + v.a], arr: ['conto', v => 'ha impostato l\'arrotondamento a ' + fmt(v.a)],
    prop: ['conto', v => v.on ? 'ha riacceso le proposte' : 'ha spento le proposte'],
    via: ['persone', v => 'ha tolto ' + v.chi], per: ['persone', v => 'ha aggiunto la persona ' + v.chi], nomeP: ['persone', v => `ha rinominato ${v.da} in ${v.a}`], uni: ['persone', v => `ha unito due persone con lo stesso nome: ${v.chi}`], torna: ['persone', v => `ha rimesso ${v.chi} tra le persone: ha dei movimenti`],
    casTorna: ['cassa', () => 'ha riacceso la Cassa: ha dei movimenti'], casNo: ['cassa', () => 'ha spento la Cassa'], casInd: ['cassa', () => 'ha spento la Cassa e rimesso le spese com\'erano'],
    cas: ['cassa', v => { const L = [v.i && `${fmtV(v.i, v.val)} versati`, v.n && `${v.n === 1 ? '1 spesa passata' : v.n + ' spese passate'} alla Cassa (${elenco(v)})`].filter(Boolean).join(', '); return 'ha acceso la Cassa' + (L && ': ' + L); }],
    tiene: ['cassa', v => v.chi ? `ha affidato la cassa a ${v.chi}` : 'ha lasciato la cassa senza un nome'],
    link: ['link', v => v.m ? 'ha rinnovato i link' : 'ha rinnovato il link "partecipa"']
  };
  const frase = (k, v) => FRASI[k][1](v);
  // come si legge una voce: dal codice, se questa app lo conosce e i valori tornano; altrimenti dal testo
  const testoVoce = (l) => { if (l.k && Object.hasOwn(FRASI, l.k)) try { const x = frase(l.k, l.v || {}); if (!/undefined|NaN|\[object/.test(x)) return x.slice(0, 600); } catch { } return l.x || ''; };
  // tipo di una voce, dal codice o dal testo: vale anche per le voci della 0.1
  const VOCI = [['ha aggiunto la persona', 'persone'], ['ha aggiunto', 'aggiunta'], ['ha modificato', 'modifica'], ['ha eliminato', 'eliminazione'],
    ['ha ripristinato', 'ripristino'], ['ha chiuso', 'chiusura'], ['ha riaperto', 'riapertura'], ['ha segnato', 'pareggio'], ['ha confermato', 'pareggio'], ['ha tolto la spunta', 'ripristino'],
    ['ha approvato', 'approvazione'], ['ha rifiutato', 'rifiuto'], ['ha acceso la Cassa', 'cassa'], ['ha spento la Cassa', 'cassa'], ['ha riacceso la Cassa', 'cassa'], ['ha affidato la cassa', 'cassa'], ['ha rinnovato', 'link'],
    ['ha tolto', 'persone'], ['ha rinominato il conto', 'conto'], ['ha rinominato', 'persone'], ['ha unito', 'persone'], ['ha rimesso', 'persone'], ['ha fatto entrare', 'persone'], ['ha lasciato', 'persone']];
  const tipoVoce = (l) => typeof l === 'object' ? (Object.hasOwn(FRASI, l.k || '') ? FRASI[l.k][0] : tipoVoce(l.x || '')) : (VOCI.find(v => l.startsWith(v[0])) || [0, 'conto'])[1];

  // ---------- testo veloce ----------
  // parlato: "15 euro e 80" e "15 virgola 80" diventano 15,80; vale anche per dollari, sterline e franchi
  const parlato = (s) => s
    .replace(/(\d)[ \t]+virgola[ \t]+(\d{1,2})(?!\d)/gi, '$1,$2')
    .replace(/(\d+)[ \t]*(euro|€|dollari|sterline|franchi)[ \t]+e[ \t]+(?:(\d{1,2})[ \t]*(?:centesimi|cent)(?!\p{L})|(\d\d)(?![\d.,]*\d|[ \t]*(?:€|euro|dollari|sterline|franchi)))/giu, (_, a, v, x, y) => a + ',' + (x || y).padStart(2, '0') + ' ' + (v === '€' ? 'euro' : v));

  const piega = (s) => s.split('').map(ch => (ch.normalize('NFD').replace(/[̀-ͯ]/g, '')[0] || ch)).join('').toLowerCase();
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE_NUM = /(?<![\p{L}\d.,])(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?![\d])(\s*(?:€|euro|eur)\b|\s*€)?/gu;
  const RE_KW = /(?<![\p{L}])(per|tra|fra|tranne|escluso|esclusa|esclusi|escluse|senza|in|ad|a)\s+/gu; // "in" vale solo davanti a "cassa"
  const RE_FILL = /(?<![\p{L}])(?:ha|hanno|ho)\s+(?:pagato|speso|dato|anticipato|messo)(?![\p{L}])|(?<![\p{L}])(?:pagato|speso|dato|anticipato|euro|eur)(?![\p{L}])|€/giu;
  const RE_LEAD = /^(?:di|del|della|dello|dei|degli|delle|per|il|lo|la|i|le|gli|l'|un|una|uno|e|ed|-|:)\s*/i;

  function trovaNomi(p, pers) {
    const hit = [];
    const ord = [...pers].sort((a, b) => b.nome.length - a.nome.length);
    for (const x of ord) {
      const re = new RegExp('(?<![\\p{L}\\p{N}])' + esc(piega(x.nome.trim())) + '(?![\\p{L}\\p{N}])', 'gu');
      let m;
      while ((m = re.exec(p))) {
        const s = m.index, e = s + m[0].length;
        if (!hit.some(h => s < h.e && e > h.s)) hit.push({ id: x.id, s, e });
      }
    }
    return hit.sort((a, b) => a.s - b.s);
  }

  // divide su un separatore solo se entrambe le parti hanno un importo
  function spezza(riga, sep) {
    const parti = riga.split(new RegExp('(' + sep.source + ')', sep.flags)), out = [];
    for (let i = 0; i < parti.length; i += 2) {
      const x = parti[i], s = parti[i - 1] || '';
      if (out.length && (!/\d/.test(x) || !/\d/.test(out[out.length - 1]))) out[out.length - 1] += s + x;
      else out.push(x);
    }
    return out;
  }

  // la valuta scritta accanto all'importo, prima o dopo: torna la sigla e dove sta nel testo
  function valutaVicina(p, num, nomi, note) {
    const voci = [...SIGLE.keys(), ...note.map(piega)], sig = (x) => SIGLE.get(x) || note.find(v => piega(v) === x);
    const re = voci.sort((a, b) => b.length - a.length).map(esc).join('|'), fine = num.index + num[1].length;
    const d = p.slice(fine).match(new RegExp('^\\s*(' + re + ')(?![\\p{L}\\d])', 'u')), a = !d && p.slice(0, num.index).match(new RegExp('(?<![\\p{L}\\d])(' + re + ')\\s*$', 'u'));
    if (!d && !a) return null;
    const [s, e] = d ? [fine, fine + d[0].length] : [a.index, num.index];
    return nomi.some(h => s < h.e && e > h.s) ? null : { v: sig((d || a)[1]), s, e }; // una persona può chiamarsi come una valuta
  }

  function analizza(o, pers, ultimo, inizio, conCassa, valute) {
    const p = piega(o);
    const nomi = trovaNomi(p, conCassa ? [...pers, { id: CASSA, nome: 'cassa' }] : pers);
    const nums = [...p.matchAll(RE_NUM)];
    if (!nums.length) return { err: 'manca l\'importo' };
    if (nums.length > 1) return { err: 'più importi: separali con una virgola' };
    const num = nums[0];
    const gruppi = [];
    let km; RE_KW.lastIndex = 0;
    while ((km = RE_KW.exec(p))) {
      let pos = km.index + km[0].length; const ids = []; let fine = pos;
      for (;;) {
        const n = nomi.find(h => h.s === pos);
        if (!n) break;
        ids.push(n.id); fine = n.e;
        const sep = p.slice(fine).match(/^(\s*(?:,|&|\be\b|\bed\b)\s*|\s+)/);
        if (!sep) break; pos = fine + sep[0].length;
      }
      if (ids.length && (km[1] !== 'in' || ids.every(x => x === CASSA))) gruppi.push({ k: km[1], ids, s: km.index, e: fine });
      else if (!ids.length && !['a', 'ad', 'in'].includes(km[1])) {
        const sc = o.slice(km.index + km[0].length).match(/^([A-ZÀ-Ý][\p{L}']+)/u);
        if (sc) return { err: 'nome sconosciuto: ' + sc[1], nome: sc[1] };
      }
    }
    const dentro = (h) => gruppi.some(g => h.s >= g.s && h.e <= g.e);
    const liberi = nomi.filter(h => !dentro(h));
    let da;
    if (liberi.length > 1) return { err: 'più persone pagano: una riga ciascuno' };
    if (liberi.length) da = liberi[0].id;
    else {
      const sc = o.trim().match(/^([A-ZÀ-Ý][\p{L}']+)/u);
      // a metà riga: "Marta 5 ..." è una persona, "Caffè 5" no
      const ignoto = sc && /^\s*\S+\s+(?:\d|ha\s)/.test(o) && categoria(sc[1]) === 'altro';
      if (sc && (!ultimo || inizio || ignoto)) return { err: 'nome sconosciuto: ' + sc[1], nome: sc[1] };
      if (!ultimo) return { err: 'manca chi ha pagato' };
      da = ultimo;
    }
    const imp = parseImporto(num[1]);
    if (!imp) return { err: 'importo non valido' };
    const vic = valute && valutaVicina(p, num, nomi, valute.note), val = vic && vic.v !== sigla(valute.conto) ? { val: vic.v } : {};
    // descrizione: tolgo nomi, importo, gruppi, parole di riempimento
    const via = new Array(o.length).fill(false);
    const segna = (s, e) => { for (let i = s; i < e; i++) via[i] = true; };
    nomi.forEach(h => segna(h.s, h.e)); segna(num.index, num.index + num[0].length); gruppi.forEach(g => segna(g.s, g.e)); if (vic) segna(vic.s, vic.e);
    let d = o.split('').map((ch, i) => via[i] ? ' ' : ch).join('').replace(RE_FILL, ' ').replace(/\s+/g, ' ').trim();
    let prima; do { prima = d; d = d.replace(RE_LEAD, '').replace(/\s*(?:,|-|:|\be\b)$/i, '').trim(); } while (d !== prima);
    d = d ? d[0].toUpperCase() + d.slice(1) : '';
    const tutti = pers.map(x => x.id);
    const gA = gruppi.find(g => ['a', 'ad', 'in'].includes(g.k));
    const gP = gruppi.find(g => ['per', 'tra', 'fra'].includes(g.k));
    const gX = gruppi.find(g => ['tranne', 'escluso', 'esclusa', 'esclusi', 'escluse', 'senza'].includes(g.k));
    if (gA && !gP) {
      if (gA.ids.includes(da)) return { err: 'versamento a sé stessi' };
      return { tipo: 'versa', da, imp, ...val, per: gA.ids, desc: gA.ids.includes(CASSA) ? d.replace(/^(?:versa|versato|mette|messi)$/i, '') : d };
    }
    let per = (gP ? gP.ids : tutti).filter(x => x !== CASSA); // la Cassa paga o riceve, non ha mai una parte
    if (gX) per = per.filter(x => !gX.ids.includes(x));
    if (!per.length) return { err: 'nessuno con cui dividere' };
    return { tipo: 'spesa', da, imp, ...val, per, desc: d || 'Spesa' };
  }

  // valute: { conto, note } - la valuta del conto e le altre già usate lì; senza, si riconosce solo l'euro
  function testoVeloce(testo, pers, conCassa, valute) {
    const out = [];
    let ultimo = null;
    const righe = parlato(testo).split(/\n|;/).map(r => r.trim()).filter(r => r && !r.startsWith('#'));
    for (const r of righe) {
      const pezzi = spezza(r, /,(?!\d)/).flatMap(x => spezza(x, /\s+e\s+/i)).map(x => x.trim()).filter(Boolean);
      pezzi.forEach((x, i) => {
        const a = analizza(x, pers, ultimo, i === 0, conCassa, valute);
        a.src = x;
        if (!a.err) ultimo = a.da;
        out.push(a);
      });
    }
    return out;
  }

  function prompt(c, note) {
    const nomi = persone(c).map(p => p.nome).join(', ');
    return `Trasforma le note qui sotto in un elenco di movimenti per l'app romana.
Partecipanti: ${nomi}.
Valuta: ${c.valuta}.

Regole:
- una riga per movimento, senza altro testo;
- spesa divisa tra tutti: Nome importo descrizione;
- spesa divisa tra alcuni: Nome importo descrizione per Nome e Nome;
- spesa che esclude qualcuno: Nome importo descrizione tranne Nome;
- soldi dati da una persona ad altre: Nome a Nome importo;${haCassa(c) ? `
- soldi messi nella cassa comune: Nome importo in cassa;
- spesa pagata dalla cassa comune: cassa importo descrizione;` : ''}
- importi con la virgola decimale (es. 15,80);
- se un importo è in un'altra valuta, scrivi la sigla subito dopo (es. 15,80 ${sigla(c.valuta) === 'USD' ? 'GBP' : 'USD'}); non convertire nulla;
- usa solo i nomi dei partecipanti; se qualcosa non è chiaro, scrivilo in fondo in una riga che inizia con #.

Note:
${note || '[scrivi o incolla qui le tue note]'}`;
  }

  // ---------- esportazioni ----------
  const dataIt = (iso) => { const [y, m, d] = (iso || '').split('-'); return d ? `${d}/${m}/${y}` : ''; };

  const cambiUsati = (c) => Object.keys(c.cambi || {}).filter(v => movimenti(c).some(m => m.val === v)).sort();

  function testo(c) {
    const v = c.valuta, sal = saldi(c), mv = movimenti(c).sort(perData);
    const L = [`romana - ${c.nome}`, `Totale spese: ${fmtV(totaleSpese(c), v)}`, '', 'Movimenti'];
    const imp = (m) => fmtV(valore(c, m), v) + (m.val ? ` (${originale(c, m)})` : '');
    for (const m of mv) {
      if (m.tipo === 'versa') L.push(`${dataIt(m.data).slice(0, 5)} ${nomeDi(c, m.da)} → ${Object.keys(quoteDi(m)).map(k => nomeDi(c, k)).join(', ')}: ${imp(m)}${m.desc ? ' (' + m.desc + ')' : ''}`);
      else L.push(`${dataIt(m.data).slice(0, 5)} ${m.desc} - ${nomeDi(c, m.da)}: ${imp(m)}`);
    }
    const usate = cambiUsati(c); if (usate.length) L.push('', 'Cambi', ...usate.map(k => testoCambio(c, k, c.cambi[k].x)));
    L.push('', 'Saldi');
    sal.filter(s => s.id !== CASSA).forEach(s => L.push(`${s.nome}: ${s.saldo > 0 ? '+' : ''}${fmtV(s.saldo, v)}`));
    const k = cassa(c);
    if (k) L.push('', `Cassa: ${fmtV(k.dentro, v)}`, `Versati ${fmtV(k.versato, v)}, spesi ${fmtV(k.speso, v)}${k.reso ? ', resi ' + fmtV(k.reso, v) : ''}`);
    const pg = pagamenti(c);
    L.push('');
    if (!pg.length) L.push('Siete pari ✓');
    else { L.push('Per andare in pari'); pg.forEach(t => L.push(`${nomeDi(c, t.da)} → ${nomeDi(c, t.a)}: ${fmtV(t.imp, v)}`)); }
    return L.join('\n');
  }

  function csv(c) {
    const q = (s) => { if (/^[=+@-]/.test(s)) s = "'" + s; return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const n = (x) => x ? fmt(x) : '-';
    const pers = persone(c), R = [], k = cassa(c), col = (x) => k ? [x] : [], usate = cambiUsati(c), mesi = (x) => movimenti(c).some(m => cpOk(m.cp)) ? [x] : [], est = (...x) => usate.length ? x : []; // le colonne della valuta originale ci sono solo se servono
    R.push(['Movimenti']);
    R.push(['Data', 'Tipo', 'Descrizione', 'Pagato da', 'Importo', ...est('Originale', 'Valuta'), ...pers.map(p => q(p.nome)), ...col('Cassa'), ...mesi('Mesi coperti')]);
    const mv = movimenti(c).sort(perData);
    for (const m0 of mv) {
      const m = nelConto(c, m0), qq = quoteDi(m);
      R.push([dataIt(m.data), m.tipo === 'versa' ? 'Versamento' : 'Spesa', q(m.desc || ''), q(nomeDi(c, m.da)), n(m.imp), ...est(m.val ? n(m0.imp) : '-', m.val ? q(m.val) : '-'), ...pers.map(p => n(qq[p.id] || 0)), ...col(n(qq[CASSA] || 0)), ...mesi(cpOk(m.cp) ? testoCp(m.cp) : '-')]);
    }
    R.push(['', '', 'Totale spese', '', n(totaleSpese(c))]);
    R.push([]);
    R.push(['Saldi']);
    R.push(['Persona', 'Pagato', 'Quota', 'Versato', 'Ricevuto', 'Saldo']);
    saldi(c).filter(s => s.id !== CASSA).forEach(s => R.push([q(s.nome), n(s.pagato), n(s.quota), n(s.versato), n(s.ricevuto), n(s.saldo)]));
    R.push([]);
    if (k) R.push(['Cassa'], ['Versato in cassa', 'Speso dalla cassa', 'Reso', 'In cassa'], [n(k.versato), n(k.speso), n(k.reso), n(k.dentro)], []);
    R.push(['Pareggio']);
    R.push(['Da', 'A', 'Importo']);
    pagamenti(c).forEach(t => R.push([q(nomeDi(c, t.da)), q(nomeDi(c, t.a)), n(t.imp)]));
    R.push([]);
    R.push(['Valuta', q(c.valuta)]);
    if (usate.length) R.push([], ['Cambi'], ['Valuta', `Per 1 ${c.valuta}`], ...usate.map(v => [q(v), fmtCambio(c.cambi[v].x)]));
    return '﻿' + R.map(r => r.join(';')).join('\r\n');
  }

  function nuovoConto(nome, valuta, nomi, conCassa) {
    const t = Date.now();
    const c = { id: uid(), v: 1, nome, valuta: valuta || '€', arr: 1, stato: 'aperto', creato: t, uf: { nome: t, valuta: t, arr: t, stato: t },
      persone: nomi.map(n => n.id ? { id: n.id, nome: n.nome, u: t } : { id: uid(), nome: n, u: t }), mov: [], log: [] };
    if (conCassa) { c.persone.push({ id: CASSA, nome: 'Cassa', u: t }); c.v = 2; }
    return c;
  }

  // conti di prova: uno alla romana, uno con la Cassa
  function esempio(oggi, ieri, conCassa) {
    const c = nuovoConto(conCassa ? 'Montagna di esempio' : 'Gita di esempio', '€', ['Anna', 'Luca', 'Sara', 'Paolo'], conCassa);
    const [a, l, s, p] = c.persone.map(x => x.id), tutti = [a, l, s, p];
    (conCassa ? [...tutti.map(x => ['versa', x, 6000, FISSI.quota, [CASSA], ieri]), ['spesa', CASSA, 8400, 'Spesa al supermercato', tutti, ieri], ['spesa', CASSA, 5200, 'Benzina', tutti, ieri],
      ['spesa', l, 2400, 'Rifugio', tutti, oggi], ['spesa', CASSA, 4800, 'Cena', tutti, oggi]]
      : [['spesa', l, 4000, 'Benzina', tutti, ieri], ['spesa', s, 1240, 'Casello', tutti, ieri], ['spesa', a, 9600, 'Cena', tutti, ieri],
        ['spesa', p, 2700, 'Aperitivo', [a, l, p], oggi], ['spesa', s, 3200, 'Museo', tutti, oggi], ['versa', p, 2000, '', [a], oggi]])
      .forEach(([tipo, da, imp, desc, per, data], i) => c.mov.push({ id: uid(), c: c.creato + i, u: c.creato + i, tipo, imp, da, desc, data, div: 'uguale', per, quote: null }));
    return c;
  }

  // un appartamento in tre, da un anno e poco più: affitto anticipato da una persona, bollette, imprevisti
  function esempioCasa(oggi) {
    const c = nuovoConto('Appartamento di esempio', '€', ['Anna', 'Luca', 'Sara']), [a, l, s] = c.persone.map(x => x.id), tutti = [a, l, s]; c.icona = 'casa'; c.uf.icona = c.creato;
    const L = [], GAS = [118, 104, 82, 46, 24, 18, 15, 14, 19, 38, 77, 109]; // il gas segue le stagioni
    for (let i = -13; i <= 0; i++) {
      const m0 = piuM(iniM(oggi), i), k = +m0.slice(5, 7), g = (d) => piuG(m0, d - 1), sp = (d, da, imp, desc, cp) => L.push(['spesa', da, imp, desc, tutti, g(d), cp]);
      sp(1, a, 90000, 'Affitto'); L.push(['versa', l, 30000, 'Affitto', [a], g(2)], ['versa', s, 30000, 'Affitto', [a], g(3)]);
      sp(5, l, 2790, 'Internet'); sp(8, s, 6240 + (k * 731) % 1900, 'Supermercato'); sp(21, l, 5480 + (k * 977) % 2300, 'Supermercato'); sp(27, a, 1799, 'Netflix');
      const due = { da: piuM(m0, -1).slice(0, 7), n: 2 }; // le bollette coprono due mesi: quello prima e questo
      if (k % 2) sp(12, s, 7150 + (k * 613) % 2400, 'Bolletta luce', due); else sp(14, l, (GAS[k - 1] + GAS[(k + 10) % 12]) * 100, 'Bolletta gas', due);
      if (k % 3 === 0) sp(18, a, 13500, 'Condominio'); if (k === 6) sp(16, s, 18600, 'Tari'); if (i === -9) sp(11, l, 12000, 'Idraulico'); if (i === -4) sp(24, s, 38900, 'Lavatrice');
    }
    L.filter(x => x[5] <= oggi).forEach(([tipo, da, imp, desc, per, data, cp], i) => c.mov.push({ id: uid() + i, c: c.creato + i, u: c.creato + i, tipo, imp, da, desc, data, div: 'uguale', per: [...per], quote: null, ...(cp && { cp }) }));
    c.ric = ['Internet', 'Netflix'].map(d => { const m = c.mov.filter(m => m.desc === d).pop(), r = regolaDa(m, 1, oggi, c.creato); m.rc = r.id; return r; }); // queste entrano da sole
    return c;
  }

  return { differenzeV, testoDif, testoCosa, istanza, testoIst, testoOgni, frase, testoVoce, FRASI, FISSI, fisso, OGNI, RIPETE, cpOk, testoCp, regole, prossima, daRegola, regolaDa, inserisci, MAXRIC, idRic, sfoltisci, analisi, ricorrenti, piuM, DELLA_CASA, versioneProp, estranea, esempioCasa, VALUTE, troppo, ostacolo, sigla, cambioDi, segnaCambio, nelConto, valore, originale, parseCambio, cambioBCE, fmtCambio, testoCambio, inverso, valutaFissa, cambiUsati, percentuali, converti, pagato, segnato, daRifiutare, CASSA, VD, VISTA, haCassa, cassa, passabili, accendi, spegni, vietato, vedi, proposte, inAttesa, movProposto, conPersone, proponi, decidi, rifiutaTutte, impatto, confronto, novita, versione, troppoNuovo, controllaProposta, canonico, forma, ultimaOra, cassetta, partecipa, CAT, categoria, catDi, chiaveNome, canonica, sistema, entrabili, entra, esci, perTesto, perData, differenze, tipoVoce, parlato, controlla, fatti, pagamenti, spunta, estratto, esempio, uid, parseImporto, fmt, fmtV, persone, movimenti, nomeDi, usata, quoteDi, saldi, totaleSpese, pareggio, unisci,
    testoVeloce, prompt, testo, csv, nuovoConto, dataIt };
})();
if (typeof module !== 'undefined') module.exports = P;

