// ---------- foto degli scontrini ----------
// Una per movimento: nel movimento c'è solo il suo codice (m.foto) e l'ora in cui è cambiata (m.fu). L'immagine sta in un archivio a parte
// del telefono (IndexedDB) e, se il conto è online, nel servizio, cifrata con la chiave del conto. Le altre si scaricano quando si aprono.
// Ogni riga: { id, conto, dati: byte del jpeg, orf: da quando nessuno la nomina }
const LATO = 1600, PESO = 230000, MAX_JPEG = 320000; // lato lungo in punti, byte: il servizio accetta foto fino a circa 300 KB
const ORFANA = 7 * GIORNO; // una foto non più nominata aspetta una settimana: un telefono rimasto indietro può ancora volerla
const Archivio = (() => {
  let db; const mem = new Map(); // se il browser non dà l'archivio, non risponde o è pieno, le foto restano finché l'app è aperta
  const entro = (p, ms) => new Promise((si, no) => { const t = setTimeout(() => no(new Error('archivio')), ms); p.then(x => { clearTimeout(t); si(x); }, e => { clearTimeout(t); no(e); }); });
  const base = () => db || (db = entro(new Promise((si) => { try { const r = indexedDB.open('romana', 1); r.onupgradeneeded = () => r.result.createObjectStore('foto', { keyPath: 'id' }).createIndex('conto', 'conto'); r.onsuccess = () => si(r.result); r.onerror = r.onblocked = () => si(null); } catch { si(null); } }), 3000).catch(() => null));
  const fai = async (modo, fn) => { const d = await base(); if (!d) throw new Error('archivio'); return entro(new Promise((si, no) => { const t = d.transaction('foto', modo), q = fn(t.objectStore('foto')); t.oncomplete = () => si(q.result); t.onerror = t.onabort = () => no(t.error || new Error('archivio')); }), 8000); };
  return {
    leggi: async (id) => mem.get(id) || fai('readonly', s => s.get(id)).catch(() => undefined),
    metti: async (x) => { try { await fai('readwrite', s => s.put(x)); mem.delete(x.id); return true; } catch { mem.set(x.id, x); return false; } },
    togli: async (id) => { mem.delete(id); await fai('readwrite', s => s.delete(id)).catch(() => { }); },
    codici: async (conto) => [...new Set([...await fai('readonly', s => s.index('conto').getAllKeys(conto)).catch(() => []), ...[...mem.values()].filter(x => x.conto === conto).map(x => x.id)])],
    tutte: () => fai('readonly', s => s.getAllKeys()).catch(() => [])
  };
})();
// codici delle foto che il conto nomina: anche quelle dei movimenti eliminati, che si possono ripristinare, e delle proposte in attesa
const fotoDi = (c) => new Set([...c.mov.map(m => m.foto), ...(c.prop || []).filter(p => !p.del && p.stato !== 'ok').map(p => p.mov?.foto)].filter(Boolean));

// ridotta sul telefono: così pesa poco e perde i dati nascosti (luogo, ora, modello)
async function riduci(file) {
  const u = URL.createObjectURL(file);
  try {
    const i = new Image(); i.src = u; await i.decode();
    for (let lato = LATO; lato > 500; lato *= .8) {
      const k = Math.min(1, lato / Math.max(i.naturalWidth, i.naturalHeight)), t = document.createElement('canvas'); t.width = Math.max(1, Math.round(i.naturalWidth * k)); t.height = Math.max(1, Math.round(i.naturalHeight * k));
      const x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); x.drawImage(i, 0, 0, t.width, t.height);
      for (const q of [.8, .65, .5]) { const b = await new Promise(si => t.toBlob(si, 'image/jpeg', q)); if (b && b.size <= PESO) return new Uint8Array(await b.arrayBuffer()); }
    }
  } finally { URL.revokeObjectURL(u); }
  throw new Error('foto');
}
const jpeg = (d) => d.length > 3 && d[0] === 255 && d[1] === 216 && d[2] === 255;
const legataF = (r, id) => `${r.cod}/f/${id}`;
// il codice nasce dall'immagine: chi la scarica controlla che sia proprio quella
const codiceFoto = async (conto, d) => { const t = new TextEncoder().encode(conto + '/'), u = new Uint8Array(t.length + d.length); u.set(t); u.set(d, t.length); return 'f' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', u))].slice(0, 20).map(x => x.toString(16).padStart(2, '0')).join(''); };

// mette in pari le foto con il conto: salgono quelle che online mancano, spariscono quelle che nessuno nomina più da una settimana.
// Parte dopo ogni aggiornamento riuscito, ma guarda solo se il conto è cambiato o se c'è una foto nuova
const FOTO = {}; // per conto, solo in memoria: ver già guardata, da (qualcosa da fare), corsa, tentativi andati male, mancano
const giroF = (id) => FOTO[id] || (FOTO[id] = { ver: null, da: false, corsa: false, male: 0, poi: 0, mancano: 0 });
async function giroFoto(id) {
  const F = giroF(id), r = S.rete[id], c = S.conti[id]; if (!r || !c || r.st || F.corsa || ora() < F.poi || (F.ver === r.ver && !F.da)) return;
  const ver = r.ver, vale = () => S.rete[id] && S.conti[id] && !S.rete[id].st && S.rete[id].cod === r.cod; F.corsa = true; F.da = false; let male = null, manca = 0;
  try {
    const nom = fotoDi(c), qui = new Set(await Archivio.codici(id));
    if (r.km ? nom.size || qui.size || F.ver === null : qui.size) { // chi partecipa può solo mandare le sue
      const on = new Set((await chiedi(r, 'GET', '/f')).f);
      for (const f of nom) if (qui.has(f) && !on.has(f)) {
        const x = await Archivio.leggi(f); if (!x?.dati) continue; if (!vale()) { F.da = true; return; }
        try { await chiedi(S.rete[id], 'PUT', '/f/' + f, { dati: await cifraByte(r, x.dati, legataF(r, f)) }); on.add(f); F.pieno = false; }
        catch (e) { manca++; if (e.message === 'pieno') { if (!F.pieno) { F.pieno = true; toast('Troppe foto online: questa resta solo sul telefono'); } } else { male = e; if (e.message !== 'grande') break; } }
      }
      const quanto = on.size > 90 ? GIORNO : ORFANA; // se lo spazio finisce si aspetta meno
      for (const f of new Set([...qui, ...(r.km ? on : [])])) {
        if (!vale()) { F.da = true; return; } const x = qui.has(f) ? await Archivio.leggi(f) : null;
        if (fotoDi(S.conti[id]).has(f)) { if (x?.orf) await Archivio.metti({ ...x, orf: 0 }); }
        else if (!x?.orf) await Archivio.metti({ ...x, id: f, conto: id, orf: ora() });
        else if (ora() - x.orf > quanto) { if (r.km && on.has(f)) await chiedi(S.rete[id], 'DELETE', '/f/' + f); await Archivio.togli(f); }
      }
    }
    if (!male) { F.ver = ver; F.male = F.poi = 0; }
  } catch (e) { male = e; }
  finally { F.corsa = false; F.mancano = manca; if (male) { F.da = true; F.poi = ora() + Math.max(male.fra * 1000 || 0, Math.min(18e5, 15e3 * 2 ** Math.min(F.male++, 7))); } }
}
async function prendiFoto(c, f) { // dal telefono, o dal servizio la prima volta
  const x = await Archivio.leggi(f); if (x?.dati) return x.dati;
  const r = S.rete[c.id]; if (!r) throw guaio('foto'); if (r.st) throw guaio(r.st);
  const y = await chiedi(r, 'GET', '/f/' + f), d = await decifraByte(r, y.dati, legataF(r, f), MAX_JPEG); if (!jpeg(d) || await codiceFoto(c.id, d) !== f) throw guaio('guasto');
  Archivio.metti({ id: f, conto: c.id, dati: d }); return d;
}
const NOFOTO = { foto: 'La foto non è disponibile: può averla il telefono che l\'ha aggiunta.', rete: 'Serve la rete per scaricare la foto.', guasto: 'La foto non si legge.', chiave: 'Il link di questo conto è stato rinnovato: con quello nuovo si vede anche la foto.', assente: 'Il conto non è più online: la foto può averla il telefono che l\'ha aggiunta.', troppe: 'Troppe richieste: riprova fra poco.' };
let vistaU = ''; // l'immagine mostrata adesso
const mostra = (d) => { if (vistaU) URL.revokeObjectURL(vistaU); return vistaU = URL.createObjectURL(new Blob([d], { type: 'image/jpeg' })); };
async function pulisciFoto() { // all'avvio: via quelle dei conti che non ci sono più, e quelle tolte dai conti solo di questo telefono
  if (illeggibile) return; // i conti non si sono letti: non vuol dire che non ci siano
  for (const f of await Archivio.tutte()) {
    const x = await Archivio.leggi(f); if (!x) continue; const c = S.conti[x.conto] || S.cestino[x.conto]?.c;
    if (!c) await Archivio.togli(f);
    else if (!S.rete[x.conto] && S.conti[x.conto]) { const n = fotoDi(c).has(f); if (n ? x.orf : !x.orf) await Archivio.metti({ ...x, orf: n ? 0 : ora() }); else if (!n && ora() - x.orf > ORFANA) await Archivio.togli(f); }
  }
}
