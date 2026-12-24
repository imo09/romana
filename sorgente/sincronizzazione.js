// ---------- link ----------
const b64u = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); const b = atob(s + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, ch => ch.charCodeAt(0)); };
async function codifica(c) {
  const json = JSON.stringify(c);
  if ('CompressionStream' in window) {
    try {
      const st = new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      return 'z' + b64u(new Uint8Array(await new Response(st).arrayBuffer()));
    } catch { /* uso il formato semplice */ }
  }
  return 'j' + b64u(new TextEncoder().encode(json));
}
async function decodifica(p) {
  const u8 = unb64u(p.slice(1));
  const txt = p[0] === 'z' ? await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(u8);
  return JSON.parse(txt);
}
const indirizzo = () => location.href.split(/[?#]/)[0];
const cercaLink = (t) => t.match(/(?:^|#)([evp])=([zj][\w-]+)/); // e: modifica, v: partecipa (era la sola lettura), p: solo proposte

const RINNOVATO = 'Link vecchio: questo conto è stato rinnovato';
// un conto ricevuto non tocca nulla finché non lo si accetta: qui si calcola come diventerebbe la copia di questo telefono
const vecchioLink = (id) => { const c = cercaConto(c => c.ex?.includes(id)); if (!c) return false; if (S.conti[c.id]) mostraConto(c.id); toast(RINNOVATO); return true; };
const cercaConto = (fn) => [...Object.values(S.conti), ...Object.values(S.cestino).map(x => x.c)].find(fn);
function prepara(inc, modifica) {
  if (cercaConto(c => c.ex?.includes(inc.id))) return { vecchio: true };
  const cest = riprendi(inc.id), prec = !S.conti[inc.id] && inc.ex && Object.values(S.conti).find(c => inc.ex.includes(c.id)), loc = prec || S.conti[inc.id];
  const era = !!loc && ro(loc), me = loc && S.me[loc.id];
  let r, persi = 0;
  if (!prec) r = P.unisci(loc, inc, !modifica);
  else if (modifica) r = P.unisci({ ...loc, id: inc.id, ex: inc.ex }, inc); // link rinnovato, di modifica: si uniscono anche le modifiche non ancora inviate
  else { // link rinnovato, "partecipa": la copia si sostituisce; restano le mie proposte in attesa
    r = P.unisci(inc, { id: inc.id, prop: P.inAttesa(loc).filter(p => me && p.da === me) }); r.pr.nuove = 0;
    if (!era) persi = loc.log.filter(l => l.a !== 'romana' && !inc.log.some(x => x.id === l.id)).length;
  }
  return { ...r, loc, era, prec: !!prec, persi, ro: prec || !loc ? !modifica : era && !modifica, nuovo: !loc || cest, pulito: !loc || !sporco(loc),
    uguale: !!loc && !prec && JSON.stringify(loc) === JSON.stringify(r.c), ripeti: !!prec && P.inAttesa(loc).some(p => !(inc.prop || []).some(x => x.id === p.id)) };
}
function accogli(r, me) {
  const c = r.c, id = c.id, gia = new Set(r.loc?.log.map(l => l.id));
  if (r.prec) cambiaId(r.loc.id, id);
  S.conti[id] = c; mettiSe(S.ro, id, r.ro || undefined);
  if (!S.me[id] && me) S.me[id] = me; if (S.me[id]) S.me[id] = P.canonica(c, S.me[id]);
  if (r.pulito || r.ro) S.cond[id] = ultima(c);
  if (r.ripeti) delete S.pinv[id];
  if (r.nuovo) letti(c); else S.nov[id] = [...(S.nov[id] || []), ...c.log.filter(l => !gia.has(l.id)).map(l => l.id)].slice(-60); // al primo arrivo è tutto già letto
}
// il conto rinnovato prende il posto di quello vecchio, con tutto quello che questo telefono sa di lui
function cambiaId(da, a) {
  PEZZI.forEach(k => { mettiSe(S[k], a, S[k][da]); delete S[k][da]; });
  if (S.conti[da]) { S.conti[a] = S.conti[da]; delete S.conti[da]; } if (S.ultimo === da) S.ultimo = a;
}
function mostraConto(id) { S.ultimo = id; U.vista = 'conto'; U.tab = 'mov'; U.fogli = []; salva(); render(); }
function concludi(r, me) {
  accogli(r, me); mostraConto(r.c.id);
  toast(r.nuovo ? 'Conto aperto' : r.era && !r.ro ? 'Ora puoi modificare questo conto' : r.uguale ? 'Conto già aggiornato' : 'Conto aggiornato');
  if (!ro(C()) && !io(C())) apri({ t: 'chiSei' });
  chiediSpazio(); return true;
}
// se il conto c'è già e qualcosa cambia, prima si mostra l'anteprima
function ricevi(inc, modifica, me) {
  if (vecchioLink(inc.id)) return false;
  const r = prepara(inc, modifica);
  const n = !r.nuovo && !r.uguale && P.novita(r.loc, r.c), cambia = n && (r.prec || P.confronto(r.loc, r.c).saldi.length || r.ro !== r.era || n.nuovi.length || n.cambiati.length || n.tolti.length || n.voci.length || r.pr.nuove || r.pr.ok || r.pr.no);
  if (!cambia) return concludi(r, me);
  mostraConto(r.loc.id); apri({ t: 'arrivo', r, inc, modifica }); return true;
}
const VECCHIA = 'Aggiorna romana per aprire questo conto';
async function apriLink(m) {
  const prima = JSON.stringify(S), era = { vista: U.vista, tab: U.tab };
  try {
    const d = await decodifica(m[2]);
    if (P.troppoNuovo(d)) { toast(VECCHIA); return false; }
    if (m[1] === 'p') return arrivoProposte(P.controllaProposte(d));
    const inc = P.controlla(d); if (!inc) throw 0;
    return ricevi(inc, m[1] === 'e');
  } catch { // se il conto arrivato non si riesce a mostrare, tutto torna com'era
    if (JSON.stringify(S) !== prima) { S = JSON.parse(prima); Object.assign(U, era); U.fogli = []; salva(); render(); }
    toast('Link non valido'); return false;
  }
}
// link breve di chi partecipa: porta solo le proposte, che si uniscono al conto che chi approva ha già
function arrivoProposte(x) {
  if (!x) throw 0;
  if (vecchioLink(x.id)) return false;
  if (!S.conti[x.id]) { toast('Sono solo proposte: apri prima il conto'); return false; }
  const r = P.unisci(S.conti[x.id], x, true); S.conti[x.id] = r.c; mostraConto(x.id);
  if (r.pr.fuori) toast('Proposte spente: non sono entrate'); else if (r.pr.no) toast('Conto chiuso: proposte rifiutate');
  else toast(r.pr.nuove ? (r.pr.nuove === 1 ? '1 proposta ricevuta' : `${r.pr.nuove} proposte ricevute`) : 'Proposte già ricevute');
  return true;
}
function daLink() {
  const m = cercaLink(location.hash), q = new URLSearchParams(location.search), t = [q.get('titolo'), q.get('testo'), q.get('link')].filter(Boolean);
  if (!m && !t.length) return;
  history.replaceState(history.state, '', location.pathname);
  if (m) return apriLink(m);
  // testo condiviso verso l'app (Android)
  const l = cercaLink(t.join(' ')); if (l) return apriLink(l);
  if (!C() || C().stato === 'chiuso') return toast('Apri prima un conto');
  const txt = q.get('testo') || t[0], vai = () => apri({ t: 'veloce', txt });
  U.vista = 'conto'; render(); if (pronto(C(), vai)) vai();
}

