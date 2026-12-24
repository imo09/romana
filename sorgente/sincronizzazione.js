// ---------- conto online ----------
// Il servizio conserva il conto già cifrato qui: la chiave (kc) sta solo nel link, dopo il "#", e il browser non la manda a nessuno.
// S.rete[id]: cod e kc, km (solo chi modifica) e kp; ver, np e h dicono a che punto è questa copia; mie sono le proposte fatte da questo telefono
const SERV = 'https://romana.nautargo.workers.dev';
const b64u = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); const b = atob(s + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, ch => ch.charCodeAt(0)); };
const aCaso = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const impronta = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
const copiaDi = (x) => JSON.parse(JSON.stringify(x));
const MAX_APERTO = 2e7; // un contenuto che si gonfia oltre misura non è un conto
async function passa(u8, flusso) {
  const lett = new Blob([u8]).stream().pipeThrough(flusso).getReader(), pezzi = []; let n = 0;
  for (; ;) { const { done, value } = await lett.read(); if (done) break; n += value.length; if (n > MAX_APERTO) { lett.cancel(); throw guaio('guasto'); } pezzi.push(value); }
  return new Uint8Array(await new Blob(pezzi).arrayBuffer());
}
const chiaveAes = (kc, uso) => crypto.subtle.importKey('raw', unb64u(kc), 'AES-GCM', false, [uso]);
const legato = (dove) => new TextEncoder().encode(dove); // il contenuto vale solo per quel conto o per quella proposta
async function cifra(r, x, dove = r.cod) {
  const d = new TextEncoder().encode(JSON.stringify(x));
  return 'CompressionStream' in window ? cifraByte(r, await passa(d, new CompressionStream('deflate-raw')), dove, 1) : cifraByte(r, d, dove);
}
async function cifraByte(r, d, dove, z = 0) { // z: il contenuto è compresso
  const iv = crypto.getRandomValues(new Uint8Array(12)), chiaro = new Uint8Array(d.length + 1); chiaro[0] = z; chiaro.set(d, 1);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: legato(dove) }, await chiaveAes(r.kc, 'encrypt'), chiaro)), tutto = new Uint8Array(12 + c.length);
  tutto.set(iv); tutto.set(c, 12); return b64u(tutto);
}
async function decifraByte(r, s, dove, max) { // max: byte già pronti, come una foto. Compressa non è mai
  try {
    const u = unb64u(s), d = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: legato(dove) }, await chiaveAes(r.kc, 'decrypt'), u.subarray(12)));
    if (max && (d[0] || d.length > max)) throw 0;
    return d[0] ? await passa(d.subarray(1), new DecompressionStream('deflate-raw')) : d.subarray(1);
  } catch { throw guaio('guasto'); }
}
async function decifra(r, s, dove = r.cod) { const d = await decifraByte(r, s, dove); try { return JSON.parse(new TextDecoder().decode(d)); } catch { throw guaio('guasto'); } }
const guaio = (nome, altro) => Object.assign(new Error(nome), altro);
async function chiedi(r, metodo, strada = '', x, chiave = r.km || r.kp) {
  let q, y;
  try {
    q = await fetch(`${SERV}/c${strada === null ? '' : '/' + r.cod + strada}`, { method: metodo, cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit', signal: AbortSignal.timeout?.(strada?.startsWith('/f/') ? 90000 : 20000),
      headers: { ...(strada !== null && { Authorization: 'Bearer ' + chiave }), ...(x && { 'Content-Type': 'application/json' }) }, body: x && JSON.stringify(x) });
    if (q.status === 204) return null;
    y = await q.json();
  } catch { throw guaio('rete'); }
  if (q.ok) return y;
  throw guaio(typeof y?.err === 'string' ? y.err : 'servizio', { fra: +q.headers.get('retry-after') || 0 });
}
// legge un conto arrivato dal servizio: se è di una versione più nuova o non torna, non si tocca nulla
async function leggiConto(r, dati) {
  const x = await decifra(r, dati); if (P.troppoNuovo(x?.c)) throw guaio('vecchia');
  const c = P.controlla(x?.c); if (!c) throw guaio('guasto');
  return { c, kp: typeof x.kp === 'string' && /^[\w-]{20,64}$/.test(x.kp) ? x.kp : '' };
}
const preparaDati = (r, c, kp = r.kp) => cifra(r, { kp, c: { ...c, v: P.versione(c) } });

// ---------- giro di aggiornamento ----------
const GIRI = {}; // per conto, solo in memoria: corsa in atto, tentativi andati male, quando riprovare
const giro = (id) => GIRI[id] || (GIRI[id] = { corsa: null, male: 0, poi: 0, ult: 0 });
const FERMI = ['chiave', 'assente', 'vecchia', 'guasto', 'grande']; // finché durano non si insiste
// il segno di un telefono: chi modifica riceve s, gli altri nel conto vedono solo la sua impronta. Così nessuno può cambiare o ritirare la proposta di un altro
const segnoDi = async (s) => (await impronta(s)).slice(0, 32);
const daMandare = (id) => { const r = S.rete[id], c = S.conti[id]; return !!r && !!c && (r.km ? P.forma(c) !== r.h : Object.keys(r.mie || {}).some(k => (c.prop || []).some(p => p.id === k && p.u > r.mie[k]))); };
function sincro(id, forza) {
  const g = giro(id), r = S.rete[id]; if (!r || !S.conti[id] || (r.st && !forza)) return Promise.resolve(false);
  if (g.corsa) { g.ancora = true; return g.corsa; }
  g.ult = ora();
  return g.corsa = (async () => {
    const era = [r.st, !!g.male].join();
    try {
      do { g.ancora = false; await allinea(id); } while (g.ancora);
      g.male = g.poi = 0; const x = S.rete[id]; if (x) delete x.st; g.t = ora(); giroFoto(id);
    } catch (e) {
      const n = e.message === 'richiesta' || e.message === 'ruolo' ? 'guasto' : e.message, x = S.rete[id];
      if (FERMI.includes(n)) { if (x) { x.st = n; if (n === 'assente') for (const k in x.mie) x.mie[k] = 0; } } // tolto dall'online con le proposte che aspettavano: se torna, si rimandano
       else { g.male++; g.poi = ora() + Math.max(e.fra * 1000 || 0, Math.min(3e5, 5000 * 2 ** g.male)); }
    }
    g.corsa = null; const x = S.rete[id]; if (x && [x.st, !!g.male].join() !== era) { salva(); aggiornaSchermo(); }
    else if (['condividi', 'proposta'].includes(top()?.t)) aggiornaSchermo();
    if (x?.sp && !daMandare(id)) delete x.sp;
    battito(); return !!x && !x.st && !g.male;
  })();
}
async function allinea(id) {
  for (let i = 0; i < 8; i++) {
    let r = S.rete[id]; if (!r || !S.conti[id]) return;
    const { cod } = r, mod = !!r.km, ch = r.km || r.kp, stessa = () => { r = S.rete[id]; return !!r && !!S.conti[id] && r.cod === cod && (r.km || r.kp) === ch; };
    let g, rem = null, kp = '', L = [], prese = [], dati = null, nuove = 0; const fuori = [];
    try { g = await chiedi(r, 'GET', `?ver=${r.ver || 0}${mod ? '&np=' + (r.np || 0) : ''}`); }
    catch (e) {
      if (e.message !== 'chiave' || !S.rete[id]) throw e;
      if (!stessa()) continue; // la chiave è cambiata mentre si chiedeva
      if (mod && r.att?.km) { Object.assign(r, r.att); delete r.att; continue; } // rinnovo riuscito, ma la risposta si era persa
      throw e;
    }
    if (g) {
      ({ c: rem, kp } = await leggiConto(r, g.dati)); if (rem.id !== id) throw guaio('guasto');
      for (const q of (g.prop || []).slice(0, 200)) { // il resto al giro dopo
        let x = null; try { x = await decifra(r, q.dati, cod + '/' + q.id); } catch { }
        if (x && x.v > P.VD && ++nuove <= 50) continue; // fatta da una versione più nuova: resta lì per chi la sa leggere, ma non fino a riempire la cassetta
        const p = x && !(x.v > P.VD) && P.controllaProposta(x.p); if (p && p.id === q.id) { delete p.fk; if (typeof x.s === 'string' && x.s) p.fk = await segnoDi(x.s); L.push(p); }
        prese.push([q.id, q.n]);
      }
    }
    const segno = !mod && rem && r.seg ? await segnoDi(r.seg) : '';
    if (!stessa()) continue;
    let c = S.conti[id];
    if (!mod) {
      if (rem) {
        const mie = r.mie || {}, n = P.partecipa(rem, c, Object.keys(mie)), rim = r.rim = r.rim || {};
        for (const k in mie) {
          const q = (rem.prop || []).find(p => p.id === k), l = (c.prop || []).find(p => p.id === k), data = !!l && l.u <= mie[k];
          if (!q) { // consegnata ma non ancora nel conto: si rimanda, chi modifica la riconosce. Non all'infinito: può essere troppo vecchia, o aspettare posto
            if (l?.del && data) delete mie[k]; else if (!data) mie[k] = 0; else if ((rim[k] = (rim[k] || 0) + 1) <= 5) mie[k] = 0;
          } else if (l?.del && data && !q.del && q.stato === 'attesa' && (!q.fk || q.fk === segno)) mie[k] = 0; // ritirata qui, ma il ritiro si è perso per strada
          else if (q.del || q.stato === 'ok' || (q.stato === 'no' && !(n.prop || []).find(p => p.id === k)?.del)) delete mie[k];
        }
        for (const k in rim) if (!(k in mie)) delete rim[k]; if (!Object.keys(rim).length) delete r.rim;
        r.ver = g.ver; riscrivi(c, n); salva();
      }
      const p = (c.prop || []).find(p => p.id in (r.mie || {}) && p.u > r.mie[p.id]); if (!p) return;
      const u = p.u; await chiedi(r, 'PUT', '/p/' + p.id, { dati: await cifra(r, { v: P.versioneProp(p), p, s: r.seg }, cod + '/' + p.id) });
      if (stessa() && r.mie && p.id in r.mie) { r.mie[p.id] = u; salva(); }
      i--; continue;
    }
    // chi modifica: unisce, poi manda solo se qualcosa è diverso
    let u = rem ? P.unisci(c, rem).c : copiaDi(c); if (L.length) { u = P.cassetta(u, L, ora(), fuori); prese = prese.filter(x => !fuori.includes(x[0])); } // troppe in attesa insieme: quelle in più restano nel servizio
    P.inserisci(u, oggi()); // le ricorrenti entrano qui, sui dati appena letti: se un altro telefono l'ha già fatto, ci sono già
    u = P.controlla(u); if (!u) throw guaio('guasto');
    riscrivi(c, u); if (kp) r.kp = kp; const np = fuori.length ? -1 : g ? g.np : r.np; // -1: al prossimo giro si riguarda la cassetta
    if (g) { r.ver = g.ver; r.h = P.forma(P.sfoltisci(rem)); } // togliere le proposte vecchie non basta per salvare: con un'app che le rimette non si finirebbe mai
    const h = P.forma(c); if (h === r.h && !prese.length) { r.np = np; if (g) salva(); return; }
    dati = await preparaDati(r, c); if (!stessa()) continue;
    try { g = await chiedi(r, 'PUT', '', { ver: r.ver || 0, dati, prese }); }
    catch (e) { if (e.message === 'versione' || (e.message === 'chiave' && S.rete[id] && !stessa())) continue; throw e; }
    if (!stessa()) continue;
    r.ver = g.ver; r.h = h; r.np = np; salva();
    if (P.forma(S.conti[id]) === h) return; // altrimenti nel frattempo è cambiato: un altro giro
  }
  throw guaio('rete'); // troppi salvataggi insieme: si riprova fra poco
}
// il conto nuovo prende il posto di quello vecchio nello stesso oggetto: chi lo stava usando non se ne accorge
function riscrivi(c, n) {
  if (P.canonico(c) === P.canonico(n)) return;
  const gia = new Set(c.log.map(l => l.id)), nov = n.log.filter(l => !gia.has(l.id)).map(l => l.id);
  if (nov.length) S.nov[c.id] = [...(S.nov[c.id] || []), ...nov].slice(-60);
  for (const k in c) delete c[k]; Object.assign(c, n); if (S.me[c.id]) S.me[c.id] = P.canonica(c, S.me[c.id]);
  salva(); aggiornaSchermo(); avvisaSole(c, nov);
}
// le ricorrenti di un conto che sta solo su questo telefono: all'avvio, tornando sull'app e quando cambia il giorno
function soleQui() {
  for (const id in S.conti) { const c = S.conti[id], r = S.rete[id]; if (ro(c) || (r && !['assente', 'chiave'].includes(r.st)) || !P.regole(c).length) continue; const n = copiaDi(c); if (P.inserisci(n, oggi()).length) riscrivi(c, n); }
}
// l'avviso resta nella campanella; se l'app è aperta lo si dice anche subito
function avvisaSole(c, nov) {
  const L = c.log.filter(l => l.k === 'auto' && nov.includes(l.id)); if (!L.length) return;
  const qui = U.vista === 'conto' && S.ultimo === c.id, m = L[0].v?.m || {}; toast(`${qui ? '' : c.nome + ': '}${L.length === 1 ? `aggiunta ${m.d || (m.a ? 'un versamento' : 'una spesa')}, ${P.fmtV(m.i || 0, m.val)}` : L.length + ' ricorrenti aggiunte'}`.replace(/^./, x => x.toUpperCase()), 'Vedi', () => { if (!S.conti[c.id]) return; if (!(U.vista === 'conto' && S.ultimo === c.id)) mostraConto(c.id); if (top()?.t !== 'avvisi') A.avvisi(); });
}
// quando: aprendo, tornando sull'app, dopo ogni modifica, e a intervalli mentre lo schermo è acceso
let tB, tS, tocco = ora();
function battito() {
  clearTimeout(tB); if (document.hidden) return; soleQui();
  const n = ora(), qui = U.vista === 'conto' && S.ultimo; let fra = 6e4;
  for (const id in S.rete) { // anche un conto fermo ogni tanto si riprova: può essere tornato online
    const g = giro(id), r = S.rete[id]; if (!S.conti[id]) continue;
    const ogni = r.st ? (id === qui ? 6e4 : 18e5) : id === qui ? (n - tocco > 3e5 ? 6e4 : 1e4) : qui ? 3e5 : 6e4; // il conto aperto ogni 10 secondi; dopo 5 minuti senza toccare nulla, ogni minuto
    const quando = Math.max(g.ult + (r.sp && !r.st ? 2000 : ogni), g.poi); // mai a raffica
    if (quando <= n && !g.corsa) { sincro(id, true); fra = Math.min(fra, ogni); } else fra = Math.min(fra, quando - n);
  }
  tB = setTimeout(battito, Math.max(1000, fra + 20));
}
const tuttiSubito = () => { for (const id in GIRI) GIRI[id].poi = GIRI[id].ult = 0; battito(); };
const toccato = () => { const fermo = ora() - tocco > 3e5; tocco = ora(); if (fermo) tuttiSubito(); };
const presto = () => { clearTimeout(tS); tS = setTimeout(() => { for (const id in S.rete) if (S.rete[id].sp && ora() >= giro(id).poi) sincro(id); }, 700); };

// ---------- mettere online, rinnovare, togliere ----------
const NOPE = { rete: 'Serve la rete: riprova fra poco', troppe: 'Troppe richieste: riprova fra poco', grande: 'Il conto è troppo grande per andare online', chiave: 'Questo link è stato rinnovato: chiedi quello nuovo', assente: 'Questo conto non è più online', vecchia: 'Aggiorna romana per aprire questo conto', guasto: 'Link non valido' };
const perche = (e) => NOPE[e.message] || 'Il servizio non risponde: riprova fra poco';
async function mettiOnline(c) { // la prima volta, oppure di nuovo con gli stessi link se il servizio non lo ha più
  const id = c.id, r = S.rete[id] ? { ...S.rete[id] } : S.tent[id] = S.tent[id] || { cod: aCaso(16), kc: aCaso(32), km: aCaso(16), kp: aCaso(16) };
  try {
    const n = P.controlla(copiaDi(c)); if (!n) { toast('Questo conto ha dati che non tornano: non può andare online'); return false; }
    salva(); const y = await chiedi(r, 'POST', null, { cod: r.cod, dati: await preparaDati(r, n), hm: await impronta(r.km), hp: await impronta(r.kp) });
    if (!S.conti[id]) return false;
    giroF(id).da = true; // conto appena nato: le foto devono salire
    delete S.tent[id]; delete r.st; S.rete[id] = { ...r, ver: y.ver, np: 0, h: y.ver ? P.forma(n) : '' }; giro(id).male = 0; salva(); sincro(id); return true;
  } catch (e) { toast(e.message === 'esiste' ? 'Il link è stato rinnovato: può rimetterlo online chi ha quello nuovo' : perche(e)); return false; }
}
// quello vecchio smette subito di funzionare. Chi modifica conosce anche il link "partecipa": rinnovando il primo cambiano tutti e due
async function rinnovaLink(id, tutti) {
  try {
    for (let i = 0; i < 5; i++) {
      if (!await sincro(id)) break;
      let r = S.rete[id]; const c = S.conti[id], h = P.forma(c), vecchio = r.att && !!r.att.km === !!tutti && r.att, att = vecchio || { kp: aCaso(16), ...(tutti && { km: aCaso(16) }) }, kp = att.kp; // un tentativo rimasto a metà si riprende con le stesse chiavi
      r.att = att; salva();
      try {
        const y = await chiedi(r, 'PUT', '', { ver: r.ver, dati: await preparaDati(r, c, kp), hp: await impronta(kp), ...(tutti && { hm: await impronta(att.km) }) });
        r = S.rete[id]; if (!r) return false; Object.assign(r, att, { ver: y.ver, h }); delete r.att;
        cambia(S.conti[id], () => { }, ['link', { m: tutti ? 1 : 0 }]); return true;
      } catch (e) { if (e.message !== 'versione') throw e; }
    }
    toast(NOPE.rete);
  } catch (e) { toast(perche(e)); }
  return false;
}
async function togliOnline(id) {
  try { await chiedi(S.rete[id], 'DELETE'); } catch (e) { if (e.message !== 'assente') { toast(perche(e)); return; } }
  const r = S.rete[id]; if (r) { r.st = 'assente'; r.ver = r.np = 0; r.h = ''; } salva(); render(); toast('Il conto non è più online'); // le chiavi restano: rimettendolo online i link sono gli stessi
}

// ---------- link ----------
const indirizzo = () => location.href.split(/[?#]/)[0];
const linkDi = (r, m) => `${indirizzo()}#${m}=${r.cod}.${r.kc}.${m === 'm' ? r.km : r.kp}`; // m: modifica, p: partecipa
const cercaLink = (t) => t.match(/(?:^|#)([mp])=([\w-]{22})\.([\w-]{43})\.([\w-]{20,64})(?![\w-])/) || (/(?:^|#)[evp]=[zj][\w-]{20}/.test(t) ? ['vecchio'] : null);
function mostraConto(id) { S.ultimo = id; U.vista = 'conto'; U.tab = 'mov'; U.fogli = []; salva(); render(); }
// il link di un conto che c'è già. La chiave che si ha non si butta mai per una che non funziona, e nessuna modifica sparisce senza dirlo
async function apriMio(id, m, r, mod, k) {
  const q0 = S.rete[id] || S.cestino[id].rete, noto = mod ? q0.km === k : q0.km ? q0.st !== 'chiave' : q0.kp === k; let y = null, c = null, kp = '';
  if (!noto) { // una chiave diversa: prima si prova, poi si cambia
    try { y = await chiedi(r, 'GET', '?ver=0'); if (!y) throw guaio('servizio'); ({ c, kp } = await leggiConto(r, y.dati)); }
    catch (e) {
      if (!FERMI.includes(e.message)) { if (top()?.t === 'apriLink') toast(perche(e)); else apri({ t: 'apriLink', txt: indirizzo() + '#' + m[0].replace(/^#/, ''), nota: perche(e) }); return false; }
      riprendi(id); mostraConto(id); tuttiSubito(); if (S.rete[id].st) apri({ t: 'linkNo', e: e.message }); else toast(e.message === 'chiave' ? 'Quel link è vecchio: qui resta quello nuovo' : perche(e)); return true;
    }
  }
  const torna = riprendi(id), q = S.rete[id], era = q.km;
  const vai = () => {
    if (!noto) { if (mod) q.km = k; else { delete q.km; delete q.att; } q.kp = kp || (mod ? q.kp : k); q.ver = q.np = 0; q.h = ''; delete q.st; }
    delete S.ro[id]; mostraConto(id); tuttiSubito(); sincro(id, true);
    if (!mod && q.km) return apri({ t: 'giaModifica' }); // il link "partecipa" dove c'è già quello di modifica: i permessi sono del telefono, non della scheda
    toast(!era && q.km ? 'Ora puoi modificare questo conto' : torna ? 'Conto ripristinato' : 'Conto già aperto');
  };
  const perse = !noto && !mod && era ? mancanti(S.conti[id], c) : 0; if (!perse) { vai(); return true; }
  mostraConto(id); apri({ t: 'conferma', tit: 'Ora partecipi', testo: `Con questo link leggi e proponi: la copia online prende il posto della tua e ${perdi(perse)}. Per tenerle chiedi il link di modifica nuovo, oppure salvane prima una copia da Condividi, File.`, ok: 'Continua', neg: true, azione: vai });
  return true;
}
const mancanti = (loc, c) => loc.log.filter(l => l.a !== 'romana' && !c.log.some(x => x.id === l.id)).length;
const perdi = (n) => `perdi ${n === 1 ? '1 modifica che lì non c\'è' : n + ' modifiche che lì non ci sono'}`;
async function apriLink(m) {
  if (m[0] === 'vecchio') { apri({ t: 'linkNo', e: 'vecchio' }); return false; }
  const [, tipo, cod, kc, k] = m, mod = tipo === 'm', r = { cod, kc, [mod ? 'km' : 'kp']: k };
  const mio = Object.keys(S.rete).find(id => S.rete[id].cod === cod && S.conti[id]) || Object.keys(S.cestino).find(id => S.cestino[id].rete?.cod === cod);
  if (mio) return apriMio(mio, m, r, mod, k);
  toast('Apro il conto');
  let c, kp, y;
  try { y = await chiedi(r, 'GET', '?ver=0'); if (!y) throw guaio('servizio'); ({ c, kp } = await leggiConto(r, y.dati)); }
  catch (e) { // senza rete il link non si perde
    if (FERMI.includes(e.message)) apri({ t: 'linkNo', e: e.message }); else if (top()?.t === 'apriLink') toast(perche(e)); else apri({ t: 'apriLink', txt: indirizzo() + '#' + m[0].replace(/^#/, ''), nota: perche(e) });
    return false;
  }
  const rete = { ...r, kp: kp || r.kp, ver: 0, np: 0, h: '' }, id = c.id, cest = !S.conti[id] && riprendi(id), loc = S.conti[id];
  if (!mod) rete.kp = k;
  const entra = () => {
    const l = S.conti[id], porta = l && !mod ? Object.keys(S.rete[id]?.mie || {}) : []; if (!l || !mod) { S.conti[id] = porta.length ? P.partecipa(c, l, porta) : c; if (!l) letti(c); }
    if (l && !mod && S.rete[id]) Object.assign(rete, copiaDi({ seg: S.rete[id].seg, sue: S.rete[id].sue }));
    if (porta.length) rete.mie = Object.fromEntries(porta.map(k => [k, 0])); // le proprie proposte in attesa passano al link nuovo
    if (S.me[id]) S.me[id] = P.canonica(S.conti[id], S.me[id]);
    S.rete[id] = rete; delete S.ro[id]; giro(id).male = giro(id).poi = 0; mostraConto(id); sincro(id); toast('Conto aperto'); chiediSpazio();
    if (mod && !io(C())) apri({ t: 'chiSei' });
  };
  if (!loc || (cest && !mod)) { entra(); return true; }
  // la stessa copia è già qui per altra via (un file, un backup, un altro link): si passa a questa solo se lo si vuole
  const mancano = mancanti(loc, c);
  if (!S.rete[id] && !mancano) { entra(); return true; }
  apri({ t: 'conferma', tit: 'Hai già questo conto', testo: (S.rete[id] ? 'Sul telefono è collegato a un altro link. ' : '') + (mod ? 'Continuando, le due copie si uniscono e da ora vale questo link.' : `Con questo link partecipi: la copia online prende il posto della tua${mancano ? ` e ${perdi(mancano)}` : ''}.`), ok: 'Continua', neg: !mod && !!mancano, azione: entra });
  return true;
}
function daLink() {
  const m = cercaLink(location.hash), q = new URLSearchParams(location.hash.startsWith('#?') ? location.hash.slice(1) : location.search), t = [q.get('titolo'), q.get('testo'), q.get('link')].filter(Boolean);
  if (!m && !t.length) return;
  history.replaceState(history.state, '', location.pathname);
  if (m) return apriLink(m);
  // testo condiviso verso l'app (Android)
  const l = cercaLink(t.join(' ')); if (l) return apriLink(l);
  if (!C() || C().stato === 'chiuso') return toast('Apri prima un conto');
  const txt = q.get('testo') || t[0], vai = () => apri({ t: 'veloce', txt });
  U.vista = 'conto'; render(); if (pronto(C(), vai)) vai();
}

// ---------- conti da file ----------
// un conto letto da un file non tocca nulla finché non lo si accetta: qui si calcola come diventerebbe la copia di questo telefono
function prepara(inc) {
  const cest = riprendi(inc.id), loc = S.conti[inc.id], r = P.unisci(loc, inc);
  return { ...r, loc, nuovo: !loc || cest, uguale: !!loc && P.forma(loc) === P.forma(r.c) };
}
const reteOk = (r) => r && /^[\w-]{22}$/.test(r.cod) && /^[\w-]{43}$/.test(r.kc) && [r.km || r.kp, r.kp || r.km].every(k => /^[\w-]{20,64}$/.test(k)) ? { cod: r.cod, kc: r.kc, ...(r.km && { km: r.km }), ...(r.kp && { kp: r.kp }), ver: 0, np: 0, h: '' } : null;
function promuovi(id, d) { // il backup di chi modifica, su un telefono che partecipa allo stesso conto: arriva la chiave per modificare
  const r = S.rete[id], x = reteOk(d?.rete?.[id]); if (r && !r.km && x?.km && x.cod === r.cod) { r.km = x.km; r.ver = r.np = 0; r.h = ''; delete r.st; }
}
function accogli(r, d = {}) { // un backup porta anche i collegamenti: il conto torna ad aggiornarsi da solo
  const c = r.c, id = c.id, gia = new Set(r.loc?.log.map(l => l.id)), rete = !S.rete[id] && reteOk(d.rete?.[id]), me = d.me?.[id];
  S.conti[id] = c; if (rete) { S.rete[id] = rete; delete S.ro[id]; }
  if (!S.me[id] && typeof me === 'string') S.me[id] = me; if (S.me[id]) S.me[id] = P.canonica(c, S.me[id]);
  if (r.nuovo) letti(c); else S.nov[id] = [...(S.nov[id] || []), ...c.log.filter(l => !gia.has(l.id)).map(l => l.id)].slice(-60);
}
function concludi(r, d) {
  accogli(r, d); mostraConto(r.c.id); tuttiSubito();
  toast(r.nuovo ? 'Conto aperto' : r.uguale ? 'Conto già aggiornato' : 'Conto aggiornato');
  if (!ro(C()) && !io(C())) apri({ t: 'chiSei' });
  chiediSpazio(); return true;
}
const siAggiorna = (id) => !!S.rete[id] && !S.rete[id].km && !S.rete[id].st; // chi partecipa ha già il conto online: un file non può cambiarlo
function ricevi(inc, d) { promuovi(inc.id, d); // se il conto c'è già e qualcosa cambia, prima si mostra l'anteprima
  if (siAggiorna(inc.id)) { mostraConto(inc.id); toast('Questo conto si aggiorna già da solo'); return false; }
  const r = prepara(inc);
  if (r.nuovo || r.uguale) return concludi(r, d);
  mostraConto(r.loc.id); apri({ t: 'arrivo', r, inc, d }); return true;
}
