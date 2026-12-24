// ---------- foto degli scontrini ----------
// Una per movimento: nel movimento c'è solo il suo codice (m.foto). L'immagine sta in un archivio a parte del telefono (IndexedDB)
// e, se il conto è online, nel servizio, cifrata con la stessa chiave del conto. Le altre foto si scaricano solo quando si aprono.
// Ogni riga: { id, conto, dati: byte del jpeg, su: cod del conto dov'è già salita, pieno, via: da togliere anche online }
const LATO = 1600, PESO = 230000; // lato lungo in punti, byte: il servizio accetta foto fino a circa 300 KB
const Archivio = (() => {
  let db; const mem = new Map(); // se il browser non dà l'archivio, le foto restano finché l'app è aperta
  const base = () => db || (db = new Promise((si) => { try { const r = indexedDB.open('romana', 1); r.onupgradeneeded = () => r.result.createObjectStore('foto', { keyPath: 'id' }).createIndex('conto', 'conto'); r.onsuccess = () => si(r.result); r.onerror = r.onblocked = () => si(null); } catch { si(null); } }));
  const fai = async (modo, fn, ripiego) => { const d = await base(); if (!d) return ripiego(); return new Promise((si, no) => { const t = d.transaction('foto', modo), q = fn(t.objectStore('foto')); t.oncomplete = () => si(q.result); t.onerror = t.onabort = () => no(t.error || new Error('archivio')); }); };
  return {
    leggi: (id) => fai('readonly', s => s.get(id), () => mem.get(id)),
    metti: (x) => fai('readwrite', s => s.put(x), () => { mem.set(x.id, x); }),
    togli: (id) => fai('readwrite', s => s.delete(id), () => { mem.delete(id); }),
    del: (conto) => fai('readonly', s => s.index('conto').getAll(conto), () => [...mem.values()].filter(x => x.conto === conto)),
    tutte: () => fai('readonly', s => s.getAllKeys(), () => [...mem.keys()])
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

// il conto non è più online, e con lui le sue foto: se torna, ogni telefono rimanda quelle che ha
async function fotoDaRifare(id) { try { for (const x of await Archivio.del(id)) if (x.su) await Archivio.metti({ ...x, su: '' }); } catch { } FOTO[id] = true; }
// porta online le foto che mancano e toglie quelle che nessuno nomina più. Parte dopo ogni aggiornamento riuscito
const FOTO = {}; // conti con qualcosa da fare; all'avvio si guardano tutti
async function giroFoto(id) {
  if (FOTO[id] === false || FOTO[id] === 'corsa') return; FOTO[id] = 'corsa'; let resta = false;
  try {
    for (const { id: f } of await Archivio.del(id)) {
      const r = S.rete[id], c = S.conti[id]; if (!r || !c || r.st) { resta = true; break; }
      const x = await Archivio.leggi(f); if (!x) continue;
      if (!fotoDi(c).has(f)) { // nessuno la nomina più
        if (r.km && r.sp) { resta = true; continue; } // prima deve partire la modifica che la toglie
        if (r.km && (x.via || x.su === r.cod)) await chiedi(r, 'DELETE', '/f/' + f);
        await Archivio.togli(f); continue;
      }
      if (!x.dati || x.su === r.cod) continue;
      try { await chiedi(r, 'PUT', '/f/' + f, { dati: await cifraByte(r, x.dati, legataF(r, f)) }); await Archivio.metti({ ...x, su: r.cod, pieno: false }); }
      catch (e) { if (e.message !== 'pieno') throw e; if (!x.pieno) { await Archivio.metti({ ...x, pieno: true }); toast('Troppe foto online: questa resta solo sul telefono'); } }
    }
  } catch { resta = true; }
  FOTO[id] = FOTO[id] !== 'corsa' || resta; // se nel frattempo ne è arrivata un'altra, un altro giro
}
// dopo una modifica: quelle che il conto non nomina più vanno tolte anche se su questo telefono non ci sono
async function fotoTolte(c, prima) {
  const resta = fotoDi(c), via = [...prima].filter(f => !resta.has(f)); if (!via.length) return;
  for (const f of via) { const x = await Archivio.leggi(f); await Archivio.metti({ ...x, id: f, conto: c.id, via: true }); }
  FOTO[c.id] = true; presto();
}
async function prendiFoto(c, f) { // dal telefono, o dal servizio la prima volta
  const x = await Archivio.leggi(f); if (x?.dati) return x.dati;
  const r = S.rete[c.id]; if (!r) throw guaio('foto');
  const y = await chiedi(r, 'GET', '/f/' + f), d = await decifraByte(r, y.dati, legataF(r, f)); if (!jpeg(d)) throw guaio('guasto');
  await Archivio.metti({ id: f, conto: c.id, dati: d, su: r.cod }).catch(() => { }); return d;
}
const NOFOTO = { foto: 'La foto non è online: arriva quando si collega il telefono che l\'ha aggiunta.', rete: 'Serve la rete per scaricare la foto.', guasto: 'La foto non si legge.' };
let vistaU = ''; // l'immagine mostrata adesso
const mostra = (d) => { if (vistaU) URL.revokeObjectURL(vistaU); return vistaU = URL.createObjectURL(new Blob([d], { type: 'image/jpeg' })); };
async function pulisciFoto() { // all'avvio: via quelle dei conti che non ci sono più
  for (const f of await Archivio.tutte()) { const x = await Archivio.leggi(f); if (x && !S.conti[x.conto] && !S.cestino[x.conto]) await Archivio.togli(f); }
}
