// romana - interfaccia
(() => {
const VER = '0.10.0';
const $ = (s, r = document) => r.querySelector(s);
const h = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ora = () => Date.now(), GIORNO = 864e5;
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const giornoVoce = (l) => l.k === 'auto' && !(l.t % 864e5) ? new Date(l.t).toISOString().slice(0, 10) : iso(new Date(l.t)); // una ricorrente ha solo la data, uguale in ogni fuso
const oggi = () => iso(new Date()), ieri = () => { const d = new Date(); d.setDate(d.getDate() - 1); return iso(d); };
const nomeGiorno = (s) => {
  if (s === oggi()) return 'Oggi'; if (s === ieri()) return 'Ieri';
  const d = new Date(s + 'T12:00'); if (isNaN(d)) return 'Senza data';
  return d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
};
const oraDi = (t) => new Date(t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
const quando = (t) => nomeGiorno(iso(new Date(t))).toLowerCase() + ' ' + oraDi(t);

// ---------- disegni ----------
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONE[n]}</svg>`;
const FR = `${ic('freccia', 'fr')}<span class="sr">a</span>`;
const frecce = (s) => h(s).replace(/(\S+) ?→ ?/g, `<span class="nr">$1${FR}</span>`); // la freccia non è nei font: a schermo è un'icona
// marchio 1.0: un uguale di due barre, quella sotto con tre archi a vela. Fermo è un solo tracciato; quando si muove gli archi sono staccati, del colore dello sfondo
const ARCHI = ['M9.3 28C9.3 27.585 8.417 22.6 6.1 22.6C3.783 22.6 2.9 27.585 2.9 28V28.6H9.3Z', 'M22.9 28C22.9 27.231 21.328 18 17.2 18C13.072 18 11.5 27.231 11.5 28V28.6H22.9Z', 'M29.1 28C29.1 27.385 28.548 20 27.1 20C25.652 20 25.1 27.385 25.1 28V28.6H29.1Z'];
const SEGNO = (mosso) => `<path class="b1" d="M1.2 0H30.8A1.2 1.2 0 0 1 32 1.2V11.8A1.2 1.2 0 0 1 30.8 13H1.2A1.2 1.2 0 0 1 0 11.8V1.2A1.2 1.2 0 0 1 1.2 0Z"/><path class="b2" d="${mosso ? 'M1.2 15H30.8A1.2 1.2 0 0 1 32 16.2V26.8A1.2 1.2 0 0 1 30.8 28H1.2A1.2 1.2 0 0 1 0 26.8V16.2A1.2 1.2 0 0 1 1.2 15Z' : 'M1.2 15H30.8A1.2 1.2 0 0 1 32 16.2V26.8A1.2 1.2 0 0 1 30.8 28H29.1C29.1 27.385 28.548 20 27.1 20C25.652 20 25.1 27.385 25.1 28H22.9C22.9 27.231 21.328 18 17.2 18C13.072 18 11.5 27.231 11.5 28H9.3C9.3 27.585 8.417 22.6 6.1 22.6C3.783 22.6 2.9 27.585 2.9 28H1.2A1.2 1.2 0 0 1 0 26.8V16.2A1.2 1.2 0 0 1 1.2 15Z'}"/>${mosso ? ARCHI.map((d, i) => `<path class="ar a${i + 1}" d="${d}"/>`).join('') : ''}`;
const MARK = (mosso) => `<svg class="mark" viewBox="0 0 32 28" aria-hidden="true">${SEGNO(mosso)}</svg>`;
// marchio e scritta "romana", accanto o sotto; la scritta è un disegno, il nome resta leggibile da chi usa la voce
const SCRITTA = {
  accanto: ['0 0 129.15 28', 'M39 28V15H41.861V18.2Q42.739 16.699 43.192 16.19Q43.645 15.68 44.225 15.34Q44.806 15 45.627 15Q46.42 15 47.157 15.255L46.817 18.031Q45.967 17.776 44.976 17.804Q44.325 17.804 43.786 18.13Q43.248 18.455 42.852 18.937Q42.455 19.418 42.229 19.971Q42.002 20.523 42.002 20.976V28ZM54.861 15Q56.532 15 57.834 15.548Q59.137 16.097 60.029 17.02Q60.922 17.942 61.389 19.146Q61.856 20.35 61.856 21.634Q61.856 22.864 61.431 24.014Q61.007 25.165 60.129 26.047Q59.251 26.93 57.948 27.465Q56.645 28 54.917 28Q53.133 28 51.802 27.438Q50.471 26.877 49.607 25.967Q48.743 25.058 48.318 23.894Q47.893 22.73 47.893 21.5Q47.893 20.189 48.375 19.012Q48.856 17.835 49.748 16.939Q50.641 16.043 51.929 15.522Q53.218 15 54.861 15ZM54.889 26.046Q55.767 26.046 56.432 25.667Q57.098 25.289 57.551 24.675Q58.004 24.062 58.217 23.265Q58.429 22.469 58.429 21.634Q58.429 20.825 58.188 20.002Q57.948 19.18 57.48 18.527Q57.013 17.875 56.333 17.457Q55.654 17.039 54.776 17.039Q53.869 17.039 53.204 17.431Q52.538 17.822 52.113 18.449Q51.688 19.075 51.476 19.859Q51.264 20.642 51.264 21.451Q51.264 22.287 51.504 23.096Q51.745 23.905 52.212 24.571Q52.68 25.236 53.359 25.641Q54.039 26.046 54.889 26.046ZM63.952 28V15H66.869V17.889Q67.322 17.266 67.733 16.742Q68.144 16.218 68.682 15.836Q69.22 15.453 69.9 15.227Q70.58 15 71.458 15Q73.015 15 74.247 15.793Q75.479 16.586 76.017 18.002Q76.329 17.492 76.754 16.954Q77.179 16.416 77.745 15.977Q78.312 15.538 79.034 15.269Q79.756 15 80.662 15Q81.54 15 82.362 15.227Q83.183 15.453 84.033 16.005Q84.882 16.558 85.378 17.521Q85.874 18.484 85.874 19.503Q85.874 20.523 85.874 22.137V28H82.815V21.854Q82.815 20.58 82.786 19.772Q82.758 18.965 82.149 18.215Q81.54 17.464 80.322 17.464Q79.586 17.464 78.977 17.676Q78.368 17.889 77.887 18.2Q77.405 18.512 77.037 18.979Q76.669 19.447 76.669 20.07V28H73.61V21.854Q73.61 20.58 73.582 19.772Q73.553 18.965 72.944 18.215Q72.336 17.464 71.118 17.464Q70.183 17.464 69.418 17.776Q68.654 18.087 68.101 18.54Q67.549 18.993 67.252 19.475Q66.954 19.956 66.954 20.325V28ZM99.638 28H96.58V25.536Q95.985 26.216 95.546 26.612Q95.107 27.009 94.569 27.32Q94.031 27.632 93.422 27.816Q92.813 28 92.133 28Q91.113 28 90.349 27.688Q89.584 27.377 89.074 26.867Q88.564 26.357 88.295 25.678Q88.026 24.998 88.026 24.261Q88.026 23.157 88.508 22.336Q88.989 21.514 89.782 21.004Q90.519 20.523 91.51 20.254Q92.501 19.985 93.436 19.843Q94.37 19.702 95.135 19.659Q95.9 19.617 96.155 19.617H96.58Q96.58 18.484 96.254 17.96Q95.928 17.436 95.39 17.28Q94.852 17.124 94.002 17.124Q92.303 17.124 90.66 18.144L90.037 15.821Q91.991 15 94.427 15Q95.532 15 96.495 15.269Q97.458 15.538 98.151 16.076Q98.845 16.614 99.242 17.422Q99.638 18.229 99.638 19.305ZM96.58 21.203H96.296Q95.418 21.203 94.569 21.316Q93.719 21.429 93.039 21.741Q92.359 22.052 91.935 22.619Q91.51 23.185 91.51 24.092Q91.51 24.856 91.892 25.309Q92.275 25.763 92.926 25.763Q93.407 25.763 93.903 25.635Q94.399 25.508 94.824 25.309Q95.248 25.111 95.588 24.87Q95.928 24.63 96.098 24.431Q96.58 23.922 96.58 23.214ZM102.697 28V15H105.614V17.889Q106.407 16.643 107.54 15.821Q108.673 15 110.203 15Q111.081 15 111.916 15.227Q112.752 15.453 113.587 16.005Q114.423 16.558 114.904 17.521Q115.386 18.484 115.386 19.503Q115.386 20.523 115.386 22.137V28H112.327V21.996Q112.327 20.664 112.298 19.815Q112.27 18.965 111.647 18.215Q111.024 17.464 109.551 17.464Q108.702 17.464 107.993 17.776Q107.285 18.087 106.79 18.526Q106.294 18.965 105.997 19.447Q105.699 19.928 105.699 20.296V28ZM129.15 28H126.092V25.536Q125.497 26.216 125.058 26.612Q124.619 27.009 124.081 27.32Q123.542 27.632 122.934 27.816Q122.325 28 121.645 28Q120.625 28 119.861 27.688Q119.096 27.377 118.586 26.867Q118.076 26.357 117.807 25.678Q117.538 24.998 117.538 24.261Q117.538 23.157 118.02 22.336Q118.501 21.514 119.294 21.004Q120.031 20.523 121.022 20.254Q122.013 19.985 122.948 19.843Q123.882 19.702 124.647 19.659Q125.412 19.617 125.667 19.617H126.092Q126.092 18.484 125.766 17.96Q125.44 17.436 124.902 17.28Q124.364 17.124 123.514 17.124Q121.815 17.124 120.172 18.144L119.549 15.821Q121.503 15 123.939 15Q125.044 15 126.007 15.269Q126.969 15.538 127.663 16.076Q128.357 16.614 128.754 17.422Q129.15 18.229 129.15 19.305ZM126.092 21.203H125.808Q124.93 21.203 124.081 21.316Q123.231 21.429 122.551 21.741Q121.871 22.052 121.447 22.619Q121.022 23.185 121.022 24.092Q121.022 24.856 121.404 25.309Q121.786 25.763 122.438 25.763Q122.919 25.763 123.415 25.635Q123.911 25.508 124.336 25.309Q124.76 25.111 125.1 24.87Q125.44 24.63 125.61 24.431Q126.092 23.922 126.092 23.214Z'],
  sotto: ['0 0 32 37.215', 'M0 37.215V32.6H1.015V33.736Q1.327 33.203 1.488 33.022Q1.649 32.841 1.855 32.721Q2.061 32.6 2.352 32.6Q2.634 32.6 2.895 32.69L2.775 33.676Q2.473 33.585 2.121 33.595Q1.89 33.595 1.699 33.711Q1.508 33.827 1.367 33.997Q1.227 34.168 1.146 34.364Q1.066 34.56 1.066 34.721V37.215ZM5.63 32.6Q6.223 32.6 6.686 32.795Q7.148 32.989 7.465 33.317Q7.781 33.644 7.947 34.072Q8.113 34.499 8.113 34.955Q8.113 35.391 7.962 35.8Q7.811 36.208 7.5 36.521Q7.188 36.835 6.726 37.025Q6.263 37.215 5.65 37.215Q5.017 37.215 4.544 37.015Q4.072 36.816 3.765 36.493Q3.458 36.17 3.308 35.757Q3.157 35.344 3.157 34.907Q3.157 34.442 3.328 34.024Q3.499 33.606 3.815 33.288Q4.132 32.97 4.589 32.785Q5.047 32.6 5.63 32.6ZM5.64 36.521Q5.952 36.521 6.188 36.386Q6.424 36.252 6.585 36.034Q6.746 35.817 6.821 35.534Q6.897 35.251 6.897 34.955Q6.897 34.668 6.811 34.376Q6.726 34.084 6.56 33.852Q6.394 33.62 6.153 33.472Q5.911 33.324 5.6 33.324Q5.278 33.324 5.042 33.463Q4.806 33.602 4.655 33.824Q4.504 34.047 4.429 34.325Q4.353 34.603 4.353 34.89Q4.353 35.186 4.439 35.474Q4.524 35.761 4.69 35.997Q4.856 36.234 5.097 36.377Q5.338 36.521 5.64 36.521ZM8.857 37.215V32.6H9.893V33.625Q10.053 33.404 10.199 33.218Q10.345 33.032 10.536 32.897Q10.727 32.761 10.968 32.68Q11.21 32.6 11.521 32.6Q12.074 32.6 12.511 32.881Q12.949 33.163 13.14 33.666Q13.25 33.485 13.401 33.294Q13.552 33.103 13.753 32.947Q13.954 32.791 14.21 32.696Q14.467 32.6 14.789 32.6Q15.1 32.6 15.392 32.68Q15.683 32.761 15.985 32.957Q16.287 33.153 16.462 33.495Q16.638 33.837 16.638 34.198Q16.638 34.56 16.638 35.133V37.215H15.553V35.033Q15.553 34.581 15.543 34.294Q15.533 34.007 15.316 33.741Q15.1 33.475 14.668 33.475Q14.407 33.475 14.19 33.55Q13.974 33.625 13.803 33.736Q13.632 33.847 13.502 34.013Q13.371 34.178 13.371 34.4V37.215H12.285V35.033Q12.285 34.581 12.275 34.294Q12.265 34.007 12.049 33.741Q11.833 33.475 11.401 33.475Q11.069 33.475 10.797 33.585Q10.526 33.696 10.33 33.857Q10.134 34.018 10.028 34.188Q9.923 34.359 9.923 34.49V37.215ZM21.524 37.215H20.439V36.34Q20.227 36.581 20.072 36.722Q19.916 36.863 19.725 36.973Q19.534 37.084 19.318 37.149Q19.101 37.215 18.86 37.215Q18.498 37.215 18.227 37.104Q17.955 36.993 17.774 36.812Q17.593 36.631 17.498 36.39Q17.402 36.149 17.402 35.887Q17.402 35.495 17.573 35.204Q17.744 34.912 18.026 34.731Q18.287 34.56 18.639 34.465Q18.991 34.369 19.323 34.319Q19.654 34.269 19.926 34.254Q20.197 34.239 20.288 34.239H20.439Q20.439 33.837 20.323 33.651Q20.207 33.465 20.016 33.409Q19.825 33.354 19.524 33.354Q18.921 33.354 18.337 33.716L18.116 32.892Q18.81 32.6 19.675 32.6Q20.067 32.6 20.408 32.696Q20.75 32.791 20.997 32.982Q21.243 33.173 21.384 33.46Q21.524 33.746 21.524 34.128ZM20.439 34.802H20.338Q20.026 34.802 19.725 34.842Q19.423 34.882 19.182 34.993Q18.941 35.103 18.79 35.304Q18.639 35.505 18.639 35.827Q18.639 36.099 18.775 36.259Q18.91 36.42 19.142 36.42Q19.313 36.42 19.489 36.375Q19.664 36.33 19.815 36.259Q19.966 36.189 20.087 36.104Q20.207 36.018 20.268 35.948Q20.439 35.767 20.439 35.515ZM22.61 37.215V32.6H23.646V33.625Q23.927 33.183 24.329 32.892Q24.731 32.6 25.274 32.6Q25.586 32.6 25.883 32.68Q26.179 32.761 26.476 32.957Q26.772 33.153 26.943 33.495Q27.114 33.837 27.114 34.198Q27.114 34.56 27.114 35.133V37.215H26.028V35.083Q26.028 34.611 26.018 34.309Q26.008 34.007 25.787 33.741Q25.566 33.475 25.043 33.475Q24.741 33.475 24.49 33.585Q24.239 33.696 24.063 33.852Q23.887 34.007 23.781 34.178Q23.676 34.349 23.676 34.48V37.215ZM32 37.215H30.914V36.34Q30.703 36.581 30.547 36.722Q30.391 36.863 30.2 36.973Q30.009 37.084 29.793 37.149Q29.577 37.215 29.336 37.215Q28.974 37.215 28.702 37.104Q28.431 36.993 28.25 36.812Q28.069 36.631 27.974 36.39Q27.878 36.149 27.878 35.887Q27.878 35.495 28.049 35.204Q28.22 34.912 28.501 34.731Q28.763 34.56 29.115 34.465Q29.467 34.369 29.798 34.319Q30.13 34.269 30.402 34.254Q30.673 34.239 30.763 34.239H30.914Q30.914 33.837 30.799 33.651Q30.683 33.465 30.492 33.409Q30.301 33.354 29.999 33.354Q29.396 33.354 28.813 33.716L28.592 32.892Q29.286 32.6 30.15 32.6Q30.542 32.6 30.884 32.696Q31.226 32.791 31.472 32.982Q31.719 33.173 31.859 33.46Q32 33.746 32 34.128ZM30.914 34.802H30.814Q30.502 34.802 30.2 34.842Q29.899 34.882 29.658 34.993Q29.416 35.103 29.265 35.304Q29.115 35.505 29.115 35.827Q29.115 36.099 29.25 36.259Q29.386 36.42 29.617 36.42Q29.788 36.42 29.964 36.375Q30.14 36.33 30.291 36.259Q30.442 36.189 30.562 36.104Q30.683 36.018 30.743 35.948Q30.914 35.767 30.914 35.515Z'],
};
const LOGO = (v, mosso) => `<span class="wm"><svg viewBox="${SCRITTA[v][0]}" aria-hidden="true">${SEGNO(mosso)}<path class="b2 scr" d="${SCRITTA[v][1]}"/></svg><span class="sr">romana</span></span>`;
const ICONE_CONTO = { conto: 'Conto', casa: 'Casa', ristorante: 'Cena', pizza: 'Pizza', birra: 'Brindisi', festa: 'Festa', torta: 'Compleanno', regalo: 'Regalo', cuore: 'Coppia', lavoro: 'Lavoro',
  aereo: 'Viaggio', auto: 'Auto', treno: 'Treno', barca: 'Barca', bici: 'Bici', montagna: 'Montagna', mare: 'Mare', tenda: 'Campeggio', sport: 'Sport', musica: 'Musica' };
const icoOk = (k) => ICONE_CONTO[k] ? k : 'conto';
const icoConto = (c) => ic(icoOk(c.icona));
// icona del conto: un pulsante accanto al nome apre la griglia delle scelte
const icoBtn = (k, aperta, attr = '') => `<button class="ico tocca" data-a="icone" aria-expanded="${!!aperta}" aria-label="Icona del conto: ${ICONE_CONTO[icoOk(k)]}" ${attr}>${ic(icoOk(k))}</button>`;
const icoGriglia = (k) => `<div class="scelte">${Object.entries(ICONE_CONTO).map(([v, t]) => `<button class="ico ${icoOk(k) === v ? 'on' : ''}" data-a="iconaConto" data-v="${v}" aria-label="Icona ${t}" aria-pressed="${icoOk(k) === v}">${ic(v)}</button>`).join('')}</div>`;
const icoMov = (m) => `<span class="ico ${m.tipo === 'versa' ? 'v' : ''}">${ic(m.tipo === 'versa' ? 'versa' : P.catDi(m))}</span>`;

// iniziale; se due persone la condividono, si aggiunge la prima lettera che le distingue
function iniziali(c, id) {
  const L = (n) => Array.from(n.toUpperCase()), p = c.persone.find(x => x.id === id), n = L(P.nomeDi(c, id));
  const simili = P.persone(c).filter(x => x.id !== id && L(x.nome)[0] === n[0]).map(x => L(x.nome));
  if (!simili.length || !p) return n[0];
  let k = 1; while (k < n.length && simili.some(s => s[k] === n[k])) k++;
  return n[0] + (n[k] || n[1] || '').toLowerCase();
}
const av = (c, id, cls = '') => {
  if (id === P.CASSA) return `<span class="av cs ${cls}" aria-hidden="true">${ic('cassa')}</span>`;
  const i = c.persone.filter(p => p.id !== P.CASSA).map(p => p.id).sort().indexOf(id);
  return `<span class="av p${i < 0 ? 5 : i % 6} ${cls}" aria-hidden="true">${h(iniziali(c, id))}</span>`;
};
const pila = (c) => { const L = P.persone(c); return `<span class="pila">${L.slice(0, L.length > 5 ? 4 : 5).map(p => av(c, p.id)).join('')}${L.length > 5 ? `<span class="av">+${L.length - 4}</span>` : ''}</span>`; };
const segno = (x) => (x > 0 ? '+' : '') + P.fmt(x);
const tinta = (x) => x > 0 ? 'pos' : x < 0 ? 'neg' : 'mute';

// ---------- testi delle icone i ----------
const INFO = {
  conti: ['Conti', 'Ogni conto raccoglie le spese di un viaggio, una cena o un periodo. A destra c\'è il tuo saldo: con il + devi avere, con il - devi dare.'],
  link: ['Apri link', 'Copia il link dalla chat e incollalo qui.\nSu iPhone serve se usi romana dalla schermata Home: l\'app e Safari tengono i dati separati. Con lo stesso link si aggiornano tutti e due.'],
  mov: ['Movimenti', 'Spesa: qualcuno paga per il gruppo o per alcuni.\nVersamento: soldi dati da una persona ad altre, per esempio una quota anticipata.\nIl totale somma solo le spese; i versamenti spostano i saldi.'],
  saldi: ['A che punto siamo', 'Per ognuno: quanto ha pagato o versato, meno la sua parte e quanto ha ricevuto. Con il + deve avere, con il - deve dare. Tocca una persona per vedere da dove viene la cifra.'],
  pareggio: ['Chi dà a chi', 'Il minor numero di pagamenti per andare in pari. Quando le spese sono finite, chiudi i movimenti e spunta ogni pagamento fatto: diventa un versamento nel conto. Puoi riaprire quando vuoi.\nA conto chiuso anche chi partecipa può toccare un pagamento per segnarlo come fatto: resta in attesa finché chi ha il link di modifica lo conferma.'],
  persone: ['Partecipanti', 'Il primo nome sei tu. Puoi aggiungere persone anche dopo: chi arriva a conto avviato può entrare anche nelle spese già segnate.'],
  me: ['Tu sei', 'Serve a mostrare il tuo saldo e a firmare le tue modifiche e le tue proposte. Non cambia quello che puoi fare: quello lo decide il link.\nResta su questo dispositivo.'],
  arr: ['Arrotondamento', 'Con 0,01 il conto torna al centesimo. Con 0,10, 0,50 o 1,00 i pagamenti del pareggio sono arrotondati e può restare una piccola differenza.'],
  condividi: ['Condividi', 'Un conto resta sul telefono finché non lo metti online. Da quel momento ha due link che non cambiano, e tutti vedono sempre lo stesso conto.\nLink modifica: chi lo apre aggiunge, cambia e approva le proposte.\nLink partecipa: chi lo apre legge e propone; le proposte entrano nei conti quando chi ha il link di modifica le approva.\nOnline il conto è cifrato: lo legge solo chi ha un link. Chi ha un link può passarlo ad altri; per escludere qualcuno rinnovalo dal conto.\nChi ha il link di modifica può fare tutto, anche rinnovare i link e lasciare fuori gli altri: dallo solo a chi ti fidi.\nCodice QR: chi è vicino a te lo inquadra con la fotocamera e apre il conto.\nTieni il link di modifica in un posto tuo, per esempio in una chat con te stesso: senza account, è il modo per continuare a modificare se cambi telefono o svuoti il browser.'],
  analisi: ['Analisi', 'Quanto si è speso, quando e per cosa. I versamenti non contano.\nScegli il periodo, poi come guardarlo: nel tempo, per categoria o per persona. Le icone accanto cambiano il grafico: istogramma, linee, torta.\nNel tempo, tocca una colonna per vedere solo quella; la x torna al periodo.\nNell\'elenco tocca una voce per vedere le sue spese e il suo andamento. A destra scegli l\'ordine.\nCon le linee e la torta hanno un colore le prime cinque voci; le altre stanno insieme.\nIn "Vista e filtri", il pulsante in alto: una colonna per giorno, settimana, mese o anno, e i filtri per categoria e persona.\nLa media al mese conta anche il mese in corso.\nIl confronto è con il periodo prima; se quello guardato non è finito, con gli stessi giorni.'],
  ripete: ['Ripetizione e periodo', 'Si ripete: dalla prossima volta entra da sola, con lo stesso importo e la stessa divisione. Quando succede trovi l\'avviso nella campanella e nel Registro.\nEntra quando qualcuno che può modificare apre l\'app, da quel giorno in poi: se nessuno la apre per un po\', entrano tutte insieme, ognuna con la sua data.\nMesi coperti: serve se una spesa ne riguarda più di uno, per esempio una bolletta bimestrale. In Analisi si divide in parti uguali su quei mesi; con le frecce li sposti.\nI saldi non cambiano: chi deve dare, deve dare tutto subito.'],
  misura: ['Parte o pagato', 'Parte: quanto spetta a ognuno, secondo come è divisa ogni spesa. È il costo vero di una persona.\nPagato: quanto ha anticipato di tasca sua, anche per gli altri.\nCon tutte le persone il totale è lo stesso.'],
  ricorrenti: ['Ricorrenti', 'Entrano da sole: nate da una spesa o un versamento con "Si ripete". Toccane una per cambiare importo, data o frequenza, sospenderla o toglierla. Quello che è già entrato resta com\'è.\nSe l\'importo di una volta è diverso, correggi quella: ti chiede se vale anche per le prossime.\nA conto chiuso non entra nulla; riaprendo entrano quelle saltate.\nLe segni a mano: le spese con la stessa descrizione in almeno tre mesi diversi, con la media. "Da segnare" vuol dire che di solito a questo punto c\'è già. Toccane una per segnarla di nuovo; se scegli Si ripete, da lì in poi entra da sola.'],
  veloce: ['Testo veloce', 'Una riga o una virgola per movimento.\nNome importo descrizione: spesa tra tutti.\n... per Nome e Nome: solo tra loro.\n... tranne Nome: tutti gli altri.\nNome a Nome importo: soldi dati.\nSenza nome, vale chi ha pagato prima.\nCon la Cassa: "Anna 50 in cassa" è un versamento, "cassa 30 benzina" una spesa pagata dalla cassa.\nIn un\'altra valuta: "Anna 50 USD cena", "Luca 20 sterline taxi". Una valuta meno comune usala prima in una spesa: poi si riconosce anche qui.'],
  prompt: ['Con Claude', 'Scrivi le tue note al posto della riga tra parentesi, poi apri in Claude o copia il testo in un\'altra IA. Incolla la risposta in Testo veloce.'],
  registro: ['Registro', 'Ogni modifica, con chi l\'ha fatta e quando. È lo stesso per tutti quelli che hanno il conto.'],
  ro: ['Partecipi', 'Hai aperto un link "partecipa": leggi il conto e, se vuoi, proponi spese, versamenti, persone, modifiche ed eliminazioni.\nSe le proposte sono accese e il conto è aperto, tocca + per proporre una spesa, o un movimento per proporre di cambiarlo.\nLe proposte partono da sole e non entrano nei saldi finché chi ha il link di modifica non le approva.\nSe ricevi il link di modifica, il conto diventa modificabile.'],
  proposte: ['Proposte', 'Chi partecipa propone spese, versamenti, persone, modifiche ed eliminazioni: restano in attesa e non entrano nei saldi.\nChi ha il link di modifica le trova qui, vede l\'effetto sui conti, approva o rifiuta, anche con una nota.\nUna proposta rifiutata resta visibile a chi l\'ha fatta finché la toglie.\nChiudendo il conto le proposte in sospeso vengono rifiutate. A conto chiuso si può solo segnare un pagamento come fatto, e chi ha il link di modifica lo conferma.'],
  sicurezza: ['Proposte e link', 'Accetta proposte: se lo spegni, chi partecipa legge soltanto. Quelle già arrivate restano da decidere.\nRinnova i link: quello vecchio smette subito di funzionare. Manda quello nuovo solo a chi vuoi: gli altri tengono la copia che hanno, ma non si aggiorna più.\nTogli dall\'online: il conto resta sui telefoni che lo hanno, ma ognuno va per conto suo finché qualcuno lo rimette online.\nChi ha il link di modifica può fare tutto questo.'],
  arrivo: ['Cosa cambia', 'Il conto letto dal file non entra da solo: qui vedi cosa cambierebbe nella tua copia, e scegli.\nAccetta unisce tutto. Rifiuta lascia la tua copia com\'è.\nPer gli stessi dati vale la modifica più recente.'],
  effetto: ['Effetto sui conti', 'Come cambierebbero i conti approvando: totale delle spese, saldo delle persone toccate e, se c\'è la Cassa, quanto contiene.\nA sinistra adesso, a destra dopo.'],
  vedi: ['Vedi', 'Cambia solo quello che vedi su questo telefono: i conti restano uguali e gli altri non se ne accorgono.\nCerca guarda la descrizione. Con una persona scelta restano i movimenti che la toccano: ha pagato, o ha una parte.\nAzzera torna alla vista di partenza.'],
  cassa: ['Cassa comune', 'Un fondo dentro il conto: ognuno versa in cassa e le spese si pagano da lì.\nQuota iniziale: quanto ha già versato ognuno; diventa un versamento a testa.\nIn cassa: quanto è stato versato, meno quanto è stato speso e reso.\nChi paga di tasca sua segna una spesa normale: il resto finale ne tiene conto.\nSe le spese superano i versamenti compare un avviso, con la quota a testa per ricaricare.\nAlla chiusura il pareggio dice quanto la cassa rende a ciascuno, o chi deve ancora versare.\nSi accende quando vuoi, anche a conto avviato; si spegne solo se non ha movimenti.'],
  quote: ['Divisione', 'Uguale: parti uguali tra le persone scelte.\nQuote o %: chi vale per due ha 2 quote, per esempio una coppia. Sotto ogni nome c\'è la sua percentuale.\nPer dividere in percentuale scrivi i numeri al posto delle quote: 50, 30 e 20 sono il 50,00%, il 30,00% e il 20,00%. La somma fa sempre 100,00%.\nLe quote sono numeri interi; per escludere qualcuno toglilo da Tra.\nImporti: scrivi la parte di ciascuno; la somma deve tornare.'],
  valuta: ['Valute e cambi', 'Saldi, pareggio e Cassa sono sempre nella valuta del conto.\nUn movimento può essere in un\'altra valuta: tocca la sigla accanto all\'importo. L\'importo resta scritto com\'era e si converte con il cambio.\nIl cambio è uno per valuta: 1 € = 1,08 USD vuol dire che con 1,00 € hai 1,08 USD. La prima volta trovi già scritto quello indicativo della Banca centrale europea, se quella valuta c\'è: è un riferimento, la tua banca può applicarne un altro. Puoi scrivere il tuo; poi vale per tutti i movimenti in quella valuta.\nSe lo cambi, si ricalcolano tutti, anche quelli già segnati.\nQuando ci sono dei cambi la valuta del conto non si cambia più.'],
  foto: ['Scontrino', 'Una foto per spesa: scattala, o sceglila da quelle che hai. La vede chi ha il conto; chi partecipa può metterla in una proposta.\nL\'app la riduce sul telefono e toglie luogo e ora dello scatto.\nSe il conto è online la foto parte cifrata; gli altri la scaricano quando la aprono.\nSe togli una foto e salvi, sparisce per tutti; dal servizio si cancella dopo una settimana. Quella di una spesa eliminata resta, per poterla ripristinare.\nOnline ci stanno fino a 100 foto per conto.\nBackup e File non contengono le foto.'],
  cestino: ['Cestino', 'I conti eliminati restano qui 30 giorni, poi spariscono da questo dispositivo.'],
  ingresso: ['Spese già segnate', 'Chi arriva a conto avviato parte da zero ed entra solo nelle spese nuove.\nSe deve entrare anche in spese già segnate, spuntale qui: vengono divise di nuovo contando anche lui.\nLe spese divise a importi non compaiono: lì le parti sono scritte a mano.\nLa scelta resta nel Registro.'],
  copia: ['Copia in un conto nuovo', 'Nasce un conto a parte, solo tuo, con le stesse persone e gli stessi movimenti. Lì puoi modificare tutto e dare link nuovi.\nServe se nessuno ha più il link di modifica, o se il conto online non si aggiorna più.\nL\'originale resta com\'è, e i due conti non si aggiornano a vicenda. Le foto e le proposte in attesa non si copiano.']
};
const GUIDA = [
  ['A cosa serve', 'A dividere le spese di un gruppo e a tornare in pari con pochi pagamenti.'],
  ['Come funziona', 'Crea un conto e aggiungi chi partecipa.\nCon + segna le spese: chi ha pagato, quanto, tra chi.\nIn Saldi vedi chi deve dare e chi deve ricevere.\nAlla fine chiudi i movimenti e spunta i pagamenti fatti.\nPer usarlo in gruppo tocca Condividi e manda un link: ogni modifica arriva a tutti da sola.'],
  ['Cassa', 'È un fondo comune: ognuno versa in cassa e le spese si pagano da lì.\nSi accende alla creazione del conto, oppure dopo dal conto: puoi indicare la quota iniziale di ognuno e, se ci sono già delle spese, quali erano pagate dal fondo.\nIn Saldi vedi quanto c\'è in cassa, quanto ha versato ognuno e il resto che gli spetta.\nAlla chiusura il pareggio dice quanto la cassa rende a ciascuno.'],
  ['Chi modifica e chi partecipa', 'Lo decide il link. Chi ha il link di modifica aggiunge, cambia e approva; chi ha il link "partecipa" legge e propone.\nPrima di decidere si vede l\'effetto della proposta sui conti.\nA conto chiuso chi partecipa può segnare un pagamento come fatto; chi ha il link di modifica lo conferma.\nI movimenti nati o cambiati da una proposta portano una spunta: aprili per sapere chi l\'ha proposta, chi l\'ha approvata e quando.\nLa campanella raccoglie proposte, esiti e novità arrivate dagli altri; il punto segna quelle non lette.'],
  ['Online e senza rete', 'Il conto aperto si aggiorna ogni 10 secondi, e subito quando lo modifichi o torni sull\'app. Se non tocchi nulla per 5 minuti, ogni minuto.\nSenza rete lavori come sempre: "Non ancora aggiornato" sparisce quando le modifiche sono partite.\nSe due persone cambiano insieme lo stesso movimento vale la modifica più recente; il Registro le ricorda entrambe.'],
  ['Cosa va online', 'Solo i conti che condividi. Partono già cifrati dal telefono: il servizio non legge nomi, importi, descrizioni o foto, perché la chiave sta nel link.\nIl servizio conserva il contenuto cifrato, le date e un codice casuale, nell\'Unione europea.\nUn conto che nessuno apre per 24 mesi si cancella dal servizio; la copia sui telefoni resta, e si può rimettere online con gli stessi link.\nPuoi toglierlo dall\'online quando vuoi, dal conto.'],
  ['Altre valute', 'Il conto ha una valuta sola, scelta alla creazione: saldi e pareggio sono lì.\nPer una spesa in un\'altra valuta tocca la sigla accanto all\'importo; la prima volta conferma il cambio indicativo della Banca centrale europea o scrivi il tuo, per esempio 1 € = 1,08 USD.\nNell\'elenco vedi l\'importo convertito e, sotto, quello originale.\nIl cambio si corregge dal conto, in Valuta: si ricalcolano tutti i movimenti in quella valuta.'],
  ['Casa e spese ricorrenti', 'Per un appartamento basta un conto che resta aperto: affitto, bollette, condominio e riparazioni sono spese come le altre, con la loro categoria.\nIn una spesa scegli Si ripete e dalla prossima volta entra da sola: ogni mese, ogni due, ogni anno. Un avviso te lo dice.\nUna bolletta che riguarda più mesi si divide su quelli in Analisi: scegli i Mesi coperti.\nIn Analisi vedi le spese nel tempo, per categoria o per persona, come istogramma, linee o torta.\nTutte le ricorrenti stanno in fondo ad Analisi.\nI pagamenti fra voi sono versamenti: riportano i saldi verso lo zero senza chiudere il conto.'],
  ['Elenco dei movimenti', 'Ogni giorno mostra i tre movimenti più recenti; "Altri" ne apre altri cinque e "Vedi tutti" apre il giorno intero in una finestra. Toccando la data il giorno si chiude o si apre.\nSotto l\'importo c\'è chi ha aggiunto il movimento e a che ora.\nIl pulsante accanto a Movimenti cerca, raggruppa, ordina e filtra per persona; Azzera torna alla vista di partenza.\nIl Registro, in alto, elenca tutti i movimenti e le modifiche in ordine di tempo.'],
  ['Opzioni', 'Una spesa si divide in parti uguali, a quote o in percentuale, a importi.\nL\'icona della spesa si sceglie da sola dalla descrizione: toccala per cambiarla.\nAnche il conto ha la sua icona, accanto al nome: toccala per sceglierne un\'altra.\nTesto veloce aggiunge più movimenti insieme, scritti o dettati.\nA una spesa puoi allegare la foto dello scontrino.\nL\'arrotondamento evita i pagamenti con i centesimi.\nChi arriva dopo può entrare anche nelle spese già segnate.'],
  ['Esempio', 'Anna paga 30,00 di benzina per Anna, Luca e Sara: la parte di ciascuno è 10,00. Anna ha saldo +20,00, Luca e Sara -10,00. Quando Luca e Sara danno 10,00 ad Anna, siete pari.'],
  ['Attenzione', 'Un conto non condiviso sta solo su questo dispositivo: se cancelli i dati del browser si perde. Fai ogni tanto un backup dalle Impostazioni.\nSafari può cancellare da solo i dati di un sito che non apri da 7 giorni: con romana nella schermata Home non succede.\nUn conto condiviso si ritrova dal suo link, anche su un altro telefono. Se perdi il link di modifica e nessun altro lo ha, resta solo da leggere: tienilo in un posto tuo.\nSe succede, chi ha ancora il conto può farne una copia nuova, dalle opzioni del conto.\nIl backup contiene i link dei tuoi conti: non mandarlo ad altri. Per dare una copia usa File, in Condividi.\nSu iPhone l\'app nella schermata Home e Safari hanno dati separati: copia il link dalla chat e usa Apri link.\nDue persone con lo stesso nome, aggiunte da telefoni diversi, diventano una sola.'],
  ['Le parole', 'Conto: le spese di un viaggio, una cena, un periodo.\nSpesa: qualcuno paga per più persone.\nVersamento: soldi dati da una persona ad altre.\nSaldo: quanto devi ricevere (+) o dare (-).\nPareggio: i pagamenti che riportano tutti a zero.\nRegistro: chi ha cambiato cosa, e quando.\nCassa: il fondo comune del conto.\nProposta: un movimento o una persona in attesa di approvazione.']
];

// ---------- stato ----------
const K = 'pari.v1';
const base0 = () => ({ conti: {}, me: {}, rete: {}, ro: {}, visti: {}, nov: {}, vista: {}, cestino: {}, tent: {}, salvi: {}, backup: 0, promemoria: 0, ultimo: null, imp: { tema: 'auto', splash: true, info: true } });
let S, letto = null, illeggibile = false; // letto: il testo sul telefono come lo si è lasciato, per accorgersi se un'altra scheda lo ha cambiato
function leggi() {
  const b = base0(); let d = {}, testo = null;
  try { testo = localStorage.getItem(K); d = JSON.parse(testo || '{}') || {}; }
  catch { illeggibile = true; try { localStorage.setItem(K + '.copia', testo); } catch { } }
  S = Object.assign(b, d); letto = testo; for (const k of ['cond', 'inviato', 'pinv']) delete S[k]; S.imp = Object.assign(base0().imp, S.imp);
}
leggi();
const U = { giu: {}, tutti: {}, ana: {}, vista: S.ultimo && S.conti[S.ultimo] ? 'conto' : 'conti', tab: 'mov', fogli: [], nonSalva: false };
const C = () => S.conti[S.ultimo];
const ro = (c) => S.rete[c.id] ? !S.rete[c.id].km : !!S.ro[c.id]; // ro senza rete: una copia della 0.6 aperta con "partecipa"
const ultima = (c) => c.log.length ? c.log[c.log.length - 1].t : c.creato;
const io = (c) => P.persone(c).find(p => p.id === S.me[c.id]) || (ro(c) && P.inAttesa(c).find(p => p.tipo === 'persona' && p.per.id === S.me[c.id])?.per) || undefined; // chi partecipa può essersi proposto, e non essere ancora nel conto
// il link decide: chi ha aperto un link "partecipa" (ro) legge e propone, chi ha il link di modifica può tutto
const firma = (c, m) => { const a = io(c); if (a) m.aut = a.id; return m; }; // un movimento nuovo ricorda chi l'ha aggiunto
const propone = (c) => ro(c) && !c.noprop && !!S.rete[c.id] && !['chiave', 'assente'].includes(S.rete[c.id].st); // chi partecipa, se le proposte sono accese e il link vale ancora
const fermo = (c) => c.stato === 'chiuso' || (ro(c) && !propone(c)); // qui non si aggiunge e non si propone
// avvisi di questo telefono: le proposte da decidere, l'esito delle proprie, e le voci del Registro arrivate dagli altri
const avvisi = (c) => {
  const me = S.me[c.id], mia = (p) => !!me && p.da === me, nov = new Set(S.nov[c.id]), mie = new Set((c.prop || []).filter(mia).map(p => p.id));
  return [...P.proposte(c).filter(p => p.stato === 'attesa' ? !ro(c) && !mia(p) : mia(p)).map(p => ({ k: p.id + ':' + p.stato, t: p.u, p })),
    ...c.log.filter(l => nov.has(l.id) && !(me && l.p === me) && !mie.has(l.q)).map(l => ({ k: l.id, t: l.t, l }))].sort((a, b) => b.t - a.t).slice(0, 30);
};
const nonLetti = (c, L = avvisi(c)) => L.filter(x => !(S.visti[c.id] || []).includes(x.k));
const letti = (c) => { S.visti[c.id] = avvisi(c).map(x => x.k); };
const autore = (c) => io(c)?.nome || 'Qualcuno';
const V = (c, x) => P.fmtV(x, c.valuta);
const Q = (c, m) => P.fmt(P.valore(c, m)); // importo di un movimento nella valuta del conto
const tempo = (c) => Math.max(ora(), P.ultimaOra(c) + 1); // sempre dopo l'ultima modifica, anche con orologi diversi
const mettiSe = (o, k, v) => { if (v === undefined) delete o[k]; else o[k] = v; };

// l'app aperta due volte: quello che l'altra scheda ha salvato si unisce, non si sovrascrive
function fondi(testo) {
  let d, b; try { d = JSON.parse(testo); b = JSON.parse(letto || '{}') || {}; } catch { return; } if (!d || !d.conti) return;
  const eq = (x, y) => JSON.stringify(x) === JSON.stringify(y), reti = [{ ...S.rete }, d.rete || {}].map(copiaDi), ver = (i, id) => reti[i][id]?.ver || 0;
  const metti = (k, id, x) => { const o = S[k][id]; if (x === undefined) delete S[k][id]; else if (o && x && typeof o === 'object' && typeof x === 'object' && !Array.isArray(o)) { for (const n in o) delete o[n]; Object.assign(o, x); } else S[k][id] = x; };
  for (const k of ['conti', 'rete', 'me', 'ro', 'visti', 'nov', 'vista', 'cestino', 'salvi']) for (const id of new Set([...Object.keys(d[k] || {}), ...Object.keys(b[k] || {})])) {
    const a = S[k][id], y = b[k]?.[id], x = d[k]?.[id]; if (eq(x, y) || eq(x, a)) continue; // lì non è cambiato niente
    if (eq(a, y)) metti(k, id, x);
    else if (k === 'conti') {
      const r = reti[0][id];
      if (a && x && r && !r.km) metti(k, id, ver(1, id) > ver(0, id) ? P.partecipa(x, a, Object.keys(r.mie || {})) : P.partecipa(a, x, Object.keys(reti[1][id]?.mie || {})));
      else if (a && x) metti(k, id, P.unisci(a, x).c);
      else if (x && S.cestino[id]) S.cestino[id].c = P.unisci(S.cestino[id].c, x).c;
    } else if (k === 'rete' && a && x) { const mie = { ...a.mie, ...x.mie }, sue = [...new Set([...(a.sue || []), ...(x.sue || [])])], seg = a.seg || x.seg; if (ver(1, id) > ver(0, id)) metti(k, id, x); const r = S.rete[id]; if (Object.keys(mie).length) r.mie = mie; if (sue.length) r.sue = sue; if (seg) r.seg = seg; }
  }
  for (const id in S.conti) delete S.cestino[id];
  for (const k of ['backup', 'promemoria']) S[k] = Math.max(S[k] || 0, d[k] || 0);
  if (eq(S.imp, b.imp)) S.imp = Object.assign(base0().imp, d.imp);
  letto = testo;
}
function salva() {
  let disco = null; try { disco = localStorage.getItem(K); } catch { } if (disco && disco !== letto) fondi(disco);
  for (const id in S.conti) S.conti[id].v = P.versione(S.conti[id]);
  let parte = false; for (const id in S.rete) { const r = S.rete[id], x = daMandare(id); if (x) r.sp = parte = true; else delete r.sp; }
  try { const s = JSON.stringify(S); localStorage.setItem(K, s); letto = s; U.nonSalva = false; } catch { U.nonSalva = true; }
  if (parte) presto();
}
// una voce del Registro: il codice k con i suoi valori v, e la stessa frase già scritta (x) per le app fino alla 0.9.0. q: la proposta di cui parla
function segnaVoce(c, t, [k, v = {}], q) { v = copiaDi(v); c.log.push({ id: P.uid(), t, a: autore(c), p: io(c)?.id, x: P.frase(k, v), k, v, ...(q && { q }) }); }
function cambia(c, fn, x, q) {
  if (ro(c)) return toast('Qui puoi solo proporre'); // il conto lo cambia solo chi ha il link di modifica
  const t = tempo(c); fn(c, t); segnaVoce(c, t, x, q);
  salva(); render();
}

// ---------- avvisi ----------
let tT;
function toast(msg, az, fn) {
  clearTimeout(tT);
  const box = $('#avvisi');
  box.innerHTML = `<div class="toast"><span>${h(msg)}</span>${az ? `<button>${h(az)}</button>` : ''}</div>`;
  const t = box.firstChild, via = () => { t.classList.add('via'); setTimeout(() => t.remove(), 200); };
  if (az) t.querySelector('button').onclick = () => { clearTimeout(tT); t.remove(); fn(); };
  tT = setTimeout(via, az ? 6000 : 2600);
}
const info = (n) => S.imp.info ? `<button class="info" data-a="info" data-n="${n}" aria-label="Spiegazione: ${h(INFO[n][0])}">${ic('info')}</button>` : '';

// ---------- fuoco: resta dov'era anche se la pagina si ridisegna ----------
function chiave(el) {
  const d = el && el.dataset; if (!d) return null;
  const s = ['a', 'k', 'q', 'p', 'ch', 'id', 'v', 'n', 'i', 'm'].filter(k => k in d).map(k => `[data-${k}="${CSS.escape(d[k])}"]`).join('');
  return s || null;
}
function conFuoco(r, fn) {
  const el = r.contains(document.activeElement) ? document.activeElement : null, k = chiave(el);
  const val = el?.dataset.ch ? el.value : null, a = el?.selectionStart, b = el?.selectionEnd;
  fn();
  const n = k && $(k, r); if (!n) return;
  if (val != null) n.value = val;
  n.focus({ preventScroll: true });
  if (a != null) try { n.setSelectionRange(a, b); } catch { }
}

// ---------- viste ----------
const scuro = matchMedia('(prefers-color-scheme: dark)');
const tema = () => S.imp.tema === 'auto' ? (scuro.matches ? 'scuro' : 'chiaro') : S.imp.tema;
let premuto = false, dito = false, attesa = false, arrivi = false; // un ridisegno tra pressione e rilascio farebbe perdere il tocco
function render(foglio = true) {
  if (premuto) { attesa = true; return; }
  attesa = false;
  const t = tema(); document.documentElement.dataset.tema = t;
  document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.content = t === 'scuro' ? '#1C1814' : '#F3EEE2'; });
  if (U.vista === 'conto' && !C()) U.vista = 'conti';
  const app = $('#app'), k = U.vista + (U.vista === 'conto' ? U.tab + S.ultimo : ''), entra = k !== U.k; U.k = k;
  const g0 = $('.cols', app), era = g0 && [g0.dataset.g, g0.scrollLeft];
  conFuoco(app, () => {
    app.className = entra ? 'entra' : ''; // le animazioni di ingresso solo quando cambia la vista
    app.innerHTML = U.vista === 'conti' ? vConti() : vConto(C());
  });
  const g = $('.cols', app); if (g) g.scrollLeft = era && era[0] === g.dataset.g ? era[1] : 1e6; // di partenza si vedono le colonne più recenti
  if (entra) scrollTo(0, 0);
  if (foglio) renderFoglio();
}
// novità arrivate da fuori: mai sotto il dito, e mai dentro un foglio in cui si sta scrivendo
const VIVI = ['blocco', 'filtri', 'avvisi', 'registro', 'estratto', 'eliminati', 'condividi', 'proposta', 'origine'];
function aggiornaSchermo() {
  if (premuto || dito) { arrivi = true; return; }
  // la riga che si sta leggendo resta dov'è, anche se sopra ne arrivano altre
  const L = scrollY > 40 && !top() ? [...document.querySelectorAll('main [data-id]')].find(e => e.getBoundingClientRect().bottom > 72) : null, dove = L && L.getBoundingClientRect().top, sel = L && chiave(L);
  const scrive = top() && $('#fogli').contains(document.activeElement) && document.activeElement.matches('input,textarea') && !(top().t === 'proposta' && !P.inAttesa(C()).some(p => p.id === top().id));
  arrivi = false; render(!top() || (VIVI.includes(top().t) && !scrive));
  const e = sel && $(sel, $('#app')); if (e) scrollBy(0, e.getBoundingClientRect().top - dove);
}

const avvisoSalva = () => U.nonSalva ? `<div class="striscia err">${ic('avviso')}<span>Non riesco a salvare qui. Fai una copia.</span><button data-a="esporta">Esporta</button></div>` : '';
function stato(c, tutto) { // nella scheda del conto chi partecipa vede anche se è chiuso
  if (ro(c)) return `<span class="pill">${ic('occhio')}Partecipi</span>` + (tutto ? chiusura(c) : '');
  return chiusura(c);
}
function chiusura(c) {
  if (c.stato !== 'chiuso') return '';
  return P.pagamenti(c).length ? `<span class="pill acc">${ic('chiuso')}Chiuso</span>` : `<span class="pill ok">${ic('ok')}Pari</span>`;
}
// come sta la copia online, solo quando c'è qualcosa da sapere
const GUAI = { chiave: 'Il link di questo conto è stato rinnovato: la tua copia non si aggiorna più. Chiedi quello nuovo.', assente: 'Questo conto non è più online: la tua copia resta qui.', vecchia: 'Il conto usa una versione più nuova: aggiorna romana.', guasto: 'Non riesco a leggere il conto online: la tua copia resta qui.', grande: 'Il conto è diventato troppo grande: le ultime modifiche restano su questo telefono.' };
function avvisoRete(c) {
  const r = S.rete[c.id], g = r && giro(c.id);
  if (!r) return ro(c) ? `<div class="striscia">${ic('avviso')}<span>Copia di una versione vecchia: chiedi il link nuovo.</span></div>` : '';
  if (r.st) return `<div class="striscia err">${ic('avviso')}<span>${GUAI[r.st]}</span>${r.st === 'assente' && r.km ? '<button data-a="rimetti">Rimetti online</button>' : ['assente', 'guasto'].includes(r.st) ? '<button data-a="riprova">Riprova</button>' : ''}</div>`;
  if (g.male) return `<div class="striscia">${ic('attesa')}<span>Non ancora aggiornato</span><button data-a="riprova">Riprova</button></div>`;
  return soloQui(c) ? `<div class="striscia alta">${ic('avviso')}<span>Solo questo telefono può modificare il conto. Manda a te stesso il link di modifica: se cambi telefono o svuoti il browser, serve quello.</span><button data-a="link" data-m="m">Salva il link</button><button class="mute" data-a="hoSalvato">Fatto</button></div>` : '';
}
// il link di modifica non è ancora uscito da questo telefono, e nel Registro non c'è nessun altro che modifica
const soloQui = (c) => !!S.rete[c.id]?.km && !S.rete[c.id].st && !S.salvi[c.id] && !c.log.some(l => l.p && l.p !== S.me[c.id]);
const mioSaldo = (c) => io(c) && P.movimenti(c).length ? P.saldi(c).find(s => s.id === S.me[c.id])?.saldo ?? null : null;
const saldoTesto = (x) => `<span class="sd ${tinta(x)}"><span class="mono">${segno(x)}</span></span>`;
const parola = (x) => x > 0 ? 'deve avere' : x < 0 ? 'deve dare' : 'in pari';

function serveBackup() {
  const L = Object.values(S.conti).filter(c => P.movimenti(c).length && !S.rete[c.id]); // quelli online si ritrovano dal link
  if (!L.length || ora() < S.promemoria) return false;
  return S.backup ? ora() - S.backup > 30 * GIORNO : ora() - Math.min(...L.map(c => c.creato || ora())) > (U.fisso === false ? 2 : 7) * GIORNO; // se il browser non promette di tenere i dati, si avvisa prima
}

function rigaConto(c) {
  const mio = mioSaldo(c), st = stato(c), nl = nonLetti(c).length;
  return `<div class="riga due"><button class="rb" data-a="apri" data-id="${c.id}">
      <span class="ico">${icoConto(c)}</span>
      <span class="tx"><span class="r1"><span class="t1">${nl ? '<i class="punto"></i><span class="sr">Avvisi non letti. </span>' : ''}${h(c.nome)}</span>${mio == null ? '' : `<span class="sr">Il tuo saldo</span>${saldoTesto(mio)}`}</span>
      <span class="t2">${pila(c)}<span class="mono">${V(c, P.totaleSpese(c))}</span><span class="sp"></span>${st}</span></span></button>
    <button class="ib" data-a="menuC" data-id="${c.id}" aria-label="Opzioni di ${h(c.nome)}">${ic('altroMenu')}</button></div>`;
}
const esempi = `<div class="fila mb"><button class="btn ghost" data-a="esempio">${ic('bilancia')}Alla romana</button><button class="btn ghost" data-a="esempio" data-v="cassa">${ic('cassa')}Con Cassa</button></div><button class="btn ghost" data-a="esempio" data-v="casa">${ic('casa')}Appartamento</button>`;
function vConti() {
  const L = Object.values(S.conti).sort((a, b) => ultima(b) - ultima(a));
  const ap = L.filter(c => c.stato !== 'chiuso'), ch = L.filter(c => c.stato === 'chiuso'), mostra = U.chiusi ?? !ap.length;
  return `<header class="top"><h1 class="tit">${LOGO('accanto')}</h1>
    <button class="ib" data-a="imp" aria-label="Impostazioni">${ic('impo')}</button></header>
    <main>${avvisoSalva()}${L.length ? '' : `<div class="vuoto">${MARK()}<p>Facciamo alla romana?</p><button class="btn acc" data-a="nuovoConto">${ic('piu')}Nuovo conto</button><p class="nota">Oppure prova un esempio</p>${esempi}</div>`}
    ${ap.length ? `<div class="sez"><h2>Aperti</h2><span class="sp"></span>${info('conti')}</div><div class="card lista">${ap.map(rigaConto).join('')}</div>` : ''}
    ${ch.length ? `<div class="sez"><button class="apri" data-a="togChiusi" aria-expanded="${mostra}">Chiusi<span class="num">${ch.length}</span>${ic('giu', mostra ? 'su' : '')}</button><span class="sp"></span>${ap.length ? '' : info('conti')}</div>${mostra ? `<div class="card lista">${ch.map(rigaConto).join('')}</div>` : ''}` : ''}
    ${serveBackup() ? `<div class="striscia">${ic('scarica')}<span>Fai una copia dei conti</span><button data-a="esporta">Esporta</button><button class="mute" data-a="rinvia">Più tardi</button></div>` : ''}</main>
    <div class="bot"><nav class="az">${L.length ? `<button class="btn acc" data-a="nuovoConto">${ic('piu')}Nuovo conto</button>` : ''}<button class="btn ghost" data-a="apriLink">${ic('link')}Apri link</button></nav></div>`;
}

function vConto(c) {
  const mod = !ro(c), avv = avvisi(c), nl = nonLetti(c, avv).length;
  const tb = (v, i, t) => `<button class="tb ${U.tab === v ? 'on' : ''}" data-a="tab" data-v="${v}"${U.tab === v ? ' aria-current="page"' : ''}>${ic(i)}${t}</button>`;
  return `<header class="top">
      <button class="ib" data-a="conti" aria-label="Tutti i conti">${ic('indietro')}</button>
      <button class="tit" data-a="contoMenu"><h1>${h(c.nome)}</h1></button>
      ${avv.length ? `<button class="ib ${nl ? 'dot' : ''}" data-a="avvisi" aria-label="Avvisi${nl ? `, ${nl} non ${nl === 1 ? 'letto' : 'letti'}` : ''}">${ic('campana')}</button>` : ''}
      <button class="ib" data-a="registro" aria-label="Registro">${ic('storia')}</button>
      <button class="ib" data-a="condividi" aria-label="Condividi">${ic('condividi')}</button>
      <button class="ib" data-a="contoMenu" data-v="2" aria-label="Opzioni del conto">${ic('altroMenu')}</button></header>
    <main>${avvisoSalva()}${avvisoRete(c)}${U.tab === 'saldi' ? vSaldi(c) : U.tab === 'ana' ? vAna(c) : vMov(c)}</main>
    <div class="bot"><nav>${tb('mov', 'elenco', 'Movimenti')}${tb('saldi', 'bilancia', 'Saldi')}${tb('ana', 'grafico', 'Analisi')}
      ${!fermo(c) ? `<button class="fab" data-a="nuovoMov" aria-label="${mod ? 'Nuovo movimento' : 'Proponi una spesa'}">${ic('piu')}</button>` : ''}</nav></div>`;
}

const verso = (c, m) => `<span class="nm">${h(P.nomeDi(c, m.da))}</span>${FR}<span class="nm">${h(Object.keys(P.quoteDi(m)).map(k => P.nomeDi(c, k)).join(', '))}</span>`;
const comeDivisa = (c, m) => [P.perTesto(c, m.div === 'importi' ? Object.keys(P.quoteDi(m)) : m.per || []), m.div === 'quote' ? 'a quote' : m.div === 'importi' ? 'a importi' : ''].filter(Boolean).join(', ');
const spunta = (m) => m.pr ? `${ic('ok', 'pos sp')}<span class="sr">Da una proposta approvata</span>` : ''; // solo sui movimenti nati o cambiati da una proposta
const giri = (m) => m.rc ? `${ic('ripeti', 'sp')}<span class="sr">Ricorrente</span>` : ''; // nata da una spesa che si ripete, o quella da cui è partita
const graffa = (m) => m.foto ? `${ic('allegato', 'sp')}<span class="sr">Con foto</span>` : '';
const orig = (c, m) => m.val ? ` - <span class="nr">${h(P.originale(c, m))}</span>` : ''; // l'importo com'è stato scritto, se è in un'altra valuta
function testoRiga(c, m) {
  if (m.tipo === 'versa') return `<span class="tx"><span class="t1 vs">${verso(c, m)}</span><span class="t2"><span class="tr ${m.val ? 'va' : ''}">${h(m.pg ? 'Pareggio' : m.desc || 'Versamento')}${orig(c, m)}</span>${giri(m)}${graffa(m)}${spunta(m)}</span></span>`;
  const d = comeDivisa(c, m);
  return `<span class="tx"><span class="t1">${h(m.desc || 'Spesa')}</span><span class="t2">${av(c, m.da)}<span class="tr ${m.val ? 'va' : ''}">${h(P.nomeDi(c, m.da))}${orig(c, m)}${d ? ' - ' + h(d) : ''}</span>${giri(m)}${graffa(m)}${spunta(m)}</span></span>`;
}
const perGiorno = (L, data, riga) => { // elenco diviso per giorno, una carta ciascuno
  const g = new Map(); L.forEach(x => { const k = data(x); g.has(k) ? g.get(k).push(x) : g.set(k, [x]); });
  return [...g].map(([k, v]) => `<div class="blocco"><h3 class="giorno">${nomeGiorno(k)}</h3><div class="card lista">${v.map(riga).join('')}</div></div>`).join('');
};
// importo e, sotto in piccolo, chi l'ha aggiunto e quando: l'ora sotto il suo giorno, la data nelle altre viste
function importo(c, m, conData) {
  const sola = m.id.startsWith('rc-'), chi = sola ? 'da sola' : m.aut ? P.nomeDi(c, P.canonica(c, m.aut)) : '?', q = conData ? P.dataIt(m.data).slice(0, 5) : !sola && m.c > 1e11 ? oraDi(m.c) : ''; // una ricorrente entra da sola: non ha un'ora
  return `<span class="am"><span>${Q(c, m)}</span><span class="cq">${chi === '?' ? '' : `<span class="tr">${h(chi)}</span>`}${q ? `<span>${q}</span>` : ''}</span></span>`;
}
function grande(c, x = P.totaleSpese(c)) {
  const [i, d] = P.fmt(x).split(',');
  return `<div class="gr"><div class="big" style="--n:${(i.length * .58 + 1 + c.valuta.length * .3).toFixed(2)}"><span class="sr">Totale spese</span>${i}<small>,${d}</small><i>${h(c.valuta)}</i></div></div>`;
}

// cosa chiede una proposta, in parole: per il Registro, gli avvisi e il riquadro delle rifiutate
const COSA = { nuova: 'propone', modifica: 'propone una modifica', elimina: 'propone di eliminare', persona: 'propone una persona', pagato: 'segna un pagamento' };
function cosaV(c0, p) {
  if (p.tipo === 'persona') return { t: 'persona', chi: p.per.nome };
  const c = P.conPersone(c0, p), o = p.rif && c.mov.find(x => x.id === p.rif), m = p.tipo === 'nuova' || p.tipo === 'pagato' ? p.mov || o : o;
  if (!m) return { t: 'niente' };
  if (p.tipo !== 'modifica') return { t: p.tipo, m: P.istanza(c, m) };
  const dif = p.stato !== 'ok' && !o.del ? P.differenzeV(c, o, P.movProposto(c, p)) : []; // approvata, la differenza non c'è più: è già nel movimento
  return { t: 'modifica', s: o.tipo === 'versa' ? 1 : 0, d: o.desc || '', dif };
}
const cosaProp = (c, p) => P.testoCosa(cosaV(c, p));
const personaProp = (c, p) => av({ persone: [...c.persone, p.per] }, p.per.id, 'm pp');
function rigaProp(c0, p) {
  const c = P.conPersone(c0, p), m = P.movProposto(c, p), pers = p.tipo === 'persona';
  return `<button class="riga" data-a="proposta" data-id="${p.id}">${pers ? personaProp(c0, p) : m ? icoMov(m) : `<span class="ico err">${ic('avviso')}</span>`}<span class="tx">
      ${pers ? `<span class="t1">${h(p.per.nome)}</span>` : !m ? '<span class="t1">Movimento non più presente</span>' : m.tipo === 'versa' ? `<span class="t1 vs">${verso(c, m)}</span>` : `<span class="t1">${h(m.desc || 'Spesa')}</span>`}
      <span class="t2">${av(c, p.da)}<span class="tr va">${h(P.nomeDi(c, p.da))} ${COSA[p.tipo]}</span></span></span>${m ? `<span class="am">${Q(c, m)}</span>` : ''}</button>`;
}
// effetto sui conti, prima e dopo: lo stesso riquadro per una proposta, un conto che arriva e la Cassa che si accende
function effetto(b, k) {
  const v = (x, y, s) => `<span class="mono">${x === y ? s(y) : s(x) + FR + s(y)}</span>`;
  const r = [`<span class="nm">Totale spese</span>${v(...k.tot, P.fmt)}`];
  if (k.cassa) r.push(`<span class="nm">In cassa</span>${v(...k.cassa, P.fmt)}`);
  k.saldi.forEach(x => r.push(`<span class="nm">${av(b, x.id)}<span class="tr">${h(x.nome)}</span></span>${v(x.da, x.a, segno)}`));
  return `${lab('Effetto sui conti', info('effetto'))}<div class="eff">${r.map(x => `<div>${x}</div>`).join('')}</div>`;
}
// in cima ai Movimenti: le proposte in attesa e, per chi le ha fatte, quelle rifiutate, finché le toglie
function vProposte(c) {
  const L = P.proposte(c), att = P.inAttesa(c), no = L.filter(p => p.stato === 'no' && p.da === S.me[c.id] && sua(c, p));
  if (!att.length && !no.length) return ro(c) && c.noprop && c.stato !== 'chiuso' && S.rete[c.id] ? '<p class="nota">Le proposte sono spente: per ora puoi solo leggere.</p>' : '';
  return `<div class="sez"><h2>Proposte</h2>${att.length ? `<span class="num">${att.length}</span>` : ''}<span class="sp"></span>${info('proposte')}</div>
    ${no.map(p => `<div class="striscia err">${ic('avviso')}<span>Rifiutata${p.chi ? ' da ' + h(P.nomeDi(c, p.chi)) : ''}: ${frecce(cosaProp(c, p))}${p.nota ? ' - ' + h(p.nota) : ''}</span><button data-a="togliProp" data-id="${p.id}">Togli</button></div>`).join('')}
    ${att.length ? `<div class="card lista">${att.map(p => rigaProp(c, p)).join('')}</div>${!ro(c) && P.daRifiutare(c).length > 4 ? `<button class="btn ghost mt" data-a="rifiutaTutte">${ic('x')}Rifiuta tutte</button>` : ''}` : ''}
    ${ro(c) && c.noprop && c.stato !== 'chiuso' ? `<p class="nota">Le proposte sono spente: ${att.length ? 'chi ha il link di modifica non le riceve. Puoi ritirarle.' : 'per ora puoi solo leggere.'}</p>` : ''}`;
}

// vista dell'elenco: resta su questo telefono e non viaggia nei link
const vista = (c) => ({ ...P.VISTA, ...S.vista[c.id] });
const diversa = (v) => Object.keys(P.VISTA).some(k => v[k] !== P.VISTA[k]);
const quantiVisti = (c) => P.vedi(c, vista(c)).reduce((a, g) => a + g.mov.length, 0);
const PRIMI = 3, PASSO = 5;
function elencoMov(c) {
  const v = vista(c), base = !diversa(v), G = P.vedi(c, v), giorno = v.per === 'giorno';
  if (!G.length) return `<div class="vuoto">${ic('altro')}<p>${base ? 'Nessun movimento' : 'Nessun movimento con questa vista'}</p></div>`;
  return G.map(g => {
    const id = [c.id, v.per, g.k].join('|'), giu = !!U.giu[id], n = g.mov.length, corto = base && n > 4, tutto = n <= PRIMI + PASSO + 1, visti = !corto || (U.tutti[id] && tutto) ? n : U.tutti[id] ? PRIMI + PASSO : PRIMI; // di partenza ogni giorno mostra i tre più recenti, poi altri cinque; il resto in una finestra a parte
    const riga = (m) => `<button class="riga" data-a="mov" data-id="${m.id}">${icoMov(m)}${testoRiga(c, m)}${importo(c, m, !giorno)}</button>`;
    return `<div class="blocco">${v.per === 'niente' ? '' : `<h3 class="giorno"><button data-a="gruppo" data-id="${h(id)}" aria-expanded="${!giu}"><span>${h(giorno ? nomeGiorno(g.k) : g.tit)}</span>${g.tot ? `<span class="mono">${P.fmt(g.tot)}</span>` : ''}${ic('giu', giu ? '' : 'su')}</button></h3>`}
      ${giu ? '' : `<div class="card lista">${g.mov.slice(0, visti).map(riga).join('')}${visti === n ? '' : visti === PRIMI ? `<button class="riga altri" data-a="altri" data-id="${h(id)}">Altri ${tutto ? n - PRIMI : PASSO}${ic('giu')}</button>` : `<button class="riga altri" data-a="blocco" data-id="${h(id)}">Vedi tutti<span class="num">${n}</span></button>`}</div>`}</div>`;
  }).join('');
}
function vMov(c) {
  const mio = mioSaldo(c), n = P.persone(c).length, k = P.cassa(c), ci = P.movimenti(c).length > 0, div = diversa(vista(c));
  return `<div class="card hero">${grande(c)}<div class="sub">${pila(c)}<span aria-label="${n} partecipanti">${n}</span>${k ? `<span class="pill ${k.rosso ? 'neg' : ''}">${ic('cassa')}<span class="sr">In cassa</span><span class="mono">${P.fmt(k.dentro)}</span></span>` : ''}${stato(c, true)}<span class="sp"></span>
      ${mio == null ? '' : `<span class="mio"><span class="sr">Il tuo saldo</span>${av(c, S.me[c.id])}${saldoTesto(mio)}</span>`}</div></div>
    ${vProposte(c)}
    <div class="sez"><h2>Movimenti</h2><span class="sp"></span>${div ? '<button class="azz" data-a="azzera">Azzera</button>' : ''}${ci || div ? `<button class="info ${div ? 'dot' : ''}" data-a="vedi" aria-label="Vedi: cerca, raggruppa e ordina${div ? ', vista cambiata' : ''}">${ic('vedi')}</button>` : ''}${!fermo(c) ? `<button class="info" data-a="veloce" aria-label="Testo veloce">${ic('note')}</button>` : ''}${info(ro(c) ? 'ro' : 'mov')}</div>
    ${elencoMov(c)}`;
}

const chiP = (p) => [p.da, p.a, p.imp].join('|'), pagCon = (c, el) => P.pagamenti(c).find(p => chiP(p) === el.dataset.i); // un pagamento si riconosce da chi, a chi e quanto: il suo posto nell'elenco può cambiare
function vSaldi(c) {
  const sal = P.saldi(c).filter(s => s.id !== P.CASSA), k = P.cassa(c), pg = P.pagamenti(c), mod = !ro(c), chiuso = c.stato === 'chiuso', max = Math.max(1, ...sal.map(s => Math.abs(s.saldo)));
  // la Cassa sta a parte, non fra le persone: quanto c'è dentro, chi la tiene, l'avviso se è in rosso e il gesto per versare
  const fondo = !k ? '' : `<div class="sez"><h2>Cassa</h2><span class="sp"></span>${info('cassa')}</div>
    <div class="card lista"><button class="riga" data-a="estratto" data-id="${P.CASSA}">${av(c, P.CASSA, 'm')}<span class="tx"><span class="r1"><span class="t1">In cassa</span><span class="mono ${k.rosso ? 'neg' : ''}">${V(c, k.dentro)}</span></span>
      <span class="t2"><span class="tr">${k.tiene ? 'La tiene ' + h(P.nomeDi(c, k.tiene)) : `Versati ${P.fmt(k.versato)}, spesi ${P.fmt(k.speso)}`}</span></span></span></button></div>
    ${k.rosso ? `<div class="striscia err">${ic('avviso')}<span>Le spese superano i versamenti di ${V(c, -k.dentro)}. Per ricaricare: ${V(c, k.ricarica)} a testa.</span></div>` : ''}
    ${fermo(c) ? '' : `<button class="btn ghost mt" data-a="versaCassa">${ic('cassa')}Versa in cassa</button>`}`;
  const righe = sal.map(s => `<button class="riga sal" data-a="estratto" data-id="${s.id}">${av(c, s.id, 'm')}<span class="tx"><span class="r1"><span class="t1">${h(s.nome)}</span>
      ${s.saldo ? saldoTesto(s.saldo) : ic('ok', 'pos')}</span>
      <span class="t2">${parola(s.saldo)}</span><span class="barra">${s.saldo ? `<i class="${tinta(s.saldo)}" style="width:${Math.abs(s.saldo) / max * 50}%"></i>` : ''}</span></span></button>`).join('');
  const da = pg.map(t => {
    const q = P.segnato(c, t), sotto = !q ? '' : `<span class="t2"><span class="tr va">${mod ? `Segnato da ${h(P.nomeDi(c, q.da))}, da confermare` : 'In attesa di conferma'}</span></span>`; // chi partecipa l'ha segnato come fatto
    const x = `${chiuso ? `<span class="chk ${q ? 'att' : ''}">${q ? ic('attesa') : ''}</span>` : av(c, t.da, 'm')}<span class="tx"><span class="t1 vs dac">${verso(c, { da: t.da, per: [t.a], imp: t.imp })}</span>${sotto}</span><span class="am">${P.fmt(t.imp)}</span>`;
    if (!mod && chiuso && q) return `<button class="riga" data-a="proposta" data-id="${q.id}">${x}</button>`;
    if (chiuso && propone(c)) return `<button class="riga" data-a="hoPagato" data-i="${chiP(t)}" role="checkbox" aria-checked="false">${x}</button>`;
    return mod && chiuso ? `<button class="riga" data-a="segna" data-i="${chiP(t)}" role="checkbox" aria-checked="false">${x}</button>` : `<div class="riga ${chiuso ? '' : 'ante'}">${x}</div>`;
  }).join('');
  const ok = (chiuso ? P.fatti(c) : []).map(m => {
    const x = `<span class="chk on">${ic('ok')}</span><span class="tx"><span class="t1 vs dac">${verso(c, m)}</span></span><span class="am">${P.fmt(m.imp)}</span>`;
    return mod ? `<button class="riga fatto" data-a="annullaSegna" data-id="${m.id}" role="checkbox" aria-checked="true">${x}</button>` : `<div class="riga fatto">${x}</div>`;
  }).join('');
  const festa = U.festa; U.festa = false;
  return `${fondo}<div class="sez"><h2>A che punto siamo</h2><span class="sp"></span>${info('saldi')}</div><div class="card lista">${righe}</div>
    <div class="sez"><h2>Chi dà a chi</h2>${c.arr > 1 ? `<span class="pill">arrot. ${P.fmt(c.arr)}</span>` : ''}<span class="sp"></span>${info('pareggio')}</div>
    ${pg.length ? '' : `<div class="card pari ${festa ? 'anima' : ''}">${MARK(festa)}<b>Siete pari</b></div>`}
    ${da || ok ? `<div class="card lista ${pg.length ? '' : 'mt'}">${da}${ok}</div>` : ''}
    ${chiuso && propone(c) ? pg.length ? '<p class="nota">Tocca un pagamento per segnarlo come fatto: lo conferma chi ha il link di modifica.</p>' : '' : ''}
    ${!mod || !P.movimenti(c).length ? '' : chiuso ? `<button class="btn ghost mt" data-a="riapri">${ic('aperto')}Riapri i movimenti</button>` : `<button class="btn ghost mt" data-a="chiudiMovimenti">${ic('chiuso')}Chiudi i movimenti</button>`}`;
}

// ---------- analisi: le spese per periodo, categoria e persona ----------
const ana = (c) => U.ana[c.id] || (U.ana[c.id] = { cat: [], chi: [] }), datiAna = (c) => P.analisi(c, ana(c), oggi()); // resta finché l'app è aperta
const inData = (s, o) => new Date(s + 'T12:00').toLocaleDateString('it-IT', o), GMA = { day: 'numeric', month: 'short', year: 'numeric' };
const nomePeriodo = (per, da, a) => per === 'mese' ? inData(da, { month: 'long', year: 'numeric' }) : per === 'anno' ? da.slice(0, 4) : da === a ? inData(da, GMA) : `${inData(da, GMA)} - ${inData(a, GMA)}`;
const nomeCol = (p, x) => p === 'mese' || p === 'anno' ? nomePeriodo(p, x.k) : nomePeriodo('', x.da, x.a);
const rigaCol = (a, x) => { if (a.passo === 'mese' || a.passo === 'anno' || a.da.slice(0, 4) !== a.a.slice(0, 4)) return nomeCol(a.passo, x); const g = (s) => inData(s, { day: 'numeric', month: 'short' }); return x.da === x.a ? g(x.da) : `${g(x.da)} - ${g(x.a)}`; }; // nell'elenco l'anno si scrive solo se serve
const cortoCol = (p, x) => p === 'mese' ? inData(x.k, { month: 'short' }) : p === 'anno' ? x.k.slice(0, 4) : p === 'giorno' ? +x.k.slice(8) : `${+x.da.slice(8)}/${+x.da.slice(5, 7)}`;
const pct = (x, tot) => P.fmt(tot ? x / tot * 10000 : 0) + '%', spese = (n) => n === 1 ? '1 spesa' : n + ' spese';
const tondo = (x) => { const k = 10 ** Math.floor(Math.log10(x)); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(y => y * k >= x) * k; }; // la linea in cima al grafico: una cifra che si legge
const DIST = [['tempo', 'Tempo'], ['cat', 'Categoria'], ['chi', 'Persona']], TIPI = { barre: ['grafico', 'Istogramma'], linee: ['linee', 'Linee'], torta: ['fette', 'Torta'] }, SERIE = 5; // quante voci hanno un colore loro: le altre stanno insieme, in grigio
const distDi = (v) => v.dist || 'tempo';
// i grafici che hanno senso: nel tempo niente torta, e le linee vogliono almeno due colonne
const tipiDi = (v, a) => [...(distDi(v) === 'tempo' ? ['barre'] : ['torta', 'barre']), ...(a.col.length > 1 ? ['linee'] : [])], tipoDi = (v, a) => { const L = tipiDi(v, a), t = (v.tipo || {})[distDi(v)]; return L.includes(t) ? t : L[0]; };
// il colore resta alla sua voce finché l'app è aperta, anche se cambia posto: una voce nuova prende il primo libero
function tinte(v, dist, L) {
  const m = ((v.tinte = v.tinte || {})[dist] = v.tinte[dist] || {}), usati = new Set(), T = {};
  for (const x of L) if (m[x.k] && !usati.has(m[x.k])) usati.add(T[x.k] = m[x.k]);
  for (const x of L) if (!T[x.k]) { let n = 1; while (usati.has(n)) n++; usati.add(T[x.k] = m[x.k] = n); }
  return T;
}
const segnoDiVoce = (c, dist, k, cls = '') => dist === 'chi' ? av(c, k, cls) : cls ? `<span class="ico">${ic(k)}</span>` : ic(k);
const ORDINI = { tempo: [['nuovo', 'Più recenti'], ['vecchio', 'Meno recenti'], ['giu', 'Più alti'], ['su', 'Più bassi']], voci: [['giu', 'Più alti'], ['su', 'Più bassi'], ['nome', 'Nome']] };
// cosa c'è nell'elenco sotto il grafico: i periodi, le singole spese di una colonna scelta, le categorie o le persone
const listaDi = (v, a) => distDi(v) !== 'tempo' ? 'voci' : a.sel || a.col.length < 2 ? 'spese' : 'tempo', ordDi = (v, a) => { const l = listaDi(v, a); return (v.ord || {})[l] || (l === 'voci' ? 'giu' : 'nuovo'); };
function ordina(L, o, tot, quando) { const T = { giu: (x, y) => tot(y) - tot(x), su: (x, y) => tot(x) - tot(y), nuovo: (x, y) => quando(y).localeCompare(quando(x)), vecchio: (x, y) => quando(x).localeCompare(quando(y)), nome: (x, y) => x.nome.localeCompare(y.nome, 'it') }; return [...L].sort(T[o]); }
function vociAna(c, v, a) {
  const l = listaDi(v, a), o = ordDi(v, a), d = distDi(v), max = (L) => Math.max(1, ...L.map(x => x.tot));
  if (l === 'spese') return ordina(a.righe, o, r => r.x, r => r.m.data || '').map(r => rigaSpesa(c, r));
  const L = l === 'tempo' ? a.col.filter(x => x.tot) : a[d], m = max(L), t = l === 'voci' && tipoDi(v, a) !== 'barre' ? tinte(v, d, a[d].slice(0, SERIE)) : {};
  if (l === 'tempo') return ordina(L, o, x => x.tot, x => x.k).map(x => `<button class="riga nuda" data-a="anaDett" data-n="sel" data-v="${x.k}"><span class="tx"><span class="r1"><span class="t1">${h(maiu(rigaCol(a, x)))}</span><span class="mono pc">${pct(x.tot, a.tot)}</span><span class="mono">${P.fmt(x.tot)}</span></span><span class="fetta"><i style="width:${Math.max(2, x.tot / m * 100)}%"></i></span></span></button>`);
  return ordina(L, o, x => x.tot, x => x.k).map(x => `<button class="riga" data-a="anaDett" data-n="${d}" data-v="${h(x.k)}">${segnoDiVoce(c, d, x.k, 'm')}<span class="tx"><span class="r1"><span class="t1">${h(x.nome)}</span><span class="mono">${P.fmt(x.tot)}</span></span>
    <span class="t2"><span>${spese(x.n)}</span><span class="sp"></span><span class="mono">${pct(x.tot, a.tot)}</span></span><span class="fetta"><i style="width:${Math.max(2, x.tot / m * 100)}%${t[x.k] ? `;background:var(--s${t[x.k]})` : ''}"></i></span></span></button>`);
}
const rigaSpesa = (c, r) => { const m = c.mov.find(x => x.id === r.m.id); return `<button class="riga" data-a="mov" data-id="${m.id}">${icoMov(m)}${testoRiga(c, m)}<span class="am"><span>${P.fmt(r.x)}</span>${r.x === r.m.imp ? '' : `<span class="cq">di ${P.fmt(r.m.imp)}</span>`}</span></button>`; };
const testaLista = (v, a) => { const l = listaDi(v, a); return scegli('anaOrd', ordDi(v, a), ORDINI[l === 'voci' ? 'voci' : 'tempo'], 'Ordina'); };

const LARGO = { giorno: 20, settimana: 30, mese: 20, anno: 34 };
const colonna = (c, x, on, azione, dentro, sotto) => `<button class="col ${on ? 'on' : ''}" ${azione} data-t="${h(x.t)}: ${h(V(c, x.tot))}" aria-label="${h(x.t)}: ${h(V(c, x.tot))}"><span class="asta">${dentro}</span><span class="ey">${sotto}</span></button>`;
const alta = (x, max) => x ? Math.max(1.5, x / max * 100) : 0;
function grafico(c, v, a) {
  const d = distDi(v), t = tipoDi(v, a), L = d === 'tempo' ? [] : a[d];
  if (d !== 'tempo' && !L.length) return '';
  if (t === 'torta') return torta(c, v, a, d, L);
  if (d !== 'tempo' && t === 'barre') { // una colonna per voce, nello stesso ordine dell'elenco; quelle che non ci stanno sono insieme
    const O = ordina(L, ordDi(v, a), x => x.tot, x => x.k), P1 = O.length > 8 ? O.slice(0, 7) : O, resto = O.slice(P1.length), max = tondo(Math.max(100, ...L.map(x => x.tot)));
    return `<div class="graf"><span class="gx mono" aria-hidden="true">${P.fmt(max)}</span><div class="cols voci1" data-g="${d}" style="--l:28px" role="group" aria-label="Una barra per ${d === 'cat' ? 'categoria' : 'persona'}">${P1.map(x => colonna(c, { t: x.nome, tot: x.tot }, false, `data-a="anaDett" data-n="${d}" data-v="${h(x.k)}"`, `<i style="height:${alta(x.tot, max)}%"></i>`, segnoDiVoce(c, d, x.k))).join('')}${resto.length ? colonna(c, { t: `Altre ${resto.length}, la più alta`, tot: Math.max(...resto.map(x => x.tot)) }, false, 'data-a="anaTutte"', '', `+${resto.length}`) : ''}</div></div>`;
  }
  if (!a.col.length) return '';
  const S = d === 'tempo' ? [] : L.slice(0, SERIE), T = tinte(v, d, S), linee = t === 'linee', serie = !linee ? [] : d === 'tempo' ? [{ col: a.col.map(x => x.tot), s: 0 }] : S.map(x => ({ col: x.col, s: T[x.k] })).reverse(); // la voce più alta si disegna per ultima, sopra
  const max = tondo(Math.max(100, ...(linee ? serie.flatMap(x => x.col) : a.col.map(x => x.tot)))), y = (x) => 100 - x / max * 100, n = a.col.length, punti = (i) => d === 'tempo' && n <= 24 || a.col[i].k === a.sel; // con più linee i punti solo sulla colonna scelta
  return `<div class="graf"><span class="gx mono" aria-hidden="true">${P.fmt(max)}</span><div class="cols ${linee ? 'lin' : ''} ${a.sel ? 'scelta' : ''}" data-g="${a.passo + a.da + a.a}" style="--l:${LARGO[a.passo]}px" role="group" aria-label="Andamento, ${linee ? 'un punto' : 'una barra'} per ${a.passo}">
    ${linee ? `<svg class="tratti" viewBox="0 0 ${n} 100" preserveAspectRatio="none" style="min-width:${n * LARGO[a.passo]}px" aria-hidden="true">${serie.map(s => `<polyline class="s${s.s}" points="${s.col.map((x, i) => `${i + .5},${y(x).toFixed(2)}`).join(' ')}"/>`).join('')}</svg>` : ''}
    ${a.col.map((x, i) => colonna(c, { t: nomeCol(a.passo, x), tot: x.tot }, a.sel === x.k, `data-a="anaCol" data-v="${x.k}" aria-pressed="${a.sel === x.k}"`, linee ? (punti(i) ? serie.map(s => `<b class="s${s.s}" style="bottom:${(s.col[i] / max * 100).toFixed(2)}%"></b>`).join('') : '') : `<i style="height:${alta(x.tot, max)}%"></i>`, cortoCol(a.passo, x))).join('')}</div>${S.length ? legenda(c, d, S, T, [L.length > S.length ? `Le prime ${S.length} su ${L.length}` : '', linee && S.some((x, i) => S.slice(0, i).some(z => z.col.every((q, j) => Math.abs(q - x.col[j]) < max / 200))) ? 'Linee uguali sovrapposte' : ''].filter(Boolean).join(', ')) : ''}</div>`;
}
const legenda = (c, d, S, T, coda) => `<div class="legenda">${S.map(x => `<span><i class="s${T[x.k]}"></i>${h(x.nome)}</span>`).join('')}${coda ? `<span>${coda}</span>` : ''}</div>`;
// la torta: al massimo cinque fette e una grigia per le altre. Il nome e la percentuale stanno accanto, non dentro
function torta(c, v, a, d, L) {
  const S = L.slice(0, SERIE), T = tinte(v, d, S), r0 = L.slice(S.length), F1 = [...S.map(x => ({ nome: x.nome, tot: x.tot, s: T[x.k], k: x.k })), ...(r0.length ? [{ nome: r0.length === 1 ? r0[0].nome : `Altre ${r0.length}`, tot: r0.reduce((q, x) => q + x.tot, 0), s: 9 }] : [])], tot = F1.reduce((q, x) => q + x.tot, 0);
  const R = 50, r = 29, pt = (q, k) => { const g = q * 2 * Math.PI - Math.PI / 2; return `${(Math.cos(g) * k).toFixed(3)} ${(Math.sin(g) * k).toFixed(3)}`; }; let q = 0;
  const sola = F1.find(x => x.tot / tot > .9999), fette = (sola ? [sola] : F1).map(x => { const a0 = q, a1 = q += x.tot / tot, g = a1 - a0 > .5 ? 1 : 0, az = x.k ? `data-a="anaDett" data-n="${d}" data-v="${h(x.k)}"` : 'data-a="anaTutte"';
    return sola ? `<circle class="s${x.s}" r="${(R + r) / 2}" fill="none" style="fill:none;stroke:var(--s${x.s});stroke-width:${R - r}" ${az}/>` : `<path class="s${x.s}" ${az} d="M${pt(a0, R)}A${R} ${R} 0 ${g} 1 ${pt(a1, R)}L${pt(a1, r)}A${r} ${r} 0 ${g} 0 ${pt(a0, r)}Z"/>`; }).join('');
  return `<div class="torta"><svg viewBox="-51 -51 102 102" role="img" aria-label="${h(F1.map(x => `${x.nome} ${pct(x.tot, tot)}`).join(', '))}">${fette}</svg><div class="legenda col1">${F1.map(x => `<span><i class="s${x.s}"></i><span class="tr">${h(x.nome)}</span><span class="mono">${pct(x.tot, tot)}</span></span>`).join('')}</div></div>`;
}
function vAna(c) {
  const v = ana(c), a = datiAna(c), filtri = v.cat.length + v.chi.length, sel = a.col.find(x => x.k === a.sel), reg = P.regole(c).filter(r => !r.ferma).length, ric = P.ricorrenti(c, oggi()), manca = ric.filter(r => r.manca).length, d = distDi(v), l = listaDi(v, a);
  const testa = `<div class="sez"><h2>Analisi</h2><span class="sp"></span>${filtri ? '<button class="azz" data-a="anaAzzera">Azzera</button>' : ''}<button class="info ${filtri || v.mis === 'pagato' || v.comp ? 'dot' : ''}" data-a="filtri" aria-label="Vista e filtri${filtri ? ', attivi' : ''}">${ic('vedi')}</button>${info('analisi')}</div>`;
  const coda = reg || ric.length || P.regole(c).length ? `<div class="card lista mt"><button class="riga" data-a="ricorrenti"><span class="ico">${ic('ripeti')}</span><span class="tx"><span class="t1">Ricorrenti</span><span class="t2"><span class="tr va">${[reg && `${reg} ${reg === 1 ? 'entra' : 'entrano'} da sol${reg === 1 ? 'a' : 'e'}`, ric.length && `${ric.length} a mano`].filter(Boolean).join(', ') || 'Tutte sospese'}</span></span></span>${manca ? `<span class="pill acc">${manca} da segnare</span>` : ''}${ic('destra', 'mute')}</button></div>` : '';
  if (!P.movimenti(c).some(m => m.tipo !== 'versa')) return testa + `<div class="vuoto">${ic('grafico')}<p>Nessuna spesa da analizzare</p></div>` + coda;
  const k = a.conf, df = k && k.ora - k.era, passi = ['mese', 'anno'].includes(a.per), tipi = tipiDi(v, a), t = tipoDi(v, a), R = a.n ? vociAna(c, v, a) : [];
  const freccia = (n, i, eti, ok) => passi ? `<button class="ib" data-a="anaVai" data-v="${n}" aria-label="${eti}" ${ok ? '' : 'disabled'}>${ic(i)}</button>` : '';
  return `${testa}${seg('anaPer', a.per, [['mese', 'Mese'], ['anno', 'Anno'], ['tutto', 'Tutto'], ['date', 'Date']])}<div class="dist">${seg('anaDist', d, DIST)}</div>
    ${a.per === 'date' ? `<div class="fila mt"><input class="in" type="date" data-ch="anaDa" value="${a.da}" aria-label="Dal"><input class="in" type="date" data-ch="anaA" value="${a.a}" aria-label="Al"></div>` : ''}
    ${filtri ? `<div class="chips mt">${[...v.cat.map(x => ['cat', x, ic(x) + P.CAT[x][0]]), ...v.chi.map(x => ['chi', x, av(c, x) + h(P.nomeDi(c, x))])].map(([n, x, t]) => `<button class="chip" data-a="anaF" data-n="${n}" data-v="${h(x)}" aria-label="Togli il filtro ${h(n === 'cat' ? P.CAT[x][0] : P.nomeDi(c, x))}">${t}${ic('x')}</button>`).join('')}</div>` : ''}
    <div class="card hero ana mt"><div class="passo">${freccia(-1, 'indietro', 'Prima', a.indietro)}<span id="lett" role="status">${h(sel ? nomeCol(a.passo, sel) : nomePeriodo(a.per, a.da, a.a))}</span>${sel ? `<button class="ib" data-a="anaCol" data-v="${sel.k}" aria-label="Torna a tutto il periodo">${ic('x')}</button>` : ''}${freccia(1, 'destra', 'Dopo', a.avanti)}</div>
      ${grande(c, a.tot)}<div class="sub"><span class="tx"><button class="azz" data-a="blocco" ${a.n ? '' : 'disabled'}>${spese(a.n)}</button>${a.media ? `<span>al mese <span class="mono">${P.fmt(a.media)}</span></span>` : ''}</span>${tipi.length > 1 ? `<div class="seg tipi" role="group" aria-label="Tipo di grafico">${tipi.map(x => `<button class="${t === x ? 'on' : ''}" data-a="anaTipo" data-v="${x}" aria-pressed="${t === x}" aria-label="${TIPI[x][1]}">${ic(TIPI[x][0])}</button>`).join('')}</div>` : ''}</div>
      ${k ? `<p class="nota conf"><span class="mono">${segno(df)}</span> (<span class="mono">${(df > 0 ? '+' : '') + pct(df, k.era)}</span>) rispetto ${k.corso ? 'agli stessi giorni di ' : 'a '}${nomePeriodo(a.per, k.da)}</p>` : ''}
      ${a.n ? grafico(c, v, a) : ''}</div>
    ${a.senza ? `<p class="nota">${a.senza === 1 ? '1 spesa non ha' : a.senza + ' spese non hanno'} una data valida: ${a.senza === 1 ? 'conta' : 'contano'} nel totale ma non nel grafico.</p>` : ''}
    ${!a.n ? `<div class="vuoto"><p>Nessuna spesa ${filtri ? 'con questi filtri' : 'in questo periodo'}</p></div>` : `<div class="sez">${d === 'chi' ? `<h2>${scegli('anaMis', v.mis === 'pagato' ? 'pagato' : 'parte', [['parte', 'Parte di ognuno'], ['pagato', 'Pagato da ognuno']], 'Di ognuno conta')}</h2>` : `<h2>${l === 'spese' ? 'Spese' : l === 'tempo' ? 'Per ' + a.passo : 'Per categoria'}</h2>`}<span class="sp"></span>${R.length > 1 ? testaLista(v, a) : ''}</div><div class="card lista">${R.slice(0, R.length > 6 ? 5 : 6).join('')}${R.length > 6 ? `<button class="riga altri" data-a="anaTutte">Vedi tutte<span class="num">${R.length}</span></button>` : ''}</div>`}${coda}`;
}

// ---------- fogli dal basso ----------
const top = () => U.fogli[U.fogli.length - 1];
function apri(f) { f.torna = chiave(document.activeElement); U.fogli.push(f); renderFoglio(); }
function chiudi() { const f = U.fogli.pop(); if (rec) rec.stop(); renderFoglio(); if (f?.torna) $(f.torna, top() ? $('#fogli') : $('#app'))?.focus({ preventScroll: true }); }
function chiudiTutti() { if (rec) rec.stop(); U.fogli = []; renderFoglio(); }
function renderFoglio() {
  storia();
  const r = $('#fogli'), f = top(), old = $('.foglio', r);
  $('#app').inert = !!f; document.body.classList.toggle('conFoglio', !!f);
  if (!f) {
    if (old && !old.classList.contains('via')) { [...r.children].forEach(x => x.classList.add('via')); setTimeout(() => { if (!top()) r.innerHTML = ''; }, 200); }
    return;
  }
  const primo = !f.visto, sc = !primo && old ? $('.corpo', r)?.scrollTop : 0, v = F[f.t](f);
  conFuoco(r, () => {
    r.innerHTML = `<div class="velo ${primo && U.fogli.length === 1 ? 'su' : ''}" data-a="chiudi"></div>
      <div class="foglio ${primo ? 'su' : ''}" role="dialog" aria-modal="true" aria-labelledby="tf" tabindex="-1">
      <div class="fh"><h2 id="tf">${h(v.tit)}</h2>${v.info ? info(v.info) : ''}${v.extra || ''}<button class="ib" data-a="chiudi" data-v="x" aria-label="Chiudi">${ic('x')}</button></div>
      <div class="corpo">${v.body}</div>${v.piede ? `<div class="piede">${v.piede}</div>` : ''}</div>`;
  });
  $('.corpo', r).scrollTop = sc || 0;
  f.visto = true;
  if (f.t === 'mov') aggiornaMov();
  if (f.t === 'veloce') aggiornaPrev();
  if (f.t === 'cambio') aggiornaCambio();
  if (f.quote && f.quota !== undefined) aggiornaCassa();
  if (primo) ($(f.focus || '.foglio', r) || $('.foglio', r)).focus({ preventScroll: true });
}
// tasto Indietro: il conto aperto e ogni foglio sono un passo della cronologia. Indietro chiude un foglio
// alla volta, poi dal conto torna all'elenco. history.go arriva in ritardo: finché è in viaggio non si tocca
// altro, poi ci si riallinea a quello che è aperto
let prof = 0, inViaggio = false, inPop = false;
const livello = () => (U.vista === 'conto' ? 1 : 0) + U.fogli.length;
try { if (history.state?.romana) history.replaceState(null, '', location.href); } catch { }
function storia() {
  if (inViaggio || inPop) return;
  const n = livello();
  try {
    while (prof < n) history.pushState({ romana: ++prof }, '');
    if (prof > n) { inViaggio = true; history.go(n - prof); }
  } catch { }
}
addEventListener('popstate', (e) => {
  const d = e.state?.romana || 0, era = inViaggio;
  inViaggio = false; prof = d;
  if (!era) {
    inPop = true;
    try { while (U.fogli.length && livello() > d) A.chiudi(); if (livello() > d) { U.vista = 'conti'; render(); } } finally { inPop = false; }
  }
  storia();
});
const chip = (on, a, attr, txt) => `<button class="chip ${on ? 'on' : ''}" data-a="${a}" ${attr} aria-pressed="${!!on}">${txt}</button>`;
const chipP = (c, p, on, a, attr = '') => chip(on, a, `data-id="${p.id}" ${attr}`, av(c, p.id) + h(p.nome));
const seg = (a, val, voci) => `<div class="seg">${voci.map(([v, t, i]) => `<button class="${val === v ? 'on' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${val === v}">${i ? ic(i) : ''}${t}</button>`).join('')}</div>`;
const voce = (a, i, t, coda = '', attr = '') => `<button class="sw" data-a="${a}" ${attr}>${ic(i)}<span>${t}</span>${coda}${ic('destra', 'mute')}</button>`;
// una scelta fra poche voci con l'elenco del telefono: occupa una riga sola
const scegli = (ch, val, voci, eti, cls = '') => `<span class="scegli ${cls}"><select data-ch="${ch}" aria-label="${eti}">${voci.map(([v, t]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select>${ic('scegli')}</span>`;
const maiu = (x) => x[0].toUpperCase() + x.slice(1);
const spiega = (x) => x.split('\n').map(r => `<p class="spiega">${h(r)}</p>`).join('');
const lab = (t, coda = '') => `<div class="lab">${t}<span class="sp"></span>${coda}</div>`;

const IC = { aggiunta: 'piu', modifica: 'matita', eliminazione: 'cestino', ripristino: 'ripristina', chiusura: 'chiuso', riapertura: 'aperto', pareggio: 'ok', persone: 'persone', conto: 'conto', approvazione: 'ok', rifiuto: 'x' , cassa: 'cassa', link: 'rinnova', ripete: 'ripeti' }; // icona di ogni tipo di voce del Registro
const interr = (a, t, on, attr = '') => `<button class="sw" data-a="${a}" ${attr} role="switch" aria-checked="${!!on}"><span>${t}</span><i class="tog ${on ? 'on' : ''}"></i></button>`;
// quota iniziale della Cassa: una cifra a testa per tutti, e per ognuno si può scrivere la sua
const quoteCassa = (c, f, pers) => `${lab('Quota iniziale', '<span class="nota">facoltativa</span>')}<div class="parti">
    <div class="quota"><span class="nm">A testa</span><input class="in mono" inputmode="decimal" data-k="quota" value="${h(f.quota)}" placeholder="0,00" aria-label="Quota a testa" autocomplete="off"></div>
    ${pers.map(p => `<div class="quota">${av(c, p.id)}<span class="nm">${h(p.nome)}</span><input class="in mono" inputmode="decimal" data-q="${p.id}" value="${h(f.quote[p.id] || '')}" aria-label="Quota di ${h(p.nome)}" autocomplete="off"></div>`).join('')}</div><p class="resto mute" id="totq"></p>`;
const daSpuntare = (c, L, sel) => perGiorno(L, m => m.data, m => { const on = sel.includes(m.id); return `<button class="riga" data-a="ingTog" data-id="${m.id}" role="checkbox" aria-checked="${on}"><span class="chk ${on ? 'on' : ''}">${on ? ic('ok') : ''}</span>${testoRiga(c, m)}<span class="am">${Q(c, m)}</span></button>`; });
const mostraN = (c) => { const n = quantiVisti(c); return ic('ok') + (n === 1 ? 'Mostra 1 movimento' : `Mostra ${n} movimenti`); };
const quotaDi = (f, id) => P.parseImporto((f.quote[id] || '').trim() || (f.quota || '').trim() || '0');
// persone proposte da me e non ancora nel conto: chi partecipa può già nominarle
function attese(c, f) {
  const me = S.me[c.id], L = [...P.inAttesa(c).filter(p => me && p.da === me).flatMap(p => p.tipo === 'persona' ? [p.per] : p.pers || []), ...(f?.nuove || [])];
  return !ro(c) ? [] : L.filter((x, i) => L.findIndex(y => y.id === x.id) === i && !P.persone(c).some(y => y.id === x.id || P.chiaveNome(y.nome) === P.chiaveNome(x.nome)));
}
const conAttese = (c, f) => { const L = attese(c, f); return L.length ? { ...c, persone: [...c.persone, ...L] } : c; };
// una proposta porta con sé le persone nuove che nomina
const portando = (c, x, L) => { const pers = L.filter(n => x.mov.da === n.id || x.mov.per.includes(n.id)).map(({ id, nome }) => ({ id, nome })); return pers.length ? { ...x, pers } : x; };

// "1 € = [1,08] USD": il campo per scrivere un cambio
const campoCambio = (c, v, x, qui) => `<div class="quota cam"><span>1 ${h(c.valuta)} =</span><input class="in mono" inputmode="decimal" data-k="x" value="${h(x || '')}" placeholder="0,00" maxlength="16" aria-label="Quanti ${h(v)} vale 1 ${h(c.valuta)}" autocomplete="off"><span>${h(v)}</span>${qui ? info('valuta') : ''}</div>`;
// cambio indicativo: lo legge il servizio una volta al giorno dalla Banca centrale europea; senza rete vale l'ultimo letto
let bceIn = null;
const leggiBCE = () => S.bce && ora() - S.bce.t < 6 * 36e5 ? Promise.resolve() : bceIn || (bceIn = (async () => {
  try { const q = await fetch(SERV + '/cambi', { referrerPolicy: 'no-referrer', credentials: 'omit', signal: AbortSignal.timeout?.(8000) }), y = await q.json(); if (q.ok && /^\d{4}-\d\d-\d\d$/.test(y.data) && y.x?.USD > 0) { S.bce = { data: y.data, x: y.x, t: ora() }; salva(); } } catch { }
  bceIn = null;
})());
const daBCE = (c, v) => { const x = P.cambioBCE(S.bce, c.valuta, v); return x ? P.fmtCambio(x) : ''; };
// riempie il campo del cambio se è ancora vuoto, e dice da dove viene
async function proponiBCE(f, v) {
  const c = C(), metti = () => { if (top() !== f || (f.val || f.v) !== v || (f.bce ? f.x !== f.bce : (f.x || '').trim() || f.xMio)) return; const x = daBCE(c, v); if (!x) return; f.x = f.bce = x; f.bceData = S.bce.data; const k = $('[data-k=x]'); if (k) k.value = x; f.t === 'mov' ? aggiornaMov() : aggiornaCambio(); };
  metti(); await leggiBCE(); metti();
}
const notaBCE = (f) => { const e = $('#bce'); if (e) e.textContent = f.bce && f.x === f.bce ? `Cambio indicativo BCE del ${P.dataIt(f.bceData)}: puoi scrivere il tuo.` : ''; };
const NOCAMBIO = 'Cambio non valido: per i decimali usa la virgola';
// il cambio che questo telefono conosce: quello del conto o, per chi partecipa, quello già scritto in una sua proposta
const cambioNoto = (c, v) => P.cambioDi(c, v) || (ro(c) && P.inAttesa(c).find(p => p.da === S.me[c.id] && p.cambio?.v === v)?.cambio.x) || 0;

// le categorie in due gruppi: davanti quelle della casa, se il conto è di una casa
const gruppiCat = (c) => { const casa = [...P.DELLA_CASA, 'casa'], L = [['Casa', casa], ['Viaggi, uscite e altro', Object.keys(P.CAT).filter(k => !casa.includes(k))]]; return c.icona === 'casa' || c.mov.some(m => !m.del && P.DELLA_CASA.includes(P.catDi(m))) ? L : L.reverse(); };

// i mesi coperti di una bozza: di partenza finiscono in quello della data, e la seguono finché non si spostano a mano
const cpSegui = (f) => { if (f.cp && !f.cpMio) f.cp.da = P.piuM((f.data || oggi()).slice(0, 8) + '01', f.cpS).slice(0, 7); return f; };
const MESI_CP = [[0, 'Quello della data'], ...[1, 2, 3, 4, 6, 12].map(n => [n, n === 1 ? '1 mese' : n + ' mesi'])], vociCp = (n) => MESI_CP.some(x => x[0] === n) ? MESI_CP : [...MESI_CP, [n, n + ' mesi']];
const passoCp = (x) => `<div class="passo cp"><button class="ib" data-a="cpVai" data-v="-1" aria-label="Un mese prima">${ic('indietro')}</button><span id="cpx" role="status">${maiu(P.testoCp(x))}</span><button class="ib" data-a="cpVai" data-v="1" aria-label="Un mese dopo">${ic('destra')}</button></div>`;
const regolaDi = (c, m) => m?.rc && P.regole(c).find(r => r.id === m.rc);
function ripeteMesi(c, f, m) {
  const rr = regolaDi(c, m), v = f.tipo === 'versa'; if (ro(c) && v) return '';
  return `${lab('Ripetizione e periodo', info('ripete'))}<div class="voci">${ro(c) ? '' : rr ? voce('regola', 'ripeti', 'Si ripete ' + P.testoOgni(rr.ogni), rr.ferma ? '<span class="pill">Sospesa</span>' : '', `data-id="${rr.id}"`)
    : `<label class="sw">${ic('ripeti')}<span>Si ripete</span>${scegli('rip', f.rip || 0, [[0, 'Mai'], ...P.OGNI.map(n => [n, maiu(P.testoOgni(n))])], 'Si ripete')}</label>`}
    ${v ? '' : `<label class="sw">${ic('mesi')}<span>Mesi coperti</span>${scegli('cpN', f.cp ? f.cp.n : 0, vociCp(f.cp ? f.cp.n : 0), 'Mesi coperti')}</label>${f.cp ? passoCp(f.cp) : ''}`}</div>`;
}

const F = {
  info: (f) => ({ tit: INFO[f.n][0], body: spiega(INFO[f.n][1]) }),
  guida: () => ({ tit: 'Guida', body: GUIDA.map(([t, x]) => `<h3>${t}</h3>${spiega(x)}`).join('') + `<h3>Conti di prova</h3>${esempi}` }),
  conferma: (f) => ({ tit: f.tit, body: `<p class="spiega">${h(f.testo)}</p>`, piede: `<div class="fila"><button class="btn ghost" data-a="chiudi" data-v="no">Annulla</button><button class="btn ${f.neg ? 'neg' : 'acc'}" data-a="confOk">${h(f.ok)}</button></div>` }),

  nuovo: (f) => ({ tit: 'Nuovo conto', body: `
    ${lab('Nome')}<div class="cosa">${icoBtn(f.icona, f.icone)}<input class="in" data-k="nome" value="${h(f.nome)}" placeholder="Es. Weekend al mare" maxlength="60" aria-label="Nome del conto" enterkeyhint="next"></div>${f.icone ? icoGriglia(f.icona) : ''}
    ${lab('Partecipanti', info('persone'))}
    ${f.pers.length ? `<div class="chips mb">${f.pers.map((p, i) => `<button class="chip" data-a="togliP" data-i="${i}" aria-label="Togli ${h(p.nome)}">${av({ persone: f.pers }, p.id)}${h(p.nome)}${ic('x')}</button>`).join('')}</div>` : ''}
    <div class="pers"><input class="in" data-k="np" data-enter="addP" value="${h(f.np)}" placeholder="${f.pers.length ? 'Altro nome' : 'Il tuo nome'}" maxlength="30" aria-label="Nome del partecipante" enterkeyhint="done"><button class="ib pieno" data-a="addP" aria-label="Aggiungi">${ic('piu')}</button></div>
    ${lab('Cassa', info('cassa'))}<div class="voci">${interr('modo', 'Cassa comune', f.cassa)}</div>${f.cassa ? quoteCassa({ persone: f.pers }, f, f.pers) : ''}
    ${lab('Valuta', info('valuta'))}<div class="chips">${P.VALUTE.map(v => chip(f.val === v, 'valuta', `data-v="${v}"`, v)).join('')}${chip(f.val === 'altra', 'valuta', 'data-v="altra"', 'Altra')}
      ${f.val === 'altra' ? `<input class="in" data-k="altra" value="${h(f.altra)}" placeholder="Es. DKK" maxlength="8" aria-label="Valuta" autocapitalize="characters" autocomplete="off">` : ''}</div>`,
    piede: `<button class="btn acc" data-a="creaConto">${ic('ok')}Crea</button>` }),

  linkNo: (f) => ({ tit: 'Il link non si apre', body: `<p class="spiega">${{ chiave: 'Questo link è stato rinnovato: chiedi quello nuovo a chi te l\'ha mandato.', assente: 'Questo conto non è più online: chiedi un link nuovo a chi te l\'ha mandato.', vecchio: 'Questo link è di una versione vecchia di romana: chiedine uno nuovo a chi te l\'ha mandato.', vecchia: 'Il conto usa una versione più nuova di romana: chiudi l\'app, riaprila con la rete e riprova.' }[f.e] || 'Il link è incompleto o rovinato: copialo di nuovo dalla chat.'}</p>`, piede: `<button class="btn acc" data-a="chiudi">${ic('ok')}Ho capito</button>` }),
  giaModifica: () => ({ tit: 'Qui modifichi già', info: 'condividi', body: '<p class="spiega">Hai aperto il link "Partecipa", ma in questo browser c\'è già il link di modifica dello stesso conto. Resta quello, in tutte le schede.</p><p class="spiega">Chi riceve solo "Partecipa" legge e propone. Per provarlo apri il link su un altro telefono o in una finestra in incognito.</p>', piede: `<button class="btn acc" data-a="chiudi">${ic('ok')}Ho capito</button>` }),
  apriLink: (f) => ({ tit: 'Apri link', info: 'link', body: `${f.nota ? `<div class="striscia">${ic('attesa')}<span>${h(f.nota)}. Il link è qui sotto: tocca Apri.</span></div>` : ''}<textarea class="in" data-k="txt" placeholder="Incolla qui il link" aria-label="Link" spellcheck="false" autocapitalize="off">${h(f.txt)}</textarea>`,
    piede: `<div class="fila">${navigator.clipboard?.readText ? `<button class="btn ghost" data-a="incolla">${ic('incolla')}Incolla</button>` : ''}<button class="btn acc" data-a="apriTesto">${ic('ok')}Apri</button></div>` }),

  mov: (f) => {
    const c = conAttese(C(), f), pers = P.persone(c), cs = P.haCassa(c) ? [{ id: P.CASSA, nome: 'Cassa' }] : [], v = f.tipo === 'versa', div = f.per.length > 1 ? f.div : 'uguale';
    const pt = ro(c), m = f.id && c.mov.find(x => x.id === f.id);
    const orig = m?.pr ? `<div class="voci"><button class="sw" data-a="origine" data-id="${m.id}">${ic('ok', 'pos')}<span>Da una proposta approvata</span>${ic('info', 'mute')}</button></div>` : '';
    const nuova = !pt ? '' : f.npOn ? `<div class="pers mt"><input class="in" data-k="np" data-enter="addPMov" value="${h(f.np || '')}" placeholder="Nome della persona nuova" maxlength="30" aria-label="Nome della persona nuova" enterkeyhint="done"><button class="ib pieno" data-a="addPMov" aria-label="Aggiungi">${ic('ok')}</button></div>` : '';
    const riga = (id, x, sotto = '') => `<div class="quota">${av(c, id)}<span class="nm">${h(P.nomeDi(c, id))}${sotto}</span>${x}</div>`;
    const parti = div === 'importi' ? f.per.map(id => riga(id, `<input class="in mono" inputmode="decimal" data-q="${id}" value="${h(f.quote[id] || '')}" placeholder="0,00" aria-label="Parte di ${h(P.nomeDi(c, id))}">`)).join('')
      : div === 'quote' ? f.per.map(id => { const n = f.pesi[id] || 1, nome = h(P.nomeDi(c, id)); return riga(id, `<span class="conta"><button data-a="peso" data-id="${id}" data-v="-1" aria-label="Meno quote per ${nome}" ${n < 2 ? 'disabled' : ''}>${ic('meno')}</button><input inputmode="numeric" data-p="${id}" value="${n}" maxlength="4" aria-label="Quote di ${nome}" autocomplete="off"><button data-a="peso" data-id="${id}" data-v="1" aria-label="Più quote per ${nome}" ${n > 9998 ? 'disabled' : ''}>${ic('piu')}</button></span>`, `<span class="mono pz" data-z="${id}"></span>`); }).join('') : '';
    // l'importo può essere in un'altra valuta: il cambio si scrive la prima volta, poi è quello del conto
    const val = f.val || c.valuta, noto = f.val && P.cambioDi(c, f.val), scelte = [...new Set([P.sigla(c.valuta), ...Object.keys(c.cambi || {}).sort(), ...P.VALUTE, ...(f.val ? [f.val] : [])])];
    const valute = !f.vals ? '' : `<div class="chips mt">${scelte.map(x => chip((f.val || P.sigla(c.valuta)) === x && !f.altOn, 'setVal', `data-v="${h(x)}"`, h(x))).join('')}${chip(f.altOn, 'altraVal', '', 'Altra')}</div>
      ${f.altOn ? `<div class="pers mt"><input class="in" data-k="altra" data-enter="addVal" value="${h(f.altra || '')}" placeholder="Es. DKK" maxlength="8" aria-label="Altra valuta" autocapitalize="characters" autocomplete="off" enterkeyhint="done"><button class="ib pieno" data-a="addVal" aria-label="Usa questa valuta">${ic('ok')}</button></div>` : ''}`;
    const cambio = !f.val ? '' : `${noto ? '' : campoCambio(c, f.val, f.x, true)}<div class="conv"><span class="mono" id="conv"></span><span class="sp"></span>${noto ? `<span>${h(P.testoCambio(c, f.val, noto))}</span>${pt ? '' : `<button class="azz" data-a="cambio" data-v="${h(f.val)}">Cambia</button>`}` : '<span id="inv"></span>'}</div>${noto ? '' : '<p class="nota mb" id="bce"></p>'}`;
    return {
      tit: pt ? (f.id ? 'Proponi una modifica' : 'Proponi una spesa') : f.id ? (v ? 'Versamento' : 'Spesa') : 'Nuovo movimento',
      extra: f.id ? `<button class="ib" data-a="duplica" aria-label="Duplica">${ic('duplica')}</button><button class="ib" data-a="elimMov" aria-label="${pt ? 'Proponi di eliminare' : 'Elimina'}">${ic('cestino')}</button>` : `<button class="ib" data-a="veloce" aria-label="Testo veloce">${ic('note')}</button>`,
      body: `${seg('tipoMov', f.tipo, [['spesa', 'Spesa', 'altro'], ['versa', 'Versamento', 'versa']])}
      <div class="imp"><input data-k="imp" inputmode="decimal" value="${h(f.imp)}" placeholder="0,00" aria-label="Importo" autocomplete="off"><button data-a="vals" aria-expanded="${!!f.vals}" aria-label="Valuta: ${h(val)}">${h(val)}${ic('giu', f.vals ? 'su' : '')}</button></div>${valute}${cambio}
      ${lab(v ? 'Da' : 'Pagato da')}<div class="chips">${[...cs, ...pers].map(p => chipP(c, p, f.da === p.id, 'setDa')).join('')}</div>
      ${lab(v ? 'A' : 'Tra')}
      <div class="chips">${v ? '' : chip(f.per.length === pers.length, 'tutti', '', 'Tutti')}${(v ? [...cs, ...pers] : pers).map(p => (v && p.id === f.da) ? '' : chipP(c, p, f.per.includes(p.id), 'togP')).join('')}${pt && !f.npOn ? chip(false, 'npMov', '', ic('piu') + 'Persona') : ''}</div>${nuova}
      ${f.per.length > 1 ? `${lab('Divisione', info('quote'))}${seg('div', div, [['uguale', 'Uguale'], ['quote', 'Quote o %'], ['importi', 'Importi']])}<div class="parti">${parti}</div>` : ''}<div class="resto" role="status"></div>
      ${lab(v ? 'Nota' : 'Per cosa')}<div class="cosa">${v ? '' : `<button class="ico tocca" data-a="cats" aria-expanded="${!!f.cats}"></button>`}<input class="in" data-k="desc" data-enter="salvaMov" value="${h(f.desc)}" placeholder="${v ? 'Facoltativa' : 'Es. benzina'}" maxlength="60" aria-label="${v ? 'Nota' : 'Per cosa'}" enterkeyhint="done"></div>
      ${!v && f.cats ? `<div class="cats">${chip(!f.cat, 'setCat', 'data-v=""', 'Automatica')}${gruppiCat(c).map(([t, L]) => `<p class="nota">${t}</p>${L.map(k => `<button class="cat ${f.cat === k ? 'on' : ''}" data-a="setCat" data-v="${k}" aria-pressed="${f.cat === k}">${ic(k)}<span>${P.CAT[k][0]}</span></button>`).join('')}`).join('')}</div>` : ''}
      ${lab('Data')}<input class="in" type="date" data-k="data" value="${h(f.data)}" aria-label="Data">
      ${ripeteMesi(c, f, m)}
      ${v ? '' : `${lab('Scontrino', info('foto'))}${f.corre ? '<p class="nota mb">Preparo la foto</p>' : f.foto || f.fotoB ? `<div class="fila"><button class="btn ghost" data-a="vediFoto">${ic('allegato')}Vedi foto</button><button class="btn ghost" data-a="togliFoto">${ic('cestino')}Togli</button></div>` : `<button class="btn ghost" data-a="scegliFoto">${ic('foto')}Aggiungi foto</button>`}`}${orig}`,
      piede: `<button class="btn acc" data-a="salvaMov">${ic('ok')}${pt ? 'Proponi' : 'Salva'}</button>`
    };
  },

  foto: (f) => ({ tit: 'Scontrino', body: f.err ? `<p class="spiega">${NOFOTO[f.err] || NOPE.rete}</p>` : f.src ? `<img class="scontrino" src="${f.src}" alt="Foto dello scontrino">` : '<p class="spiega" role="status">Scarico la foto</p>',
    piede: ['rete', 'troppe'].includes(f.err) ? `<button class="btn acc" data-a="riprovaFoto">${ic('ripristina')}Riprova</button>` : '' }),

  // un giorno intero dell'elenco, oppure le spese dell'analisi: una finestra a parte, che si richiude
  blocco: (f) => {
    const c = C();
    if (!f.id) {
      const v = ana(c), a = f.n ? P.analisi(c, { ...v, [f.n]: f.n === 'sel' ? f.v : [f.v] }, oggi()) : datiAna(c), sel = a.col.find(x => x.k === a.sel), qui = maiu(sel ? nomeCol(a.passo, sel) : nomePeriodo(a.per, a.da, a.a)), nome = f.n === 'cat' ? P.CAT[f.v][0] : f.n === 'chi' ? P.nomeDi(c, f.v) : '';
      return { tit: nome || qui, extra: `<span class="mono">${P.fmt(a.tot)}</span>`, body: (nome ? `<p class="nota mb">${qui}</p>` : '') + (a.n ? perGiorno(a.righe, r => r.m.data, r => rigaSpesa(c, r)) : '<div class="vuoto"><p>Nessuna spesa</p></div>'),
        piede: nome && a.col.length > 1 ? `<button class="btn ghost" data-a="anaSolo" data-n="${f.n}" data-v="${h(f.v)}">${ic('grafico')}Vedi l'andamento</button>` : '' };
    }
    const [, per, k] = f.id.split('|'), g = P.vedi(c, { per }).find(g => g.k === k);
    return { tit: nomeGiorno(k), extra: g?.tot ? `<span class="mono">${P.fmt(g.tot)}</span>` : '', body: g ? `<div class="card lista">${g.mov.map(m => `<button class="riga" data-a="mov" data-id="${m.id}">${icoMov(m)}${testoRiga(c, m)}${importo(c, m)}</button>`).join('')}</div>` : '<div class="vuoto"><p>Nessun movimento</p></div>' };
  },
  // l'elenco dell'analisi per intero
  anaTutte: () => { const c = C(), v = ana(c), a = datiAna(c); return { tit: maiu(a.sel ? nomeCol(a.passo, a.col.find(x => x.k === a.sel)) : nomePeriodo(a.per, a.da, a.a)), extra: testaLista(v, a), body: a.n ? `<div class="card lista piatta">${vociAna(c, v, a).join('')}</div>` : '<div class="vuoto"><p>Nessuna spesa</p></div>' }; },
  filtri: () => {
    const c = C(), v = ana(c), a = datiAna(c), tutte = P.analisi(c, { per: 'tutto' }, oggi()).cat, n = [...(P.haCassa(c) && v.mis === 'pagato' ? [{ id: P.CASSA, nome: 'Cassa' }] : []), ...P.persone(c)];
    return { tit: 'Vista e filtri', info: 'analisi', extra: v.cat.length + v.chi.length ? '<button class="azz" data-a="anaAzzera">Azzera</button>' : '', body: `
      ${a.passi.length > 1 ? `${lab('Una colonna per')}<div class="chips">${a.passi.map(p => chip(a.passo === p, 'anaPasso', `data-v="${p}"`, maiu(p))).join('')}</div>` : ''}
      ${a.cp ? `${lab('Spese su più mesi', info('ripete'))}${seg('anaComp', v.comp || 'mesi', [['mesi', 'Divise sui mesi'], ['data', 'Alla data']])}` : ''}
      ${lab('Categorie')}<div class="chips">${tutte.map(x => chip(v.cat.includes(x.k), 'anaF', `data-n="cat" data-v="${x.k}"`, ic(x.k) + x.nome)).join('')}</div>
      ${lab('Persone')}<div class="chips">${n.map(p => chipP(c, p, v.chi.includes(p.id), 'anaF', `data-n="chi" data-v="${p.id}"`)).join('')}</div>
      ${lab('Di ognuno conta', info('misura'))}${seg('anaMis', v.mis === 'pagato' ? 'pagato' : 'parte', [['parte', 'La sua parte'], ['pagato', 'Quanto ha pagato']])}`,
      piede: `<button class="btn acc" data-a="chiudi" data-v="ok">${ic('ok')}Mostra ${spese(a.n)}</button>` };
  },
  // le ricorrenti: quelle che entrano da sole, e quelle che romana riconosce fra le spese già segnate
  ricorrenti: () => {
    const c = C(), L = P.regole(c), R = P.ricorrenti(c, oggi()), puo = !fermo(c), T = [], og = oggi();
    const sole = L.map(r => ({ r, d: r.ferma ? '' : P.prossima(c, r, og), no: !P.daRegola(c, r, og) })).sort((a, b) => !a.d - !b.d || a.d.localeCompare(b.d));
    const riga = ({ r, d, no }) => `<button class="riga" data-a="regola" data-id="${r.id}">${icoMov(r.m)}<span class="tx"><span class="t1 ${r.m.tipo === 'versa' ? 'vs' : ''}">${r.m.tipo === 'versa' ? verso(c, r.m) : h(r.m.desc || 'Spesa')}</span><span class="t2"><span class="tr va">${no ? 'Ferma: manca una persona o il cambio' : r.ferma ? 'Sospesa, ' + P.testoOgni(r.ogni) : `${maiu(P.testoOgni(r.ogni))}, prossima ${P.dataIt(d)}`}</span></span></span><span class="am">${P.fmt(r.m.imp)}</span></button>`;
    if (sole.length) T.push(`${lab('Entrano da sole')}<div class="card lista piatta">${sole.map(riga).join('')}</div>`);
    if (R.length) T.push(`${lab('Le segni a mano')}<div class="card lista piatta">${R.map(r => { const x = `${icoMov(r.m)}<span class="tx"><span class="t1">${h(r.m.desc)}</span><span class="t2"><span class="tr va">${maiu(P.testoOgni(r.ogni))}, ultima ${P.dataIt(r.m.data)}</span></span></span><span class="am"><span>${P.fmt(r.media)}</span>${r.manca ? '<span class="pill acc">Da segnare</span>' : '<span class="cq">media</span>'}</span>`; return puo ? `<button class="riga" data-a="ripeti" data-id="${r.m.id}" aria-label="Segna di nuovo ${h(r.m.desc)}">${x}</button>` : `<div class="riga">${x}</div>`; }).join('')}</div>`);
    return { tit: 'Ricorrenti', info: 'ricorrenti', body: T.join('') || `<div class="vuoto">${ic('ripeti')}<p>Ancora niente. Apri una spesa e scegli Si ripete.</p></div>` };
  },
  regola: (f) => {
    const c = C(), r = P.regole(c).find(x => x.id === f.id); if (!r) return { tit: 'Ricorrente', body: '<div class="vuoto"><p>Non si ripete più</p></div>' };
    const v = r.m.tipo === 'versa', imp = r.m.div === 'importi';
    return { tit: v ? 'Versamento ricorrente' : r.m.desc || 'Spesa ricorrente', info: 'ricorrenti', body: `<div class="card lista piatta"><div class="riga">${icoMov(r.m)}${testoRiga(c, { ...r.m, id: r.id })}</div></div>
      ${imp ? '' : `${lab('Importo')}<div class="quota cam"><input class="in mono" inputmode="decimal" data-k="imp" value="${h(f.imp)}" aria-label="Importo" autocomplete="off"><span>${h(r.m.val || c.valuta)}</span></div>`}
      ${lab(r.ferma ? 'Sospesa: riprende il' : 'Prossima')}<input class="in" type="date" data-k="data" value="${h(f.data)}" min="${oggi()}" aria-label="Prossima data">
      <div class="voci mt"><label class="sw">${ic('ripeti')}<span>Si ripete</span>${scegli('ogni', f.ogni, P.OGNI.map(n => [n, maiu(P.testoOgni(n))]), 'Si ripete')}</label>
      ${v ? '' : `<label class="sw">${ic('mesi')}<span>Mesi coperti</span>${scegli('cpN', f.cp ? f.cp.n : 0, vociCp(f.cp ? f.cp.n : 0), 'Mesi coperti')}</label>${f.cp ? passoCp(f.cp) : ''}`}</div>
      <p class="nota">Vale dalle prossime. Per cambiare chi paga o come si divide, correggi l'ultima già segnata e tocca "Anche le prossime".</p>
      <div class="fila mt"><button class="btn ghost" data-a="fermaRegola">${ic(r.ferma ? 'ripeti' : 'pausa')}${r.ferma ? 'Riprendi' : 'Sospendi'}</button><button class="btn neg" data-a="togliRegola">${ic('cestino')}Togli</button></div>`,
      piede: `<button class="btn acc" data-a="salvaRegola">${ic('ok')}Salva</button>` };
  },
  estratto: (f) => {
    const c = C(), s = P.saldi(c).find(x => x.id === f.id), L = P.estratto(c, f.id), k = f.id === P.CASSA && P.cassa(c);
    const lista = L.length ? perGiorno(L, r => r.m.data, r => `<div class="riga">${icoMov(r.m)}${testoRiga(c, r.m)}<span class="fine">${[r.pagato + r.versato, -r.parte - r.ricevuto].filter(Boolean).map(saldoTesto).join('')}</span></div>`) : `<div class="vuoto"><p>Nessun movimento</p></div>`;
    // la Cassa: quanto c'è dentro, poi per ognuno quanto ha versato, la sua parte e il resto che gli spetta
    if (k) return { tit: 'Cassa', info: 'cassa', body: `<div class="somma"><span>Versato</span><span class="mono">${segno(k.versato)}</span><span>Speso</span><span class="mono">${segno(-k.speso || 0)}</span>${k.reso ? `<span>Reso</span><span class="mono">${segno(-k.reso)}</span>` : ''}<b>In cassa</b><span class="mono ${k.rosso ? 'neg' : ''}">${V(c, k.dentro)}</span></div>
      <h3>Resto per persona</h3><div class="card lista">${k.righe.map(r => `<div class="riga">${av(c, r.id, 'm')}<span class="tx"><span class="r1"><span class="t1">${h(r.nome)}</span><span class="sr">Resto</span>${saldoTesto(r.resto)}</span>
        <span class="t2"><span class="tr">versato ${P.fmt(r.versato)}, parte ${P.fmt(r.parte)}</span></span></span></div>`).join('')}</div>
      <h3>Movimenti di cassa</h3>${lista}`, piede: fermo(c) ? '' : `<button class="btn acc" data-a="versaCassa">${ic('cassa')}Versa in cassa</button>` };
    if (!s) return { tit: 'Cassa', body: lista };
    const som = [['Pagato', s.pagato, 1], ['Versato', s.versato, 1], ['Parte', s.quota, -1], ['Ricevuto', s.ricevuto, -1]].filter((x, i) => x[1] || i % 2 === 0);
    return { tit: s.nome, info: 'saldi', body: `<div class="somma">${som.map(([t, x, k]) => `<span>${t}</span><span class="mono">${segno(x * k || 0)}</span>`).join('')}<b>Saldo</b>${saldoTesto(s.saldo)}</div>
      ${lista}` };
  },

  // il cambio di una valuta: si corregge dal conto o da un movimento, e si vede prima cosa cambia
  cambio: (f) => {
    const c = C(), n = P.movimenti(c).filter(m => m.val === f.v).length;
    return { tit: 'Cambio ' + f.v, info: 'valuta', body: `${campoCambio(c, f.v, f.x)}<p class="nota" id="inv"></p><p class="nota" id="bce"></p><div id="usabce"></div>
      ${f.bozza ? '' : `<p class="nota">${n ? `Si ricalcola ${n === 1 ? '1 movimento' : n + ' movimenti'} in ${h(f.v)}.` : `Nessun movimento in ${h(f.v)}.`}</p>`}<div id="effc"></div>`,
      piede: `<button class="btn acc" data-a="salvaCambio">${ic('ok')}Salva</button>` };
  },

  veloce: (f) => ({
    tit: 'Testo veloce', info: 'veloce', body: `
    <textarea class="in" data-k="txt" placeholder="Anna 30 benzina, Luca 16 casello" aria-label="Movimenti">${h(f.txt)}</textarea>
    <div class="fila mt">${SR ? `<button class="btn ghost ${rec ? 'on' : ''}" data-a="mic" aria-pressed="${!!rec}">${ic('mic')}${rec ? 'Ascolto' : 'Detta'}</button>` : ''}<button class="btn ghost" data-a="prompt">${ic('scintilla')}Con Claude</button></div>
    <div class="prev"></div>`,
    piede: `<button class="btn acc" data-a="aggiungiVeloce" id="addv" disabled></button>`
  }),

  prompt: (f) => ({ tit: 'Con Claude', info: 'prompt', body: `<textarea class="in alta" data-k="txt" aria-label="Testo da inviare">${h(f.txt)}</textarea>`,
    piede: `<div class="fila mb"><button class="btn ghost" data-a="copiaTesto">${ic('copia')}Copia</button><button class="btn ghost" data-a="condTesto">${ic('condividi')}Condividi</button></div><button class="btn acc" data-a="claude">${ic('scintilla')}Apri in Claude</button>` }),

  conto: (f) => {
    const c = C(), mod = !ro(c), pers = P.persone(c), del = eliminati(c).length, cs = P.haCassa(c), cambi = Object.keys(c.cambi || {}).sort();
    const tu = `${lab('Tu sei', info('me'))}<div class="chips">${pers.map(p => chipP(c, p, S.me[c.id] === p.id, 'me')).join('')}</div>`;
    const coda = `<div class="voci">${voce('registro', 'storia', 'Registro', `<span class="num">${c.log.length}</span>`)}${mod && del ? voce('eliminati', 'ripristina', 'Eliminati', `<span class="num">${del}</span>`) : ''}${!mod || S.rete[c.id]?.st ? voce('copiaConto', 'duplica', 'Copia in un conto nuovo') : ''}</div>
      <button class="btn neg mt" data-a="elimConto" data-id="${c.id}">${ic('cestino')}Elimina conto</button>`;
    const agg = `<div class="pers"><span class="av m vuota">${ic('piu')}</span><input class="in" data-k="np" data-enter="addPConto" value="${h(f.np || '')}" placeholder="${mod ? 'Nuova persona' : 'Proponi una persona'}" maxlength="30" aria-label="${mod ? 'Nuova persona' : 'Proponi una persona'}" enterkeyhint="done"><button class="ib pieno" data-a="addPConto" aria-label="Aggiungi">${ic('ok')}</button></div>`;
    if (!mod) return { tit: c.nome, info: 'ro', body: tu + (fermo(c) ? '' : lab('Persone') + agg) + (cambi.length ? lab('Cambi', info('valuta')) + cambi.map(v => `<p class="nota">${h(P.testoCambio(c, v, c.cambi[v].x))}</p>`).join('') : '') + coda };
    return { tit: 'Conto', body: `
      ${lab('Nome')}<div class="cosa">${icoBtn(c.icona, f.icone)}<input class="in" data-ch="nomeConto" value="${h(c.nome)}" maxlength="60" aria-label="Nome del conto"></div>${f.icone ? icoGriglia(c.icona) : ''}
      ${lab('Partecipanti')}
      ${pers.map(p => `<div class="pers">${av(c, p.id, 'm')}<input class="in" data-ch="nomeP" data-id="${p.id}" value="${h(p.nome)}" maxlength="30" aria-label="Nome">${P.usata(c, p.id) ? '' : `<button class="ib" data-a="delP" data-id="${p.id}" aria-label="Togli ${h(p.nome)}">${ic('x')}</button>`}</div>`).join('')}
      ${agg}
      ${tu}
      ${lab('Proposte e link', info('sicurezza'))}<div class="voci">${interr('togProp', 'Accetta proposte', !c.noprop)}${S.rete[c.id] && !S.rete[c.id].st ? voce('foglio', 'rinnova', 'Rinnova i link', '', 'data-v="rinnova"') + voce('togliOnline', 'x', 'Togli dall\'online') : ''}</div>
      ${lab('Cassa', info('cassa'))}<div class="voci">${interr('togCassa', 'Cassa comune', cs)}</div>
      ${cs ? `<p class="nota mb">Chi tiene la cassa, se serve saperlo</p><div class="chips">${pers.map(p => chipP(c, p, c.tiene === p.id, 'tiene')).join('')}</div>` : ''}
      ${lab('Arrotondamento', info('arr'))}<div class="chips">${[1, 10, 50, 100].map(x => chip(c.arr === x, 'arr', `data-v="${x}"`, `<span class="mono">${P.fmt(x)}</span>`)).join('')}</div>
      ${lab('Valuta', info('valuta'))}<input class="in corto" data-ch="valuta" value="${h(c.valuta)}" maxlength="8" aria-label="Valuta" ${P.valutaFissa(c) ? 'disabled' : ''}>
      ${P.valutaFissa(c) ? '<p class="nota mb">Con dei cambi la valuta del conto non si modifica.</p>' : ''}
      ${cambi.length ? `<div class="voci">${cambi.map(v => voce('cambio', 'cambio', h(P.testoCambio(c, v, c.cambi[v].x)), '', `data-v="${h(v)}"`)).join('')}</div>` : ''}
      ${coda}` };
  },

  eliminati: () => {
    const c = C(), L = eliminati(c);
    return { tit: 'Eliminati', body: L.length ? `<div class="card lista piatta">${L.map(m => `<div class="riga due">${icoMov(m)}${testoRiga(c, m)}<span class="am">${Q(c, m)}</span><button class="ib" data-a="ripristinaMov" data-id="${m.id}" aria-label="Ripristina">${ic('ripristina')}</button></div>`).join('')}</div>` : '<div class="vuoto"><p>Vuoto</p></div>' };
  },

  registro: () => {
    const c = C();
    return { tit: 'Registro', info: 'registro', body: c.log.length ? perGiorno([...c.log].reverse(), giornoVoce, l => {
      const x = P.testoVoce(l) || '-', p = c.persone.find(x => x.id === P.canonica(c, l.p)) || c.persone.find(x => x.nome === l.a);
      return `<div class="riga log"><span class="ico">${ic(IC[P.tipoVoce(l)])}</span><span class="tx"><span class="lx">${frecce(x[0].toUpperCase() + x.slice(1))}</span><span class="t2">${p ? av(c, p.id) : ''}<span class="tr">${h(l.a)}</span>${l.k === 'auto' ? '' : `<span class="mono">${oraDi(l.t)}</span>`}</span></span></div>`;
    }) : '<div class="vuoto"><p>Vuoto</p></div>' };
  },

  condividi: (f) => {
    const c = C(), mod = !ro(c), r = S.rete[c.id], t = (a, i, x, m = '') => `<button class="tile" data-a="${a}" ${m && `data-m="${m}"`}>${ic(i)}${x}</button>`, vivo = r && !['chiave', 'assente'].includes(r.st), g = r && giro(c.id);
    return { tit: 'Condividi', info: 'condividi', body: `${vivo ? `<div class="tiles tre">${mod ? t('link', 'link', 'Link modifica', 'm') : ''}${t('link', 'occhio', 'Link partecipa', 'p')}${t('qr', 'qr', 'Codice QR')}</div>`
      : mod && (!r || r.st === 'assente') ? `<p class="spiega">Mettendolo online ottieni i link da mandare, e ogni modifica arriva a tutti da sola. Parte già cifrato: lo legge solo chi ha un link.</p>${!r && c.log.some(l => l.p && l.p !== S.me[c.id]) ? '<p class="nota">Se qualcuno lo ha già messo online chiedi il suo link: da qui ne nascerebbe un altro, separato.</p>' : ''}<button class="btn acc mt mb" data-a="online" ${f.corre ? 'disabled' : ''}>${ic('link')}${f.corre ? 'Un momento' : 'Metti online'}</button>`
      : `<p class="spiega mb">${r ? GUAI[r.st] : 'Copia di una versione vecchia: chiedi il link nuovo.'}</p>`}
      ${vivo && mod ? '<p class="nota mb">Modifica: chi lo apre cambia il conto. Partecipa: chi lo apre legge e propone.</p>' : ''}
      <div class="tiles tre">${t('testo', 'msg', 'Testo')}${t('csv', 'tabella', 'Excel')}${t('fileConto', 'file', 'File')}</div>
      ${vivo ? `<p class="nota">${g.male || r.st || r.sp ? 'Non ancora aggiornato' : g.t ? 'Aggiornato alle ' + oraDi(g.t) : 'Aggiornamento in corso'}${giroF(c.id).mancano ? ` - ${giroF(c.id).mancano === 1 ? '1 foto non ancora online' : giroF(c.id).mancano + ' foto non ancora online'}` : ''}</p>` : ''}` };
  },
  qr: (f) => { // si inquadra con la fotocamera: disegnato qui, non passa da nessun servizio
    const c = C(), r = S.rete[c.id]; if (!r) return { tit: 'Codice QR', body: '' };
    const m = f.m === 'm' && r.km ? 'm' : 'p', q = QR(linkDi(r, m)), n = q ? q.length + 8 : 0;
    return { tit: 'Codice QR', info: 'condividi', body: `${r.km ? seg('qrTipo', m, [['p', 'Partecipa', 'occhio'], ['m', 'Modifica', 'link']]) : ''}
      ${q ? `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="Codice QR del link ${m === 'm' ? 'di modifica' : 'partecipa'}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#1C1814" d="${q.flatMap((L, y) => L.map((x, i) => x ? `M${i + 4} ${y + 4}h1v1h-1z` : '')).join('')}"/></svg>` : '<p class="spiega">Il link è troppo lungo per un codice.</p>'}
      <p class="spiega">${m === 'm' ? 'Chi lo inquadra con la fotocamera può modificare tutto.' : 'Chi lo inquadra con la fotocamera legge il conto e propone.'}</p>` };
  },
  rinnova: () => ({ tit: 'Rinnova i link', info: 'sicurezza', body: `<p class="spiega">Il link vecchio smette subito di funzionare: manda quello nuovo a chi deve restare.</p>
      <div class="voci mt">${voce('rinnova', 'occhio', 'Solo "partecipa"', '', 'data-v="p"')}${voce('rinnova', 'link', 'Modifica e "partecipa"', '', 'data-v="m"')}</div>
      <p class="nota">Chi ha il link di modifica conosce anche l'altro: per escluderlo si rinnovano tutti e due.</p>` }),

  // una proposta: chi la fa, cosa cambia, l'effetto sui conti e, per chi ha il link di modifica, i due pulsanti con la nota facoltativa
  proposta: (f) => {
    const c0 = C(), p = (c0.prop || []).find(x => x.id === f.id);
    if (!p || p.del) return { tit: 'Proposta', body: '<div class="vuoto"><p>Proposta non più presente</p></div>' };
    const c = P.conPersone(c0, p), m = P.movProposto(c, p), att = p.stato === 'attesa', pt = ro(c), mia = !!p.da && p.da === S.me[c.id], pers = p.tipo === 'persona', pag = p.tipo === 'pagato', i = att ? P.impatto(c0, p) : null;
    let vedi = m || (p.rif && c.mov.find(x => x.id === p.rif)); if (vedi && att) vedi = { ...vedi, pr: null }; // un movimento solo proposto non porta la spunta
    return { tit: pag ? 'Pagamento' : 'Proposta', info: pag ? 'pareggio' : 'proposte', body: `<p class="spiega">${h(P.nomeDi(c, p.da))} ${COSA[p.tipo]}:</p>
      ${pers ? `<div class="card lista mt"><div class="riga">${personaProp(c0, p)}<span class="tx"><span class="t1">${h(p.per.nome)}</span></span></div></div>`
        : vedi ? `<div class="card lista mt"><div class="riga">${icoMov(vedi)}${testoRiga(c, vedi)}<span class="am">${Q(c, vedi)}</span></div></div>` : ''}
      ${vedi?.foto && !pers ? `<div class="voci">${voce('vediFoto', 'allegato', 'Scontrino', '', `data-id="${h(vedi.foto)}"`)}</div>` : ''}
      ${i?.dif ? `<p class="nota">${frecce(i.dif[0].toUpperCase() + i.dif.slice(1))}</p>` : ''}
      ${i?.entra.length && !pers ? `<p class="nota">Entra anche ${h(i.entra.join(', '))}, che non è ancora nel conto.</p>` : ''}
      ${att && !i ? `<p class="nota">${h(P.ostacolo(c0, p))}: ${pag ? 'si può solo rifiutare. Se i soldi sono arrivati davvero, riapri i movimenti e aggiungi un versamento.' : 'la proposta si può solo rifiutare.'}</p>` : ''}
      ${att && p.cambio && c !== c0 ? `<p class="nota">Porta con sé il cambio ${h(P.testoCambio(c, p.cambio.v, p.cambio.x))}, che non è ancora nel conto.</p>` : ''}
      ${att && p.cambio && P.cambioDi(c0, p.cambio.v) && P.cambioDi(c0, p.cambio.v) !== p.cambio.x ? `<p class="nota">Vale il cambio del conto, ${h(P.testoCambio(c, p.cambio.v, P.cambioDi(c0, p.cambio.v)))}, non quello scritto da chi propone (${P.fmtCambio(p.cambio.x)}).</p>` : ''}
      ${att && !pt && P.estranea(c0, p) ? `<div class="striscia">${ic('avviso')}<span>${P.estranea(c0, p) === 'altro' ? `Arriva da un telefono diverso da quello usato finora da ${h(P.nomeDi(c, p.da))}.` : `Le proposte di ${h(P.nomeDi(c, p.da))} arrivano da telefoni diversi.`} Se hai un dubbio, chiedi conferma.</span></div>` : ''}
      ${i ? effetto(i.dopo, i) : ''}
      ${!att ? `<p class="spiega mt">${p.stato !== 'ok' ? pag ? 'Rifiutato' : 'Rifiutata' : pag ? 'Confermato' : 'Approvata'}${p.chi ? ' da ' + h(P.nomeDi(c, p.chi)) : ''}${p.nota ? ': ' + h(p.nota) : ''}</p>` : pt ? `<p class="nota">${mia && S.rete[c.id] && p.u > (S.rete[c.id].mie?.[p.id] ?? Infinity) ? 'Non ancora partita: parte da sola appena c\'è rete.' : mia && !sua(c, p) ? 'In attesa di chi ha il link di modifica. Si ritira solo dal telefono che l\'ha fatta.' : 'In attesa di chi ha il link di modifica.'}</p>`
        : `${lab('Nota')}<input class="in" data-k="nota" value="${h(f.nota || '')}" placeholder="Facoltativa" maxlength="120" aria-label="Nota" enterkeyhint="done">`}`,
      piede: att && !pt ? `<div class="fila"><button class="btn neg" data-a="rifiuta">${ic('x')}Rifiuta</button><button class="btn acc" data-a="approva" ${i ? '' : 'disabled'}>${ic('ok')}${pag ? 'Conferma' : 'Approva'}</button></div>`
        : mia && p.stato !== 'ok' && sua(c, p) ? `<button class="btn ghost" data-a="togliProp">${ic('cestino')}${att ? 'Ritira' : 'Togli'}</button>` : '' };
  },

  // da dove viene un movimento con la spunta: chi l'ha proposto, chi l'ha approvato, quando
  origine: (f) => {
    const c = C(), m = c.mov.find(x => x.id === f.id), o = m?.pr; if (!o) return { tit: 'Proposta', body: '' };
    const r = (t, id, q) => `<div><span class="nm">${t}</span><span class="dx"><b>${h(id ? P.nomeDi(c, P.canonica(c, id)) : 'Qualcuno')}</b>${q ? `<span class="nota">${quando(q)}</span>` : ''}</span></div>`;
    return { tit: 'Proposta approvata', body: `<div class="card lista mb"><div class="riga">${icoMov(m)}${testoRiga(c, m)}<span class="am">${Q(c, m)}</span></div></div>
      <div class="eff mt">${r('Proposta da', o.da, o.c)}${r('Approvata da', o.chi, o.u)}</div>
      ${m.foto ? `<div class="voci">${voce('vediFoto', 'allegato', 'Scontrino', '', `data-id="${h(m.foto)}"`)}</div>` : ''}
      ${m.u > o.u + 99 ? `<p class="nota">Modificato dopo l'approvazione, ${quando(m.u)}. I dettagli sono nel Registro.</p>` : ''}` }; // i pochi millisecondi dell'unione di due persone non sono una modifica
  },

  // un conto arrivato da un link o da un file: cosa cambierebbe qui, prima di accettarlo
  arrivo: (f) => {
    const { loc: a, c: b, pr } = f.r, n = P.novita(a, b), k = P.confronto(a, b), MAX = 20;
    const conta = (x, u, p) => x ? [`${x} ${x === 1 ? u : p}`] : [];
    const blocco = (t, L, fn) => L.length ? `<h3>${t}<span class="num"> ${L.length}</span></h3><div class="card lista">${L.slice(0, MAX).map(fn).join('')}</div>${L.length > MAX ? `<p class="nota">e altri ${L.length - MAX}</p>` : ''}` : '';
    const riga = (c, m, sotto = '') => `<div class="riga">${icoMov(m)}${testoRiga(c, m)}<span class="am">${Q(c, m)}</span></div>${sotto && `<p class="nota sotto">${frecce(sotto[0].toUpperCase() + sotto.slice(1))}</p>`}`;
    const voci = [...n.voci, ...conta(pr.nuove, 'proposta da decidere', 'proposte da decidere'), ...conta(pr.ok, 'proposta approvata', 'proposte approvate'), ...conta(pr.no, 'proposta rifiutata', 'proposte rifiutate')];
    return { tit: 'Cosa cambia', info: 'arrivo', body: `<p class="spiega">${h(b.nome)}</p>${S.rete[a.id] && S.rete[a.id].km ? `<div class="striscia">${ic('avviso')}<span>Questo conto è online: se accetti, cambia per tutti.</span></div>` : ''}
      ${effetto(b, k)}
      ${blocco('Nuovi', n.nuovi, m => riga(b, m))}${blocco('Modificati', n.cambiati, x => riga(b, x.m, x.dif))}${blocco('Eliminati', n.tolti, m => riga(a, m))}
      ${voci.length ? `<h3>Nel conto</h3><ul class="nov">${voci.map(x => `<li>${frecce(x)}</li>`).join('')}</ul>` : ''}`,
      piede: `<div class="fila"><button class="btn ghost" data-a="chiudi" data-v="no">Rifiuta</button><button class="btn acc" data-a="accetta">${ic('ok')}Accetta</button></div>` };
  },

  // vista dell'elenco: ogni scelta vale subito, sotto il foglio
  vedi: () => {
    const c = C(), v = vista(c), r = (k, L) => `<div class="chips">${L.map(([x, t]) => chip(v[k] === x, 'vista', `data-n="${k}" data-v="${x}"`, t)).join('')}</div>`;
    const pers = [...(P.haCassa(c) ? [{ id: P.CASSA, nome: 'Cassa' }] : []), ...P.persone(c)];
    return { tit: 'Vedi', info: 'vedi', extra: diversa(v) ? '<button class="azz" data-a="azzera">Azzera</button>' : '', body: `
      ${lab('Cerca')}<input class="in" type="search" data-k="cerca" value="${h(v.cerca)}" placeholder="Nella descrizione" maxlength="60" aria-label="Cerca nella descrizione" enterkeyhint="search" autocomplete="off">
      ${lab('Raggruppa')}${r('per', [['giorno', 'Giorno'], ['tipo', 'Tipo'], ['chi', 'Chi ha pagato'], ['cat', 'Categoria'], ['niente', 'Nessuno']])}
      ${lab('Ordina')}${r('ord', [['data', 'Data'], ['giu', 'Importo, dal più alto'], ['su', 'Importo, dal più basso'], ['nome', 'Nome']])}
      ${lab('Persona')}<div class="chips">${chip(!v.chi, 'vista', 'data-n="chi" data-v=""', 'Tutte')}${pers.map(p => chipP(c, p, v.chi === p.id, 'vista', `data-n="chi" data-v="${p.id}"`)).join('')}</div>`,
      piede: `<button class="btn acc" data-a="chiudi" data-v="ok">${mostraN(c)}</button>` };
  },

  // la Cassa si accende su un conto già avviato: quote iniziali, spese che erano pagate dal fondo, effetto
  accendi: (f) => {
    const c = C(), L = P.passabili(c);
    return { tit: 'Cassa comune', info: 'cassa', body: `<p class="spiega">Da ora le spese partono dalla Cassa. Se il fondo c'è già, scrivi quanto ha versato ognuno.</p>
      ${quoteCassa(c, f, P.persone(c))}
      ${L.length ? `${lab('Spese pagate dal fondo')}<div class="striscia">${ic('avviso')}<span>Una spesa che passa alla Cassa toglie il credito a chi risulta averla pagata: fallo solo se quei soldi venivano dal fondo.</span></div>
        <div class="chips mt mb">${chip(f.sel.length === L.length, 'ingTutte', '', 'Tutte')}</div>${daSpuntare(c, L, f.sel)}` : ''}<div id="effc"></div>`,
      piede: `<button class="btn acc" data-a="accendi">${ic('cassa')}Accendi la Cassa</button>` };
  },

  // avvisi: proposte da decidere, esiti e novità dagli altri; i non letti con il punto
  avvisi: (f) => {
    const c = C(), L = avvisi(c), chi = (p) => h(p.chi ? P.nomeDi(c, p.chi) : 'Qualcuno'), nuovo = (x) => f.nuovi.includes(x.k) ? '<i class="punto"></i><span class="sr">Non letto</span>' : '';
    return { tit: 'Avvisi', body: L.length ? `<div class="card lista piatta">${L.map(x => { const p = x.p; return p ? `<button class="riga" data-a="proposta" data-id="${p.id}">
      <span class="ico ${p.stato === 'no' ? 'err' : p.stato === 'ok' ? '' : 'v'}">${ic(p.stato === 'ok' ? 'ok' : p.stato === 'no' ? 'x' : 'attesa')}</span>
      <span class="tx"><span class="t1 va">${p.stato !== 'attesa' ? chi(p) + (p.stato !== 'ok' ? ' ha rifiutato' : p.tipo === 'pagato' ? ' ha confermato' : ' ha approvato') : p.tipo === 'pagato' && p.mov.da === p.da ? `${h(P.nomeDi(c, p.da))} ha segnato ${P.fmt(p.mov.imp)} a ${h(P.nomeDi(c, p.mov.per[0]))}` : h(P.nomeDi(c, p.da)) + ' ' + COSA[p.tipo]}</span>
      <span class="t2"><span class="tr va">${frecce(cosaProp(c, p).replace(/^pagamento /, ''))}${p.nota ? ' - ' + h(p.nota) : ''}</span></span></span>${nuovo(x)}</button>`
      : `<div class="riga log"><span class="ico">${ic(IC[P.tipoVoce(x.l)])}</span><span class="tx"><span class="lx">${h(x.l.a)} ${frecce(P.testoVoce(x.l))}</span><span class="t2"><span>${x.l.k === 'auto' ? nomeGiorno(giornoVoce(x.l)) : quando(x.t)}</span></span></span>${nuovo(x)}</div>`; }).join('')}</div>` : '<div class="vuoto"><p>Nessun avviso</p></div>' };
  },

  testo: (f) => ({ tit: 'Testo', body: `<div class="testo">${h(f.txt)}</div>`, piede: `<div class="fila"><button class="btn ghost" data-a="copiaTesto">${ic('copia')}Copia</button><button class="btn acc" data-a="condTesto">${ic('condividi')}Condividi</button></div>` }),

  menuC: (f) => { const c = S.conti[f.id]; return { tit: 'Conto', body: `${lab('Nome')}<div class="cosa">${icoBtn(c.icona, f.icone, ro(c) ? 'disabled' : '')}<input class="in" data-ch="rinomina" data-id="${c.id}" value="${h(c.nome)}" maxlength="60" aria-label="Nome del conto" ${ro(c) ? 'disabled' : ''}></div>${f.icone ? icoGriglia(c.icona) : ''}
      <button class="btn neg mt" data-a="elimConto" data-id="${c.id}">${ic('cestino')}Elimina conto</button>` }; },

  ingresso: (f) => {
    const c = C(), nome = P.nomeDi(c, f.id), L = P.entrabili(c, f.id), n = f.sel.length;
    const prova = JSON.parse(JSON.stringify(c)); P.entra(prova, f.id, f.sel, 0);
    const sal = (x) => P.saldi(x).find(y => y.id === f.id)?.saldo || 0;
    return { tit: 'Spese già segnate', info: 'ingresso', body: `<p class="spiega">${h(nome)} entra anche nelle spese già segnate? Spunta quelle giuste: le altre restano come sono.</p>
      <div class="chips mt mb">${chip(n === L.length, 'ingTutte', '', 'Tutte')}</div>
      ${daSpuntare(c, L, f.sel)}`,
      piede: `<div class="esito"><span>Saldo di ${h(nome)}</span><span class="sp"></span>${n ? saldoTesto(sal(c)) + FR : ''}${saldoTesto(sal(prova))}</div>
        <div class="fila"><button class="btn ghost" data-a="chiudi" data-v="no">Solo da ora</button><button class="btn acc" data-a="ingOk" ${n ? '' : 'disabled'} aria-label="${n === 1 ? 'Entra in 1 spesa' : `Entra in ${n} spese`}">${ic('ok')}${n ? `Entra in ${n}` : 'Entra'}</button></div>` };
  },

  chiSei: (f) => { const c = C(), puo = !fermo(c); return { tit: 'Chi sei?', info: 'me', body: `<div class="chips">${P.persone(c).map(p => chipP(c, p, S.me[c.id] === p.id, 'me', 'data-chiudi="1"')).join('')}${puo && !f.npOn ? chip(false, 'nonCiSono', '', 'Non ci sono') : ''}</div>
    ${puo && f.npOn ? `<div class="pers mt"><input class="in" data-k="np" data-enter="sonoIo" value="${h(f.np || '')}" placeholder="Il tuo nome" maxlength="30" aria-label="Il tuo nome" enterkeyhint="done"><button class="ib pieno" data-a="sonoIo" aria-label="Aggiungi">${ic('ok')}</button></div>${ro(c) ? '<p class="nota">Parte come proposta: entri nel conto quando chi ha il link di modifica la approva.</p>' : ''}` : ''}` }; },

  imp: () => {
    const tog = (k, t) => `<button class="sw" data-a="togImp" data-v="${k}" role="switch" aria-checked="${S.imp[k]}"><span>${t}</span><i class="tog ${S.imp[k] ? 'on' : ''}"></i></button>`, n = Object.keys(S.cestino).length;
    return { tit: 'Impostazioni', body: `${lab('Tema')}${seg('tema', S.imp.tema, [['auto', 'Auto'], ['chiaro', 'Chiaro'], ['scuro', 'Scuro']])}
      <div class="voci">${tog('splash', 'Animazione di avvio')}${tog('info', 'Icone "i"')}</div>
      ${lab('Backup', `<span class="nota">${S.backup ? quando(S.backup) : 'mai fatto'}</span>`)}
      <div class="fila"><button class="btn ghost" data-a="esporta" data-v="imp">${ic('scarica')}Esporta</button><button class="btn ghost" data-a="importa">${ic('carica')}Importa</button></div>
      <div class="voci">${voce('foglio', 'libro', 'Guida', '', 'data-v="guida"')}${voce('foglio', 'cestino', 'Cestino', n ? `<span class="num">${n}</span>` : '', 'data-v="cestino"')}${voce('foglio', 'info', 'Informazioni', '', 'data-v="chi"')}</div>` };
  },
  cestino: () => {
    const L = Object.entries(S.cestino).sort((a, b) => b[1].t - a[1].t);
    return { tit: 'Cestino', info: 'cestino', body: L.length ? `<div class="card lista piatta">${L.map(([id, x]) => { const g = Math.max(1, Math.ceil((x.t + 30 * GIORNO - ora()) / GIORNO)); return `<div class="riga due"><span class="ico">${icoConto(x.c)}</span><span class="tx"><span class="t1">${h(x.c.nome)}</span><span class="t2">${g === 1 ? 'ancora 1 giorno' : `ancora ${g} giorni`}</span></span>
      <button class="ib" data-a="ripristinaConto" data-id="${id}" aria-label="Ripristina ${h(x.c.nome)}">${ic('ripristina')}</button><button class="ib neg" data-a="perSempre" data-id="${id}" aria-label="Elimina per sempre ${h(x.c.nome)}">${ic('cestino')}</button></div>`; }).join('')}</div>` : '<div class="vuoto"><p>Vuoto</p></div>' };
  },
  chi: () => ({ tit: 'Informazioni', body: `<div class="chi">${LOGO('sotto')}<span>by <b>nautargo</b></span><span class="mono mute">${VER}</span></div>
    <p class="spiega centro">I conti restano su questo dispositivo. Online vanno solo quelli che condividi, già cifrati.</p><p class="nota centro">Font: Space Grotesk, Space Mono (OFL)<br>Scritta: da Quattrocento (OFL)<br>Icone: Lucide (ISC)</p>` })
};

// ---------- movimenti: aiuti al modulo ----------
const eliminati = (c) => c.mov.filter(m => m.del && !m.pg).sort((a, b) => b.u - a.u);
function aggiornaMov() { // aggiorna parti, resto e icona senza ridisegnare il foglio
  const f = top(), el = $('.resto'), c = C(), imp = P.parseImporto(f.imp) || 0, n = f.per.length, W = (x) => P.fmtV(x, f.val || c.valuta);
  if (f.val) {
    const x = P.cambioDi(c, f.val) || P.parseCambio(f.x), inv = $('#inv'); $('#conv').textContent = imp && x ? '= ' + V(c, P.converti(imp, x)) : '';
    if (inv) inv.textContent = x ? P.inverso(c, f.val, x) : ''; notaBCE(f);
  }
  const ico = $('.cosa .ico');
  if (ico) { const k = f.cat || P.categoria(f.desc); ico.innerHTML = ic(k); ico.setAttribute('aria-label', 'Icona: ' + P.CAT[k][0]); }
  let x = '', cls = 'mute';
  if (n > 1 && f.div === 'importi') {
    const d = imp - f.per.reduce((a, id) => a + (P.parseImporto(f.quote[id]) || 0), 0);
    cls = d ? 'neg' : 'pos'; if (imp || d) x = d ? (d > 0 ? 'mancano ' : 'avanzano ') + `<span class="mono">${W(Math.abs(d))}</span>` : ic('ok') + ' La somma torna';
  } else if (n > 1 && f.div === 'quote') {
    const m = { id: f.id || f.nid, imp, div: 'quote', per: f.per, pesi: f.pesi }, q = P.quoteDi(m), pc = P.percentuali(m);
    document.querySelectorAll('.pz').forEach(e => { const id = e.dataset.z; e.textContent = P.fmt(pc[id]) + '%' + (imp ? ' - ' + P.fmt(q[id]) : ''); });
    document.querySelectorAll('.conta button').forEach(b => { const x = f.pesi[b.dataset.id] || 1; b.disabled = +b.dataset.v < 0 ? x < 2 : x > 9998; });
  } else if (n > 1 && imp) x = `${imp % n ? 'circa ' : ''}<span class="mono">${W(Math.round(imp / n))}</span> a testa`;
  el.className = 'resto ' + cls; el.innerHTML = x && `<span>${x}</span>`;
}

// quote della Cassa: chi non ha una cifra sua prende quella a testa; sotto, quanto c'è in cassa e l'effetto
function aggiornaCassa() {
  const f = top(), c = f.t === 'accendi' ? C() : null, pers = c ? P.persone(c) : f.pers, q = quoteScritte(f, pers), el = $('#totq'); if (!el) return;
  document.querySelectorAll('.foglio [data-q]').forEach(e => { e.placeholder = P.fmt(P.parseImporto(f.quota) || 0); });
  const tot = Object.values(q || {}).reduce((a, x) => a + x, 0);
  el.innerHTML = q ? tot ? `<span>In cassa <span class="mono">${P.fmt(tot)}</span></span>` : '' : '<span class="neg">Una quota non è valida</span>';
  if (!c) return;
  const d = JSON.parse(JSON.stringify(c)); P.accendi(d, q || {}, f.sel, ora(), oggi()); $('#effc').innerHTML = effetto(d, P.confronto(c, d));
}
function quoteScritte(f, pers) { const q = {}; for (const p of pers) { q[p.id] = quotaDi(f, p.id); if (isNaN(q[p.id])) return null; } return q; }

// il cambio che si sta scrivendo: al contrario, e l'effetto sui conti se è già usato
function aggiornaCambio() {
  const f = top(), c = C(), x = P.parseCambio(f.x); $('#inv').textContent = x ? P.inverso(c, f.v, x) : ''; notaBCE(f);
  const b = daBCE(c, f.v); $('#usabce').innerHTML = b && b !== f.x ? `<button class="btn ghost mt" data-a="usaBCE">${ic('cambio')}Usa BCE: ${b}</button><p class="nota">Cambio indicativo del ${P.dataIt(S.bce.data)}</p>` : '';
  if (f.bozza) return;
  const d = JSON.parse(JSON.stringify(c)); if (x) P.segnaCambio(d, f.v, x, 0);
  $('#effc').innerHTML = P.movimenti(c).some(m => m.val === f.v) ? effetto(d, P.confronto(c, d)) : '';
}

let ultimoPrev = [];
function aggiornaPrev() {
  const f = top(), c0 = C(), c = { ...c0, persone: [...c0.persone, ...(f.nuove || [])] };
  ultimoPrev = P.testoVeloce(f.txt || '', P.persone(c), P.haCassa(c), { conto: c.valuta, note: Object.keys(c.cambi || {}) });
  c.cambi = { ...c.cambi };
  for (const a of ultimoPrev) if (a.val && !P.cambioDi(c, a.val)) { const x = f.cambi?.[a.val] || cambioNoto(c0, a.val); if (x) c.cambi[a.val] = { x, u: 0 }; else { a.err = 'manca il cambio ' + a.val; a.manca = a.val; } }
  for (const a of ultimoPrev) if (!a.err && P.troppo(a.imp, P.cambioDi(c, a.val))) a.err = 'importo troppo alto';
  const n = ultimoPrev.filter(a => !a.err).length, b = $('#addv');
  $('.prev').innerHTML = ultimoPrev.length ? `<div class="card lista piatta">${ultimoPrev.map(a => a.err
    ? `<div class="riga"><span class="ico err">${ic('avviso')}</span><span class="tx"><span class="t1">${h(a.src)}</span><span class="t2 neg"><span class="tr va">${h(a.err)}</span></span></span>${a.nome ? `<button class="chip" data-a="addNome" data-n="${h(a.nome)}" aria-label="Aggiungi ${h(a.nome)} al conto">${ic('piu')}${h(a.nome)}</button>` : a.manca ? `<button class="chip" data-a="cambio" data-v="${h(a.manca)}" data-n="bozza">${ic('cambio')}Cambio</button>` : ''}</div>`
    : `<div class="riga">${icoMov(a)}${testoRiga(c, a)}<span class="am">${Q(c, a)}</span></div>`).join('')}</div>` : '';
  const verbo = ro(c) ? 'Proponi' : 'Aggiungi';
  b.disabled = !n; b.innerHTML = ic('piu') + (n ? `${verbo} ${n}` : verbo);
}

/*{{sincronizzazione.js}}*/
/*{{foto.js}}*/
// ---------- condivisione e file ----------
async function copia(t) {
  try { await navigator.clipboard.writeText(t); }
  catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) { toast('Non riesco a copiare'); return false; } }
  toast('Copiato'); return true;
}
async function condividi(dati, copiaInvece) {
  if (navigator.share) {
    try { await navigator.share(dati); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  return copia(copiaInvece);
}
const nomeFile = (s) => s.replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim() || 'conto';
async function consegna(nome, dati, tipo) { // sul telefono il foglio di condivisione, sul computer lo scarico
  const file = new File([dati], nome, { type: tipo });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = nome;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
const pacchetto = (conti, altro) => JSON.stringify({ app: 'romana', v: 1, data: ora(), conti, ...altro }, null, 1);
function importaTesto(testo) {
  try {
    const d = JSON.parse(testo); if (Array.isArray(d.conti) && d.conti.some(P.troppoNuovo)) return toast(NOPE.vecchia);
    const T = ['pari', 'romana'].includes(d.app) && Array.isArray(d.conti) ? d.conti.map(P.controlla) : [], L = T.filter(Boolean), no = T.length - L.length; // 'pari' era il nome fino alla 0.2
    if (!L.length) throw 0;
    if (T.length === 1) { chiudiTutti(); return ricevi(L[0], d); }
    const gia = []; L.forEach(inc => { promuovi(inc.id, d); siAggiorna(inc.id) ? gia.push(inc) : accogli(prepara(inc), d); }); const n = L.length - gia.length; // un backup con più conti si unisce senza anteprima
    chiudiTutti(); U.vista = 'conti'; salva(); render(); chiediSpazio(); tuttiSubito(); toast((n === 1 ? 'Importato 1 conto' : `Importati ${n} conti`) + (gia.length ? `, ${gia.length} si aggiorna${gia.length === 1 ? '' : 'no'} già da sol${gia.length === 1 ? 'o' : 'i'}` : '') + (no ? `, ${no} non leggibil${no === 1 ? 'e' : 'i'}` : ''));
  } catch { toast('File non valido'); }
}
const chiediSpazio = () => { try { navigator.storage?.persist?.()?.catch(() => { }); } catch { } };

// ---------- cestino ----------
const PEZZI = ['me', 'rete', 'ro', 'visti', 'nov', 'vista', 'salvi'];
function butta(id) {
  const x = { c: S.conti[id], t: ora() }; delete S.conti[id];
  PEZZI.forEach(k => { mettiSe(x, k, S[k][id]); delete S[k][id]; });
  S.cestino[id] = x; if (S.ultimo === id) { S.ultimo = null; U.vista = 'conti'; }
}
function riprendi(id) {
  const x = Object.hasOwn(S.cestino, id) && S.cestino[id]; if (!x) return false;
  S.conti[id] = x.c; PEZZI.forEach(k => mettiSe(S[k], id, x[k])); delete S.cestino[id]; return true;
}

// ---------- dettatura ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;

// ---------- azioni ----------
const nuovoMovDraft = (c, x = {}) => {
  const pers = P.persone(c); // con la Cassa accesa, è lei la scelta di partenza per chi paga una spesa
  return cpSegui({ t: 'mov', nid: P.uid(), tipo: 'spesa', imp: '', da: P.haCassa(c) && (x.tipo || 'spesa') === 'spesa' ? P.CASSA : (io(c) || pers[0])?.id, desc: '', data: oggi(), div: 'uguale', per: pers.map(p => p.id), quote: {}, pesi: {}, focus: '[data-k=imp]', ...x });
};
// salvando un movimento già cambiato da altri mentre il foglio era aperto, valgono solo i campi toccati qui
const COPPIE = [['tipo', 'imp', 'val', 'da', 'div', 'per', 'quote', 'pesi'], ['desc'], ['data'], ['cat'], ['cp'], ['foto']]; // la divisione va con il suo importo
function soloMiei(orig, campi, m) {
  const n = (o) => { const imp = o.div === 'importi' && (o.per || []).length > 1, q = Object.fromEntries(Object.entries(o.quote || {}).filter(([, v]) => v)), per = imp ? Object.keys(q).sort() : [...(o.per || [])].sort(), uno = per.length < 2;
    return { tipo: o.tipo, imp: o.imp, val: o.val || '', da: o.da, desc: o.desc || '', data: o.data || oggi(), div: uno ? 'uguale' : o.div || 'uguale', per, quote: imp ? q : 0, pesi: !uno && o.div === 'quote' ? Object.fromEntries(per.map(k => [k, o.pesi?.[k] || 1])) : 0, cat: o.cat || '', cp: o.cp || 0, foto: o.foto || '' }; };
  const a = n(orig), b = n(campi); for (const g of COPPIE) if (g.every(k => P.canonico(a[k]) === P.canonico(b[k]))) for (const k of g) campi[k] = m[k];
}
// gli stessi mesi coperti, contati da un'altra data
const cpCome = (cp, data) => cp ? { cp: { ...cp }, cpS: (+cp.da.slice(0, 4) - +data.slice(0, 4)) * 12 + +cp.da.slice(5) - +data.slice(5, 7) } : {};
const testoMov = (c, m) => P.testoIst(P.istanza(c, m));
const chiusoAvviso = () => C().stato !== 'chiuso' ? toast(C().noprop ? 'Le proposte sono spente' : 'Questa copia non si aggiorna più: chiedi il link nuovo') : ro(C()) ? toast('Conto chiuso') : toast('Conto chiuso', 'Riapri', () => A.riapri());
function nelFrattempo(c, poi) { // chi sta scrivendo scopre che il conto è stato chiuso: la bozza resta
  if (ro(c)) return toast(c.stato === 'chiuso' ? 'Nel frattempo il conto è stato chiuso: non si può più proporre' : 'Le proposte sono spente');
  apri({ t: 'conferma', tit: 'Conto chiuso', testo: 'Nel frattempo i movimenti sono stati chiusi. Per salvare questo movimento vanno riaperti, per tutti.', ok: 'Riapri e salva', azione: () => { A.riapri(); poi(); } });
}
function usaValuta(v) {
  const f = top(), c = C(); f.val = v === P.sigla(c.valuta) ? undefined : v; f.vals = f.altOn = false; f.altra = ''; f.toccato = true;
  const x = f.val && !P.cambioDi(c, f.val) && cambioNoto(c, f.val); f.x = x ? P.fmtCambio(x) : ''; f.bce = ''; f.xMio = false;
  renderFoglio(); if (f.val && !P.cambioDi(c, f.val) && !f.x) proponiBCE(f, f.val); (f.val && !P.cambioDi(c, f.val) && !f.x ? $('[data-k=x]') : $('[data-a=vals]'))?.focus({ preventScroll: true });
}
// chi partecipa firma le sue proposte: chi è lo si chiede al primo tentativo, poi si riprende da lì
function pronto(c, poi) { if (io(c) || !ro(c)) return true; apri({ t: 'chiSei', poi }); return false; }
// chi partecipa non modifica: lascia una proposta in attesa
function proponi(c, L) {
  const t = tempo(c), chi = io(c)?.id; L.forEach(x => miaProp(c, P.proponi(c, x, chi, t).id));
  salva(); render(); toast(L.length === 1 ? 'Proposta in attesa' : `${L.length} proposte in attesa`);
}
const miaProp = (c, id) => { const r = S.rete[c.id]; if (!r || r.km) return; (r.mie = r.mie || {})[id] ??= 0; r.seg = r.seg || aCaso(16); r.sue = [...new Set([...(r.sue || []), id])].slice(-300); }; // da mandare al servizio; seg è il segno di questo telefono, sue le proposte nate qui
const sua = (c, p) => !p.fk || !ro(c) || !!S.rete[c.id]?.sue?.includes(p.id); // una proposta la ritira solo il telefono che l'ha fatta
function apriFoto(id) {
  const c = C(), f = { t: 'foto', id }; apri(f);
  prendiFoto(c, id).then(d => { f.src = mostra(d); }, e => { f.err = NOFOTO[e.message] ? e.message : 'rete'; }).then(() => { if (top() === f) renderFoglio(); });
}
function decidiProp(si) {
  const f = top(), c = C(), p = (c.prop || []).find(x => x.id === f.id), nota = (f.nota || '').trim();
  if (!p || p.del || p.stato !== 'attesa') { renderFoglio(); return toast('Nel frattempo è cambiata'); }
  if (p.tipo === 'pagato') { chiudi(); return decidiPagato(c, p, si, nota); }
  if (si && c.stato === 'chiuso') return chiusoAvviso();
  const v = { da: P.nomeDi(c, p.da), w: cosaV(c, p) };
  chiudi();
  cambia(c, (c, t) => P.decidi(c, p.id, si, io(c)?.id, nota, t), si ? ['pSi', v] : ['pNo', { ...v, n: nota }], p.id);
  toast(si ? 'Proposta approvata' : 'Proposta rifiutata');
  if (si && p.tipo === 'persona' && P.persone(c).some(x => x.id === p.per.id) && P.entrabili(c, p.per.id).length) apri({ t: 'ingresso', id: p.per.id, sel: [] });
}
// un pagamento segnato da chi partecipa: confermato, è una spunta come le altre
function decidiPagato(c, p, si, nota = '') {
  cambia(c, (c, t) => { P.decidi(c, p.id, si, io(c)?.id, nota, t); U.festa = si && c.stato === 'chiuso' && !P.pagamenti(c).length; }, [si ? 'gSi' : 'gNo', { w: cosaV(c, p), n: nota }], p.id);
  toast(si ? 'Pagamento confermato' : 'Pagamento rifiutato');
}
function creato(c, me) {
  S.conti[c.id] = c; S.me[c.id] = me; S.ultimo = c.id; segnaVoce(c, Math.max(ora(), c.creato), ['crea']);
  U.vista = 'conto'; U.tab = 'mov'; chiudiTutti(); chiediSpazio();
}

const A = {
  info: (el) => apri({ t: 'info', n: el.dataset.n }),
  chiudi: () => {
    const f = top(); chiudi();
    if (f?.t === 'ingresso' && C()) cambia(C(), () => { }, ['fuori', { chi: P.nomeDi(C(), f.id) }]);
    else if (f?.toccato) toast('Bozza chiusa', 'Riprendi', () => { f.visto = false; apri(f); });
  },
  confOk: () => { const f = top(); chiudi(); f.azione(); },
  imp: () => apri({ t: 'imp' }),
  foglio: (el) => apri({ t: el.dataset.v }),
  conti: () => { U.vista = 'conti'; render(); },
  apri: (el) => { S.ultimo = el.dataset.id; U.vista = 'conto'; U.tab = 'mov'; salva(); render(); sincro(S.ultimo, true); },
  tab: (el) => { U.tab = el.dataset.v; render(); },
  togChiusi: (el) => { U.chiusi = el.getAttribute('aria-expanded') !== 'true'; render(); },
  blocco: (el) => apri({ t: 'blocco', id: el.dataset.id }),
  // analisi: ogni scelta vale subito
  filtri: () => apri({ t: 'filtri' }),
  anaPer: (el) => { const c = C(), v = ana(c), a = datiAna(c); if (el.dataset.v === 'date' && a.per !== 'date') { v.da = a.da; v.a = a.a; } v.per = el.dataset.v; v.rif = a.sel || (a.rif >= a.da && a.rif <= a.a ? a.rif : a.a > oggi() && a.da <= oggi() ? oggi() : a.a); v.passo = v.sel = ''; render(); }, // da un mese scelto nell'anno si passa a quel mese
  anaVai: (el) => { const v = ana(C()), a = datiAna(C()); v.rif = P.piuM(a.rif, +el.dataset.v * (a.per === 'anno' ? 12 : 1)); v.sel = ''; render(); },
  anaPasso: (el) => { const v = ana(C()); v.passo = el.dataset.v; v.sel = ''; render(); },
  anaCol: (el) => { const v = ana(C()); v.sel = v.sel === el.dataset.v ? '' : el.dataset.v; render(); },
  anaDist: (el) => { ana(C()).dist = el.dataset.v; render(); },
  anaTipo: (el) => { const v = ana(C()); v.tipo = { ...v.tipo, [distDi(v)]: el.dataset.v }; render(); },
  anaComp: (el) => { const v = ana(C()); if (el.dataset.v === 'data') v.comp = 'data'; else delete v.comp; render(); },
  anaTutte: () => apri({ t: 'anaTutte' }),
  anaDett: (el) => { const { n, v } = el.dataset; apri({ t: 'blocco', n, v }); },
  anaSolo: (el) => { const v = ana(C()), { n, v: x } = el.dataset; v[n] = [x]; v.dist = 'tempo'; v.sel = ''; chiudiTutti(); render(); scrollTo(0, 0); }, // solo quella voce, nel tempo
  anaF: (el) => { const v = ana(C()), { n, v: x } = el.dataset; v[n] = v[n].includes(x) ? v[n].filter(y => y !== x) : [...v[n], x]; render(); },
  anaMis: (el) => { const v = ana(C()); v.mis = el.dataset.v; if (v.mis !== 'pagato') v.chi = v.chi.filter(x => x !== P.CASSA); render(); },
  anaAzzera: () => { Object.assign(ana(C()), { cat: [], chi: [] }); render(); },
  ripeti: (el) => { // la stessa spesa, con la data di oggi
    const c = C(), m = c.mov.find(x => x.id === el.dataset.id); if (fermo(c)) return chiusoAvviso(); if (!m || !pronto(c, () => A.ripeti(el))) return;
    const ci = (id) => P.persone(c).some(p => p.id === id), era = m.div === 'importi' ? Object.keys(P.quoteDi(m)) : m.per, per = era.filter(ci), tutti = per.length === era.length, quote = {}; if (tutti && m.div === 'importi') for (const k in m.quote) quote[k] = P.fmt(m.quote[k]);
    apri(nuovoMovDraft(c, { imp: P.fmt(m.imp), val: m.val || undefined, ...(ci(m.da) || (m.da === P.CASSA && P.haCassa(c)) ? { da: m.da } : {}), desc: m.desc, div: tutti ? m.div || 'uguale' : 'uguale', ...(per.length ? { per } : {}), quote, pesi: tutti ? { ...m.pesi } : {}, cat: m.cat, ...cpCome(m.cp, m.data || oggi()) }));
  },
  estratto: (el) => apri({ t: 'estratto', id: el.dataset.id }),
  menuC: (el) => apri({ t: 'menuC', id: el.dataset.id }),
  contoMenu: () => apri({ t: 'conto', np: '' }),
  registro: () => apri({ t: 'registro' }),
  eliminati: () => apri({ t: 'eliminati' }),
  condividi: () => apri({ t: 'condividi' }),
  qr: () => apri({ t: 'qr', m: 'p' }),
  qrTipo: (el) => { top().m = el.dataset.v; renderFoglio(); },
  online: async () => { const f = top(), c = C(); f.corre = true; renderFoglio(); await mettiOnline(c); f.corre = false; if (top() === f) renderFoglio(); },
  rimetti: async () => { if (await mettiOnline(C())) toast('Di nuovo online: i link sono gli stessi'); render(); },
  riprova: () => { const g = giro(C().id); g.poi = 0; sincro(C().id, true).then(ok => { if (!ok) toast(S.rete[C()?.id]?.st ? 'Ancora niente: riprova più tardi' : NOPE.rete); }); },

  nuovoConto: () => apri({ t: 'nuovo', nome: '', icona: 'conto', val: '€', altra: '', pers: [], np: '', cassa: false, quota: '', quote: {}, focus: '[data-k=nome]' }),
  modo: () => { const f = top(); f.cassa = !f.cassa; f.toccato = true; renderFoglio(); },
  esempio: (el) => { const c = el.dataset.v === 'casa' ? P.esempioCasa(oggi()) : P.esempio(oggi(), ieri(), el.dataset.v === 'cassa'); creato(c, c.persone[0].id); salva(); render(); },
  valuta: (el) => { top().val = el.dataset.v; renderFoglio(); if (el.dataset.v === 'altra') $('[data-k=altra]')?.focus(); },
  addP: () => {
    const f = top(), n = (f.np || '').trim();
    if (!n) return $('[data-k=np]')?.focus();
    if (f.pers.some(x => x.nome.toLowerCase() === n.toLowerCase())) return toast('Nome già presente');
    if (P.vietato(n)) return toast(noNome(n));
    f.pers.push({ id: P.uid(), nome: n }); f.np = ''; f.toccato = true; renderFoglio(); $('[data-k=np]')?.focus();
  },
  togliP: (el) => { top().pers.splice(+el.dataset.i, 1); renderFoglio(); },
  creaConto: () => {
    const f = top(), n = f.pers.length;
    if ((f.np || '').trim()) { A.addP(); if (f.pers.length === n) return; }
    const nome = (f.nome || '').trim(), val = f.val === 'altra' ? P.sigla(f.altra) : f.val;
    if (!nome) return toast('Manca il nome');
    if (f.pers.length < 2) return toast('Servono almeno due persone');
    if (!val) return toast('Manca la valuta');
    const q = f.cassa ? quoteScritte(f, f.pers) : {}; if (!q) return toast('Una quota non è valida');
    const c = P.nuovoConto(nome, val, f.pers);
    if (icoOk(f.icona) !== 'conto') { c.icona = f.icona; c.uf.icona = c.creato; }
    creato(c, c.persone[0].id); if (f.cassa) return accendiCassa(c, q, []);
    salva(); render();
  },
  apriLink: () => apri({ t: 'apriLink', txt: '', focus: '[data-k=txt]' }),
  incolla: async () => { const f = top(); try { f.txt = await navigator.clipboard.readText(); } catch { return $('[data-k=txt]')?.focus(); } if (top() !== f) return; if (cercaLink(f.txt.trim())) A.apriTesto(); else renderFoglio(); },
  apriTesto: () => { const m = cercaLink((top().txt || '').trim()); if (m) apriLink(m); else toast('Non trovo un link di romana'); },

  nuovoMov: () => { const c = C(); if (fermo(c)) return chiusoAvviso(); if (pronto(c, () => A.nuovoMov())) apri(nuovoMovDraft(c)); },
  versaCassa: () => { // gesto rapido: un versamento da me alla Cassa
    const c = C(); if (fermo(c)) return chiusoAvviso();
    if (!pronto(c, () => A.versaCassa())) return;
    if (top()?.t === 'estratto') U.fogli.pop();
    apri(nuovoMovDraft(c, { tipo: 'versa', da: (io(c) || P.persone(c)[0]).id, per: [P.CASSA] }));
  },
  mov: (el) => {
    const c = C(), m = c.mov.find(x => x.id === el.dataset.id);
    if (fermo(c)) return m.pr ? apri({ t: 'origine', id: m.id }) : m.foto ? apriFoto(m.foto) : chiusoAvviso(); // chiuso o senza proposte: restano da leggere provenienza e foto
    if (!pronto(c, () => A.mov(el))) return;
    const quote = {}; for (const k in m.quote || {}) quote[k] = P.fmt(m.quote[k]);
    apri({ t: 'mov', id: m.id, orig: copiaDi(m), tipo: m.tipo, imp: P.fmt(m.imp), val: m.val || undefined, da: m.da, desc: m.desc || '', data: m.data || oggi(), div: m.div || 'uguale', per: m.div === 'importi' ? Object.keys(m.quote) : [...(m.per || [])], quote, pesi: { ...m.pesi }, cat: m.cat, ...(m.cp && { cp: { ...m.cp }, cpMio: true }), foto: m.foto || undefined });
  },
  scegliFoto: () => {
    const f = top(), i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = async () => {
      if (!i.files[0]) return; f.corre = true; f.toccato = true; if (top() === f) renderFoglio();
      try { f.fotoB = await riduci(i.files[0]); f.fotoId = await codiceFoto(C().id, f.fotoB); } catch { toast('Questa immagine non si legge'); }
      f.corre = false; if (top() === f) { renderFoglio(); if (!document.activeElement?.matches('input,textarea')) $('[data-a=vediFoto]')?.focus({ preventScroll: true }); }
    };
    i.click();
  },
  togliFoto: () => { const f = top(); f.foto = f.fotoB = undefined; f.toccato = true; renderFoglio(); $('[data-a=scegliFoto]')?.focus({ preventScroll: true }); },
  vediFoto: (el) => { const f = top(); f.fotoB && !el.dataset.id ? apri({ t: 'foto', src: mostra(f.fotoB) }) : apriFoto(el.dataset.id || f.foto); },
  riprovaFoto: () => { const f = top(); U.fogli.pop(); apriFoto(f.id); },
  duplica: () => { const f = top(), { tipo, imp, val, x, da, desc, div, per, quote, pesi, cat } = f; U.fogli.pop(); apri(nuovoMovDraft(C(), { tipo, imp, val, x, da, desc, div, per, quote, pesi, cat, ...cpCome(f.cp, f.data) })); },
  tipoMov: (el) => {
    const f = top(), c = C(), cs = P.haCassa(c); if (f.tipo === el.dataset.v) return;
    f.tipo = el.dataset.v; f.div = 'uguale'; f.quote = {}; f.pesi = {}; f.cats = false;
    f.per = f.tipo === 'versa' ? (cs ? [P.CASSA] : []) : P.persone(c).map(p => p.id);
    if (cs) f.da = f.tipo === 'versa' ? (io(c) || P.persone(c)[0]).id : P.CASSA; // con la Cassa: si versa in cassa, si spende dalla cassa
    renderFoglio();
  },
  // valuta del movimento
  vals: () => { const f = top(); f.vals = !f.vals; f.altOn = false; renderFoglio(); },
  setVal: (el) => usaValuta(el.dataset.v),
  altraVal: () => { top().altOn = true; renderFoglio(); $('[data-k=altra]')?.focus(); },
  addVal: () => { const v = P.sigla(top().altra); if (!v) return $('[data-k=altra]')?.focus(); usaValuta(v); },
  cambio: (el) => {
    const c = C(), v = el.dataset.v, bozza = el.dataset.n === 'bozza'; if (!bozza && c.stato === 'chiuso') return chiusoAvviso();
    const x = P.cambioDi(c, v); apri({ t: 'cambio', v, bozza, x: x ? P.fmtCambio(x) : '', focus: '[data-k=x]' }); const f = top();
    if (x) leggiBCE().then(() => { if (top() === f) aggiornaCambio(); }); else proponiBCE(f, v);
  },
  usaBCE: () => { const f = top(); f.x = f.bce = daBCE(C(), f.v); f.bceData = S.bce.data; const k = $('[data-k=x]'); k.value = f.x; k.focus({ preventScroll: true }); aggiornaCambio(); },
  salvaCambio: () => {
    const f = top(), c = C(), x = P.parseCambio(f.x), era = P.cambioDi(c, f.v);
    if (!x) { $('[data-k=x]')?.focus(); return toast(NOCAMBIO); }
    if (P.movimenti(c).some(m => m.val === f.v && P.troppo(m.imp, x))) return toast('Con questo cambio un importo è troppo alto');
    if (f.bozza) { U.fogli.pop(); const g = top(); (g.cambi = g.cambi || {})[f.v] = x; renderFoglio(); return ($('.prev [data-a=cambio]') || $('#addv'))?.focus({ preventScroll: true }); }
    chiudi(); if (x !== era) cambia(c, (c, t) => P.segnaCambio(c, f.v, x, t), ['camMod', { c: c.valuta, v: f.v, e: era, x }]);
  },
  setDa: (el) => { const f = top(); f.da = el.dataset.id; if (f.tipo === 'versa') f.per = f.per.filter(x => x !== f.da); renderFoglio(); },
  togP: (el) => {
    const f = top(), id = el.dataset.id, ord = [P.CASSA, ...P.persone(conAttese(C(), f)).map(p => p.id)];
    f.per = f.per.includes(id) ? f.per.filter(x => x !== id) : ord.filter(x => x === id || f.per.includes(x));
    renderFoglio();
  },
  // chi partecipa nomina nella spesa una persona che non c'è: viaggia dentro la proposta
  npMov: () => { top().npOn = true; renderFoglio(); $('[data-k=np]')?.focus(); },
  addPMov: () => {
    const f = top(), c = conAttese(C(), f), n = (f.np || '').trim(); if (!n) return $('[data-k=np]')?.focus();
    const no = nomeNo(c, n); if (no) return toast(no);
    const id = P.uid(); f.nuove = [...(f.nuove || []), { id, nome: n }]; f.per = [...f.per, id]; f.np = ''; f.npOn = false; f.toccato = true; renderFoglio();
  },
  tutti: () => { const f = top(), pers = P.persone(conAttese(C(), f)).map(p => p.id); f.per = f.per.length === pers.length ? [] : pers; renderFoglio(); },
  div: (el) => { top().div = el.dataset.v; renderFoglio(); },
  peso: (el) => { const f = top(), id = el.dataset.id; f.pesi[id] = Math.min(9999, Math.max(1, (f.pesi[id] || 1) + +el.dataset.v)); renderFoglio(); },
  cats: () => { const f = top(); f.cats = !f.cats; renderFoglio(); },
  setCat: (el) => { const f = top(); f.cat = el.dataset.v || undefined; f.cats = false; renderFoglio(); $('.cosa .ico')?.focus({ preventScroll: true }); },
  salvaMov: () => {
    if (top().altOn && P.sigla(top().altra)) return A.addVal(); // la valuta scritta a mano vale anche senza toccare la spunta
    const f = top(), c = C(), imp = P.parseImporto(f.imp), div = f.per.length > 1 ? f.div : 'uguale'; if (fermo(c)) return nelFrattempo(c, () => A.salvaMov()); // può essere stato chiuso mentre si scriveva
    if (!imp || imp <= 0) { $('[data-k=imp]')?.focus(); return toast('Importo non valido'); }
    const noto = f.val ? P.cambioDi(c, f.val) : 1, x = noto || P.parseCambio(f.x);
    if (!x) { $('[data-k=x]')?.focus(); return toast((f.x || '').trim() ? NOCAMBIO : 'Manca il cambio'); }
    if (P.troppo(imp, x)) return toast('Importo troppo alto');
    if (!f.da) return toast('Manca chi paga');
    if (!f.per.length) return toast(f.tipo === 'versa' ? 'Manca a chi' : 'Manca tra chi dividere');
    let quote = null, pesi;
    if (div === 'importi') {
      quote = {}; let s = 0;
      for (const id of f.per) { const q = P.parseImporto(f.quote[id] || '0'); if (isNaN(q)) return toast('Una parte non è valida'); quote[id] = q; s += q; }
      if (s !== imp) return toast('Le parti non tornano con l\'importo');
    }
    if (div === 'quote') { pesi = {}; f.per.forEach(id => { pesi[id] = f.pesi[id] || 1; }); }
    const campi = { tipo: f.tipo, imp, val: f.val, da: f.da, desc: (f.desc || '').trim(), data: f.data || oggi(), div, per: [...f.per], quote, pesi, cat: f.tipo === 'versa' ? undefined : f.cat };
    if (f.tipo !== 'versa' && f.cp && !(f.cp.n === 1 && f.cp.da === campi.data.slice(0, 7))) { if (!P.cpOk(f.cp)) return toast('I mesi coperti non sono validi'); campi.cp = { ...f.cp }; } else campi.cp = undefined;
    if (f.corre) return toast('Preparo la foto');
    const nuovaF = f.tipo !== 'versa' && f.fotoB ? { id: f.fotoId, conto: c.id, dati: f.fotoB } : null; campi.foto = nuovaF ? nuovaF.id : f.tipo === 'versa' ? undefined : f.foto;
    const m = f.id && c.mov.find(x => x.id === f.id); if (m && f.orig) soloMiei(f.orig, campi, m);
    const toccaF = m && (campi.foto || '') !== (m.foto || ''), soloF = toccaF && !m.del && !P.differenze(c, { ...m, foto: 0 }, { ...m, ...campi, foto: 0 }); // cambiata solo la foto: il resto del movimento tiene la sua ora
    const dif = m ? P.differenzeV(c, m, { ...m, ...campi }) : [], rip = !ro(c) && !regolaDi(c, m) && +f.rip || 0, rr = m && regolaDi(c, m), via = m?.del; // eliminato da altri mentre si scriveva: salvandolo torna
    if (via && ro(c)) return toast('Nel frattempo è stato eliminato');
    chiudi(); if (m && !dif.length && !via && !rip) return;
    if (nuovaF) { giroF(c.id).da = true; Archivio.metti(nuovaF).then(ok => { if (!ok) toast(S.rete[c.id] ? 'Poco spazio sul telefono: tieni aperta l\'app finché la foto è online' : 'Poco spazio sul telefono: la foto si perde chiudendo l\'app'); }); }
    const { foto: _f, ...senzaF } = campi; // chi partecipa manda la foto solo se l'ha toccata
    if (ro(c)) return proponi(c, [portando(c, { ...(m ? { tipo: 'modifica', rif: m.id, mov: { ...senzaF, val: campi.val || null, pesi: campi.pesi || null, cat: campi.cat || null, ...((campi.cp || m.cp) && { cp: campi.cp || null }), ...(toccaF && { foto: campi.foto || null }) } } : { tipo: 'nuova', mov: { id: f.nid, ...campi } }), ...(campi.val && campi.val === f.val && { cambio: { v: f.val, x } }) }, attese(c, f))]);
    const con = noto ? {} : { x: { c: c.valuta, v: f.val, x } };
    if (!m || dif.length || via) cambia(c, (c, t) => { if (!noto) P.segnaCambio(c, f.val, x, t); if (m) Object.assign(m, campi, !soloF && { u: t }, toccaF && { fu: t }, via && { del: false }); else c.mov.push(firma(c, { id: f.nid, c: t, u: t, ...campi, ...(campi.foto && { fu: t }) })); },
      via ? ['rip', { m: P.istanza(c, campi) }] : m ? ['mod', { s: m.tipo === 'versa' ? 1 : 0, d: m.desc || '', dif, ...con }] : ['agg', { m: P.istanza(c, campi), ...con }]);
    const x1 = c.mov.find(x => x.id === (m ? m.id : f.nid));
    if (rip) { cambia(c, (c, t) => { const r = P.regolaDa(x1, rip, oggi(), t); if (io(c)) r.aut = io(c).id; (c.ric = c.ric || []).push(r); x1.rc = r.id; x1.u = t; }, ['ric', { m: P.istanza(c, x1), o: rip }]); const d = P.prossima(c, P.regole(c).find(r => r.id === x1.rc), oggi()); toast(`Si ripete da sola: la prossima il ${P.dataIt(d)}`); soleQui(); }
    else if (rr && !c.mov.some(y => y.rc === rr.id && !y.del && y.data > x1.data)) { // corretta l'ultima di una serie: può valere anche per le prossime
      const difR = (r, x) => P.differenzeV(c, { ...r.m, data: x.data, cp: r.cp && { da: P.piuM(x.data.slice(0, 8) + '01', r.cp.s).slice(0, 7), n: r.cp.n } }, { ...x, foto: '' });
      if (difR(rr, x1).length) toast('Salvato solo qui', 'Anche le prossime', () => { // al tocco si riprendono dal conto: nel frattempo può essere arrivato qualcosa
        const r = P.regole(c).find(z => z.id === rr.id), x = c.mov.find(z => z.id === x1.id && !z.del); if (!r || !x) return toast('Nel frattempo è stata tolta'); if (c.stato === 'chiuso') return chiusoAvviso(); const di = difR(r, x); if (!di.length) return;
        cambia(c, (c, t) => { P.inserisci(c, oggi()); const n = P.regolaDa(x, r.ogni, oggi(), t); r.m = n.m; if (n.cp) r.cp = n.cp; else delete r.cp; r.u = t; }, ['ricMod', { d: r.m.desc || '', dif: di }]); });
    }
  },
  elimMov: () => {
    const f = top(), c = C(), m = c.mov.find(x => x.id === f.id); if (fermo(c)) return chiusoAvviso();
    chiudi(); if (m.del) return toast('Già eliminato');
    if (ro(c)) return proponi(c, [{ tipo: 'elimina', rif: m.id }]);
    cambia(c, (c, t) => { m.del = true; m.u = t; }, ['eli', { m: P.istanza(c, m) }]);
    const rr = regolaDi(c, m); toast(rr && !rr.ferma ? 'Eliminata: le prossime entrano lo stesso' : 'Eliminato', 'Annulla', () => ripristina(c, m.id));
  },
  cpVai: (el) => { const f = top(), n = +el.dataset.v; if (f.t === 'regola' || !f.cpMio) f.cpS += n; if (f.t === 'mov' && f.cpMio) f.cp.da = P.piuM(f.cp.da + '-01', n).slice(0, 7); else cpSegui(f); f.toccato = true; renderFoglio(); },
  // ricorrenti: la regola dice quando e quanto, il resto viene dalla spesa da cui è nata
  ricorrenti: () => apri({ t: 'ricorrenti' }),
  regola: (el) => { const c = C(), r = P.regole(c).find(x => x.id === el.dataset.id); if (!r) return; if (ro(c)) return toast('Le ricorrenti le cambia chi ha il link di modifica'); if (c.stato === 'chiuso') return chiusoAvviso(); const d = P.prossima(c, r, oggi()); apri(cpSegui({ t: 'regola', id: r.id, imp: P.fmt(r.m.imp), ogni: r.ogni, data: d, era: d, ...(r.cp && { cp: { n: r.cp.n }, cpS: r.cp.s }) })); },
  salvaRegola: () => {
    const f = top(), c = C(), r = P.regole(c).find(x => x.id === f.id); if (!r) { chiudi(); return toast('Nel frattempo è stata tolta'); } if (c.stato === 'chiuso') return chiusoAvviso();
    const imp = P.parseImporto(f.imp), d = f.data || '', dif = [], cp = f.cp && r.m.tipo !== 'versa' ? { n: f.cp.n, s: f.cpS } : undefined;
    if (!imp || imp <= 0) { $('[data-k=imp]')?.focus(); return toast('Importo non valido'); } if (P.troppo(imp, P.cambioDi(c, r.m.val))) return toast('Importo troppo alto');
    if (d !== f.era && (d < oggi() || d >= '2200')) return toast('La prossima data è da oggi in poi'); const gia = d !== f.era && c.mov.find(m => m.id === P.idRic(r, d)); if (gia) return toast(gia.del ? 'Quella di quel mese è stata eliminata: scegline un altro' : 'In quel mese c\'è già: scegline un altro');
    if (imp !== r.m.imp) dif.push({ k: 'imp', a: r.m.imp, b: imp, val: r.m.val || c.valuta }); if (f.ogni !== r.ogni) dif.push({ k: 'ogni', a: r.ogni, b: f.ogni }); if (d !== f.era) dif.push({ k: 'dal', a: f.era, b: d });
    if ((r.cp?.n || 0) !== (cp?.n || 0)) dif.push({ k: 'cpn', a: r.cp?.n || 0, b: cp?.n || 0 }); else if (cp && cp.s !== r.cp.s) dif.push({ k: 'cps' });
    chiudi(); if (!dif.length) return;
    cambia(c, (c, t) => { P.inserisci(c, oggi()); r.m.imp = imp; if (f.ogni !== r.ogni || d !== f.era) { r.dal = d; if (d !== f.era) r.g = +d.slice(8); r.ogni = f.ogni; } if (cp) r.cp = cp; else delete r.cp; r.u = t; }, ['ricMod', { d: r.m.desc || '', dif }]); toast('Vale dalle prossime'); soleQui();
  },
  fermaRegola: () => { const f = top(), c = C(), r = P.regole(c).find(x => x.id === f.id); if (!r) return chiudi(); if (c.stato === 'chiuso') return chiusoAvviso(); const su = !!r.ferma, d = P.prossima(c, r, oggi()); chiudi(); cambia(c, (c, t) => { P.inserisci(c, oggi()); if (su) { delete r.ferma; r.dal = d || r.dal; } else r.ferma = true; r.u = t; }, [su ? 'ricVa' : 'ricFerma', { d: r.m.desc || '' }]); toast(su ? `Ripresa: la prossima il ${P.dataIt(d)}` : 'Sospesa: non entra più da sola'); soleQui(); }, // quelle saltate non si recuperano
  togliRegola: () => { const f = top(), c = C(), r = P.regole(c).find(x => x.id === f.id); if (!r) return chiudi(); if (c.stato === 'chiuso') return chiusoAvviso(); chiudi(); cambia(c, (c, t) => { P.inserisci(c, oggi()); r.del = true; r.u = t; }, ['ricVia', { d: r.m.desc || '' }]); toast('Non si ripete più', 'Annulla', () => { const x = (c.ric || []).find(z => z.id === r.id); if (x?.del) cambia(c, (c, t) => { delete x.del; x.u = t; }, ['ricVa', { d: x.m.desc || '' }]); }); }, // prima di cambiare una regola entra quello che era già scaduto
  origine: (el) => apri({ t: 'origine', id: el.dataset.id }),
  ripristinaMov: (el) => { if (C().stato === 'chiuso') return chiusoAvviso(); ripristina(C(), el.dataset.id); toast('Ripristinato'); },

  veloce: () => { const f = top(); if (fermo(C())) return chiusoAvviso(); if (!pronto(C(), () => A.veloce())) return; if (f && f.t === 'mov' && !f.id) U.fogli.pop(); apri({ t: 'veloce', txt: '', focus: '[data-k=txt]' }); },
  mic: () => {
    if (rec) { rec.stop(); return; }
    const f = top();
    try {
      rec = new SR(); rec.lang = 'it-IT'; rec.continuous = true; rec.interimResults = false;
      rec.onresult = (e) => {
        let t = ''; for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) t += e.results[i][0].transcript;
        if (!t.trim()) return;
        f.txt = (f.txt ? f.txt.replace(/\s*$/, '') + '\n' : '') + t.trim(); f.toccato = true;
        if (top() === f) { $('[data-k=txt]').value = f.txt; aggiornaPrev(); }
      };
      rec.onerror = (e) => { if (e.error !== 'aborted' && e.error !== 'no-speech') toast('Dettatura non disponibile'); };
      rec.onend = () => { rec = null; if (top() === f) renderFoglio(); };
      rec.start(); renderFoglio();
    } catch { rec = null; toast('Dettatura non disponibile'); }
  },
  addNome: (el) => {
    const c = C(), f = top(), n = el.dataset.n.trim(); if (!ro(c)) return aggiungiPersona(c, n);
    const no = nomeNo(c, n); if (no) return toast(no); // chi partecipa: la persona viaggia dentro le proposte che la nominano
    f.nuove = [...(f.nuove || []), attese(c).find(x => P.chiaveNome(x.nome) === P.chiaveNome(n)) || { id: P.uid(), nome: n }]; renderFoglio();
  },
  aggiungiVeloce: () => {
    const c = C(), ok = ultimoPrev.filter(a => !a.err), pn = top().nuove || [], cambi = top().cambi || {}, resto = ultimoPrev.filter(a => a.err).map(a => a.src).join('\n');
    if (!ok.length) return;
    const nuovi = [...new Set(ok.map(a => a.val).filter(v => v && !P.cambioDi(c, v)))].map(v => ({ v, x: cambi[v] || cambioNoto(c, v) })), porta = (a) => a.val && { cambio: { v: a.val, x: P.cambioDi(c, a.val) || nuovi.find(k => k.v === a.val).x } };
    if (resto) top().txt = resto; else chiudiTutti(); // quello che non è entrato resta nel foglio, da sistemare
    const nuovo = (a, t) => ({ id: P.uid(), c: t, u: t, tipo: a.tipo, imp: a.imp, val: a.val, da: a.da, desc: a.desc || '', data: oggi(), div: 'uguale', per: a.per, quote: null });
    if (ro(c)) return proponi(c, ok.map(a => portando(c, { tipo: 'nuova', mov: nuovo(a, 0), ...porta(a) }, pn)));
    nuovi.forEach(({ v, x }) => { const t = tempo(c); P.segnaCambio(c, v, x, t); segnaVoce(c, t, ['cam', { c: c.valuta, v, x }]); });
    ok.forEach(a => {
      const t = tempo(c), m = firma(c, nuovo(a, t));
      c.mov.push(m); segnaVoce(c, t, ['agg', { m: P.istanza(c, m) }]);
    });
    salva(); render(); toast(ok.length === 1 ? 'Aggiunto 1 movimento' : `Aggiunti ${ok.length} movimenti`);
  },
  prompt: () => apri({ t: 'prompt', txt: P.prompt(C(), (top()?.txt || '').trim()) }),
  claude: () => window.open('https://claude.ai/new?q=' + encodeURIComponent(top().txt), '_blank', 'noopener'),

  // persona arrivata a conto avviato
  ingTog: (el) => { const f = top(), id = el.dataset.id; f.sel = f.sel.includes(id) ? f.sel.filter(x => x !== id) : [...f.sel, id]; renderFoglio(); },
  ingTutte: () => { const f = top(), L = (f.t === 'accendi' ? P.passabili(C()) : P.entrabili(C(), f.id)).map(m => m.id); f.sel = f.sel.length === L.length ? [] : L; renderFoglio(); },
  ingOk: () => {
    const f = top(), c = C(), nome = P.nomeDi(c, f.id), n = f.sel.length; if (!n) return;
    const L = c.mov.filter(m => f.sel.includes(m.id)).map(m => m.desc || '').slice(0, 6), quante = n === 1 ? '1 spesa' : n + ' spese';
    let prima; chiudi();
    cambia(c, (c, t) => { prima = P.entra(c, f.id, f.sel, t); }, ['entra', { chi: nome, n, L }]);
    toast(`${nome} entra in ${quante}`, 'Annulla', () => cambia(c, (c, t) => P.esci(c, prima, t), ['esce', { chi: nome, n }]));
  },

  // pareggio
  segna: (el) => {
    const c = C(), p = pagCon(c, el), q = p && P.segnato(c, p); if (!p || c.stato !== 'chiuso') return;
    if (q) return decidiPagato(c, q, true);
    cambia(c, (c, t) => { firma(c, P.spunta(c, p, t, oggi())); U.festa = !P.pagamenti(c).length; }, ['sp', { m: P.istanza(c, { tipo: 'versa', da: p.da, per: [p.a], imp: p.imp }) }]);
  },
  hoPagato: (el) => { // chi partecipa lo segna, chi ha il link di modifica lo conferma
    const c = C(); if (!propone(c)) return chiusoAvviso(); if (!pronto(c, () => A.hoPagato(el))) return;
    const p = pagCon(c, el); if (!p || P.segnato(c, p)) return;
    proponi(c, [P.pagato(c, p, tempo(c), oggi())]); toast('Segnato: ora lo conferma chi modifica');
    const q = P.segnato(c, p); if (q) $(`main [data-a=proposta][data-id="${CSS.escape(q.id)}"]`)?.focus({ preventScroll: true });
  },
  annullaSegna: (el) => {
    const c = C(), m = c.mov.find(x => x.id === el.dataset.id);
    cambia(c, (c, t) => { m.del = true; m.u = t; }, ['spNo', { m: P.istanza(c, m) }]);
  },
  chiudiMovimenti: () => {
    const n = P.daRifiutare(C()).length;
    apri({ t: 'conferma', tit: 'Chiudi i movimenti', testo: 'Potrai spuntare i pagamenti fatti. Puoi riaprire quando vuoi.' + (n ? ` Rifiuti anche ${n === 1 ? '1 proposta' : n + ' proposte'} in sospeso.` : ''), ok: 'Chiudi', azione: () => {
      const c = C(), n = P.daRifiutare(c).length;
      cambia(c, (c, t) => { P.rifiutaTutte(c, io(c)?.id, t); c.stato = 'chiuso'; c.uf.stato = t; }, ['chiu', { n }]);
    } });
  },
  riapri: () => cambia(C(), (c, t) => { c.stato = 'aperto'; c.uf.stato = t; }, ['apr']),

  // conto
  icone: () => { const f = top(); f.icone = !f.icone; renderFoglio(); },
  iconaConto: (el) => {
    const f = top(), v = el.dataset.v; f.icone = false;
    if (f.t === 'nuovo') { f.icona = v; f.toccato = true; renderFoglio(); }
    else { const c = f.t === 'menuC' ? S.conti[f.id] : C(); if (icoOk(c.icona) !== v) cambia(c, (c, t) => { c.icona = v; c.uf.icona = t; }, ['ico']); else renderFoglio(); }
    $('.cosa .ico')?.focus({ preventScroll: true });
  },
  delP: (el) => {
    const c = C(), p = c.persone.find(x => x.id === el.dataset.id);
    if (P.persone(c).length < 3) return toast('Servono almeno due persone');
    cambia(c, (c, t) => { p.del = true; p.u = t; }, ['via', { chi: p.nome }]);
  },
  addPConto: () => { const f = top(), n = (f.np || '').trim(); if (!n) return $('[data-k=np]')?.focus(); if (aggiungiPersona(C(), n, () => { f.np = ''; f.toccato = false; })) $('[data-k=np]')?.focus(); },
  nonCiSono: () => { top().npOn = true; renderFoglio(); $('[data-k=np]')?.focus(); },
  sonoIo: () => { // chi arriva dal link e non è fra i nomi: entra, o si propone, e da lì firma con il suo
    const f = top(), c = C(), n = (f.np || '').trim(); if (!n) return $('[data-k=np]')?.focus();
    const no = nomeNo(conAttese(c), n); if (no) return toast(no);
    const id = P.uid(); S.me[c.id] = id; chiudi();
    if (ro(c)) { proponi(c, [{ tipo: 'persona', per: { id, nome: n }, da: id }]); f.poi?.(); }
    else { cambia(c, (c, t) => c.persone.push({ id, nome: n, u: t }), ['per', { chi: n }]); if (P.entrabili(c, id).length) apri({ t: 'ingresso', id, sel: [] }); }
  },
  me: (el) => { const f = top(); S.me[C().id] = el.dataset.id; salva(); if (el.dataset.chiudi) chiudi(); render(); if (el.dataset.chiudi) f.poi?.(); },
  // proposte e link: cosa può entrare in questo telefono
  togProp: () => { const c = C(), su = !!c.noprop; cambia(c, (c, t) => { if (su) delete c.noprop; else c.noprop = true; c.uf.noprop = t; }, ['prop', { on: su ? 1 : 0 }]); },
  rinnova: (el) => { const tutti = el.dataset.v === 'm', id = C().id; apri({ t: 'conferma', tit: 'Rinnova i link', testo: (tutti ? 'I due link di adesso smettono di funzionare, anche per chi modifica.' : 'Il link "partecipa" di adesso smette di funzionare.') + ' Chi resta fuori tiene la copia che ha, ma non si aggiorna più.', ok: 'Rinnova', azione: async () => {
    toast('Un momento'); if (!await rinnovaLink(id, tutti)) return; if (C()?.id !== id) return; chiudiTutti(); render(); A.condividi(); toast(tutti ? 'Link rinnovati: manda quelli nuovi' : 'Link rinnovato: manda quello nuovo');
  } }); },
  togliOnline: () => { const c = C(); apri({ t: 'conferma', tit: 'Togli dall\'online', testo: `"${c.nome}" si toglie dall'online per tutti e i link smettono di funzionare. Ogni telefono tiene la copia che ha; le foto restano solo a chi le ha aperte. Chi ha il link di modifica può rimetterlo online, con gli stessi link.`, ok: 'Togli', neg: true, azione: () => togliOnline(c.id) }); },
  accetta: () => { const f = top(), r = prepara(f.inc); chiudi(); concludi(r, f.d); }, // si ricalcola: nel frattempo la copia può essere cambiata

  // vista dell'elenco
  vedi: () => apri({ t: 'vedi' }),
  vista: (el) => { const v = vista(C()), { n, v: x } = el.dataset; v[n] = x; if (n === 'ord' && x !== 'data' && v.per === 'giorno') v.per = 'niente'; if (n === 'per' && x === 'giorno') v.ord = 'data'; metti(v); render(); }, // un ordine diverso dalla data vuole un elenco unico
  azzera: () => { delete S.vista[C().id]; if (top()) top().cerca = ''; salva(); render(); },
  gruppo: (el) => { const k = el.dataset.id; U.giu[k] = !U.giu[k]; render(); },
  altri: (el) => { U.tutti[el.dataset.id] = true; render(); },

  // Cassa: si accende quando si vuole, si spegne solo se non ha movimenti
  togCassa: () => {
    const c = C(), p = c.persone.find(x => x.id === P.CASSA);
    if (c.stato === 'chiuso') return chiusoAvviso();
    if (P.haCassa(c)) { if (P.usata(c, P.CASSA)) return toast('La Cassa ha dei movimenti: resta accesa'); return cambia(c, (c, t) => { p.del = true; p.u = t; }, ['casNo']); }
    const x = P.persone(c).find(x => P.vietato(x.nome)); if (x) return toast(`Rinomina prima la persona che si chiama ${x.nome}`);
    apri({ t: 'accendi', quota: '', quote: {}, sel: [] });
  },
  accendi: () => {
    const f = top(), c = C(), q = quoteScritte(f, P.persone(c)); if (!q) return toast('Una quota non è valida');
    chiudi(); accendiCassa(c, q, f.sel);
  },
  tiene: (el) => {
    const c = C(), v = c.tiene === el.dataset.id ? null : el.dataset.id;
    cambia(c, (c, t) => { if (v) c.tiene = v; else delete c.tiene; c.uf.tiene = t; }, ['tiene', { chi: v ? P.nomeDi(c, v) : '' }]);
  },

  // proposte
  proposta: (el) => apri({ t: 'proposta', id: el.dataset.id, nota: '' }),
  rifiutaTutte: () => { const n = P.daRifiutare(C()).length; apri({ t: 'conferma', tit: 'Rifiuta tutte', testo: `Rifiuti ${n === 1 ? '1 proposta' : n + ' proposte'} in attesa. I conti non cambiano. Se non sai chi le manda, spegni le proposte o rinnova il link "partecipa" dal conto.`, ok: 'Rifiuta', neg: true, azione: () => { const c = C(), n = P.daRifiutare(c).length; if (n) cambia(c, (c, t) => P.rifiutaTutte(c, io(c)?.id, t, P.FISSI.insieme), ['pTutte', { n }]); } }); },
  approva: () => decidiProp(true),
  rifiuta: () => decidiProp(false),
  togliProp: (el) => { // chi l'ha fatta ritira una proposta in attesa, o toglie dalla vista una rifiutata
    const c = C(), f = top(), p = (c.prop || []).find(x => x.id === (el.dataset.id || f.id)), era = p?.stato;
    if (f?.t === 'proposta') chiudi(); if (!p || era === 'ok') return toast('Nel frattempo è stata approvata');
    p.del = true; p.u = tempo(c); miaProp(c, p.id); salva(); render(); toast(era === 'attesa' ? 'Proposta ritirata' : 'Tolta');
  },
  avvisi: () => { // aprendo l'elenco gli avvisi risultano letti; il punto resta su quelli nuovi finché il foglio è aperto
    const c = C(), nuovi = nonLetti(c).map(x => x.k);
    letti(c); salva(); apri({ t: 'avvisi', nuovi }); render();
  },
  arr: (el) => { const v = +el.dataset.v; if (C().arr !== v) cambia(C(), (c, t) => { c.arr = v; c.uf.arr = t; }, ['arr', { a: v }]); },
  // chi non può più modificare il conto riparte da una copia sua, con un codice nuovo
  copiaConto: () => { const c0 = C(); apri({ t: 'conferma', tit: 'Copia in un conto nuovo', testo: 'Nasce un conto a parte, solo tuo, dove puoi modificare tutto e dare link nuovi. L\'originale resta com\'è e i due conti non si aggiornano a vicenda. Foto e proposte in attesa non si copiano.', ok: 'Copia', azione: () => {
    const c = copiaDi(c0), t = ora(); c.id = P.uid(); c.nome = c.nome.slice(0, 52) + ' (copia)'; c.creato = t; c.uf = { ...c.uf, nome: t }; for (const k of ['prop', 'noprop']) delete c[k]; for (const m of c.mov) { delete m.foto; delete m.fu; }
    S.conti[c.id] = c; if (S.me[c0.id] && P.persone(c).some(p => p.id === S.me[c0.id])) S.me[c.id] = S.me[c0.id]; segnaVoce(c, tempo(c), ['copia', { d: c0.nome }]); chiudiTutti(); mostraConto(c.id); chiediSpazio(); toast('Copia creata: ora puoi modificarla'); if (!io(c)) apri({ t: 'chiSei' });
  } }); },
  hoSalvato: () => { S.salvi[C().id] = ora(); salva(); render(); },
  elimConto: (el) => {
    const id = el.dataset.id, nome = S.conti[id].nome;
    apri({ t: 'conferma', tit: 'Elimina conto', testo: `"${nome}" resta nel Cestino per 30 giorni.${!S.rete[id] ? '' : daMandare(id) ? ' Attenzione: le ultime modifiche non sono ancora partite e gli altri non le hanno. Aspetta la rete prima di eliminarlo.' : ' Si toglie solo da questo telefono: per gli altri non cambia nulla.'}${soloQui(S.conti[id]) ? ' Solo da qui si può modificare: salva prima il link di modifica, altrimenti chi partecipa non avrà più nessuno che approva.' : ''}`, ok: 'Elimina', neg: true, azione: () => {
      butta(id); chiudiTutti(); salva(); render();
      toast('Conto eliminato', 'Annulla', () => { riprendi(id); salva(); render(); tuttiSubito(); });
    } });
  },
  ripristinaConto: (el) => { riprendi(el.dataset.id); salva(); render(); toast('Ripristinato'); tuttiSubito(); },
  perSempre: (el) => { const id = el.dataset.id; apri({ t: 'conferma', tit: 'Elimina per sempre', testo: `"${S.cestino[id].c.nome}" ${S.cestino[id].rete && S.cestino[id].rete.st !== 'assente' ? 'sparisce da questo telefono. Online resta per gli altri: lo ritrovi solo con un link.' : 'non si potrà più recuperare.'}`, ok: 'Elimina', neg: true, azione: () => { delete S.cestino[id]; salva(); render(); } }); },

  // condivisione
  link: async (el) => {
    const c = C(), m = el.dataset.m, url = linkDi(S.rete[c.id], m), nuovo = m === 'm' && !S.salvi[c.id];
    const ok = await condividi({ title: 'romana - ' + c.nome, text: `romana - ${c.nome}${m === 'p' ? ' (partecipa)' : ' (modifica)'}`, url }, url);
    if (ok && nuovo && S.conti[c.id]) { S.salvi[c.id] = ora(); salva(); render(false); } // da ora il link di modifica esiste anche fuori da qui
  },
  fileConto: () => { const c = C(); consegna(`romana ${nomeFile(c.nome)}.json`, pacchetto([c]), 'application/json'); }, // una copia a parte: senza i link
  testo: () => apri({ t: 'testo', txt: P.testo(C()) }),
  copiaTesto: () => copia(top().txt),
  condTesto: () => condividi({ text: top().txt }, top().txt),
  csv: () => { const c = C(); consegna(`romana ${nomeFile(c.nome)}.csv`, P.csv(c), 'text/csv'); },

  // impostazioni
  tema: (el) => { S.imp.tema = el.dataset.v; salva(); render(); },
  togImp: (el) => { const k = el.dataset.v; S.imp[k] = !S.imp[k]; salva(); render(); },
  esporta: async () => {
    if (!Object.keys(S.conti).length) return toast('Nessun conto da esportare');
    if (await consegna(`romana backup ${oggi()}.json`, pacchetto(Object.values(S.conti), { me: S.me, rete: Object.fromEntries(Object.entries(S.rete).filter(([id]) => S.conti[id]).map(([id, { cod, kc, km, kp }]) => [id, { cod, kc, km, kp }])) }), 'application/json')) { S.backup = ora(); S.promemoria = 0; for (const id in S.rete) if (S.rete[id].km && S.conti[id]) S.salvi[id] = ora(); salva(); render(); }
  },
  rinvia: () => { S.promemoria = ora() + 14 * GIORNO; salva(); render(); },
  importa: () => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = async () => { if (i.files[0]) importaTesto(await i.files[0].text()); };
    i.click();
  }
};
function ripristina(c, id) {
  const m = c.mov.find(x => x.id === id);
  cambia(c, (c, t) => {
    m.del = false; m.u = t; // se nel frattempo qualcuno è stato tolto, torna anche lui
    c.persone.forEach(p => { if (p.del && P.usata(c, p.id)) { p.del = false; p.u = t; } });
  }, ['rip', { m: P.istanza(c, m) }]);
}
const noNome = (n) => `"${n}" si confonde con la Cassa o con Tutti: scegli un altro nome`;
const nomeNo = (c, n) => P.vietato(n) ? noNome(n) : P.persone(c).some(p => P.chiaveNome(p.nome) === P.chiaveNome(n)) ? 'Nome già presente' : '';
const metti = (v) => { const c = C(); if (diversa(v)) S.vista[c.id] = v; else delete S.vista[c.id]; salva(); };
function accendiCassa(c, q, ids) {
  const tot = Object.values(q).reduce((a, x) => a + x, 0), nomi = c.mov.filter(m => ids.includes(m.id)).map(m => m.desc || ''), n = nomi.length;
  let prima; cambia(c, (c, t) => { prima = P.accendi(c, q, ids, t, oggi(), io(c)?.id); }, ['cas', { i: tot, val: c.valuta, n, L: nomi.slice(0, 6) }]);
  if (n) toast('Cassa accesa', 'Annulla', () => cambia(c, (c, t) => P.spegni(c, prima, t), ['casInd']));
}
function aggiungiPersona(c, n, prima) {
  const no = nomeNo(conAttese(c), n); if (no) { toast(no); return false; }
  const id = P.uid();
  if (ro(c)) { if (!pronto(c, () => aggiungiPersona(c, n))) return false; prima?.(); proponi(c, [{ tipo: 'persona', per: { id, nome: n } }]); return true; } // chi partecipa la propone
  prima?.(); cambia(c, (c, t) => c.persone.push({ id, nome: n, u: t }), ['per', { chi: n }]);
  if (c.stato !== 'chiuso' && P.entrabili(c, id).length) apri({ t: 'ingresso', id, sel: [] }); // chi arriva dopo sceglie se entrare nelle spese già segnate
  return true;
}

// modifiche che si salvano all'uscita dal campo
const CH = {
  rip: (el) => { const f = top(); f.rip = +el.value; f.toccato = true; },
  cpN: (el) => { const f = top(), n = +el.value; if (n) { f.cp = { n }; f.cpS = 1 - n; f.cpMio = false; cpSegui(f); } else { delete f.cp; f.cpMio = false; } f.toccato = true; renderFoglio(); },
  ogni: (el) => { top().ogni = +el.value; },
  anaOrd: (el) => { const v = ana(C()); v.ord = { ...v.ord, [listaDi(v, datiAna(C()))]: el.value }; render(); },
  anaMis: (el) => A.anaMis({ dataset: { v: el.value } }),
  anaDa: (el) => CH.anaData('da', el.value), anaA: (el) => CH.anaData('a', el.value),
  anaData: (k, x) => { if (x < '1970' || x >= '2200') return; const v = ana(C()), a = datiAna(C()); Object.assign(v, { da: a.da, a: a.a, sel: '', passo: '' }); v[k] = x; if (v.da > v.a) v[k === 'da' ? 'a' : 'da'] = x; render(); },
  campo: (el, c, k) => { const v = el.value.trim(); if (!v || v === c[k]) { el.value = c[k]; return; } cambia(c, (c, t) => { c[k] = v; c.uf[k] = t; }, [k === 'valuta' ? 'val' : 'nome', { a: v }]); },
  nomeConto: (el) => CH.campo(el, C(), 'nome'),
  rinomina: (el) => CH.campo(el, S.conti[el.dataset.id], 'nome'),
  valuta: (el) => { el.value = P.sigla(el.value); CH.campo(el, C(), 'valuta'); },
  nomeP: (el) => {
    const c = C(), p = c.persone.find(x => x.id === el.dataset.id), v = el.value.trim();
    if (!v || v === p.nome) { el.value = p.nome; return; }
    if (P.persone(c).some(x => x.id !== p.id && x.nome.toLowerCase() === v.toLowerCase())) { el.value = p.nome; return toast('Nome già presente'); }
    if (P.vietato(v)) { el.value = p.nome; return toast(noNome(v)); }
    const prima = p.nome; cambia(c, (c, t) => { p.nome = v; p.u = t; }, ['nomeP', { da: prima, a: v }]);
  }
};

// ---------- eventi ----------
document.addEventListener('mousedown', () => { premuto = true; }, true);
document.addEventListener('mouseup', () => setTimeout(() => { premuto = false; if (attesa) render(); }), true);
document.addEventListener('click', () => { premuto = false; }, true);
// il dito sullo schermo: quello che arriva da fuori aspetta che si alzi
const alzato = () => setTimeout(() => { dito = false; if (arrivi) aggiornaSchermo(); }, 120);
document.addEventListener('pointerdown', () => { dito = true; toccato(); }, true);
for (const e of ['pointerup', 'pointercancel']) document.addEventListener(e, alzato, true);
document.addEventListener('keydown', toccato, true);
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('input', (e) => {
  const el = e.target, f = top(); if (!f) return;
  const { k, q } = el.dataset;
  if (k) f[k] = el.value; if (k === 'x') f.xMio = true; if (q) f.quote[q] = el.value;
  if ((k || q) && ['mov', 'nuovo', 'veloce'].includes(f.t)) f.toccato = true;
  if (el.dataset.p) { const n = parseInt(el.value, 10); f.pesi[el.dataset.p] = n > 0 ? Math.min(9999, n) : 1; f.toccato = true; }
  if (k === 'data' && f.cp) { cpSegui(f); if (P.cpOk(f.cp)) $('#cpx').textContent = maiu(P.testoCp(f.cp)); }
  if (f.t === 'veloce') aggiornaPrev(); if (f.t === 'mov') aggiornaMov(); if (f.t === 'cambio') aggiornaCambio();
  if (k === 'quota' || (q && f.quota !== undefined)) aggiornaCassa();
  if (k === 'cerca') { metti({ ...vista(C()), cerca: el.value }); $('#app').innerHTML = vConto(C()); $('.piede .btn').innerHTML = mostraN(C()); }
});
document.addEventListener('change', (e) => { const el = e.target.closest('[data-ch]'); if (el) CH[el.dataset.ch](el); else if (e.target.dataset.p && top()?.pesi) e.target.value = top().pesi[e.target.dataset.p] || 1; }); // senza ridisegnare: il tocco che fa uscire dal campo può essere su Salva
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.dataset?.enter) { e.preventDefault(); A[e.target.dataset.enter](e.target); }
  else if (e.key === 'Escape' && top()) { e.preventDefault(); A.chiudi(); }
});
// passando sopra una barra con il mouse si legge il suo valore
document.addEventListener('pointerover', (e) => { const l = $('#lett'), x = l && e.pointerType === 'mouse' && e.target.closest?.('.col:not(.on)'); if (!l || e.pointerType !== 'mouse') return; if (x) { l.dataset.era ??= l.textContent; l.textContent = x.dataset.t; } else if (l.dataset.era !== undefined) { l.textContent = l.dataset.era; delete l.dataset.era; } });
scuro.addEventListener?.('change', () => render());
addEventListener('hashchange', daLink);
addEventListener('storage', (e) => { if (e.key === K) { const s = localStorage.getItem(K); if (s) { if (s !== letto) fondi(s); } else leggi(); aggiornaSchermo(); } }); // stessa app aperta due volte
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tocco = ora(); return tuttiSubito(); } clearTimeout(tB); for (const id in S.rete) if (S.rete[id].sp) sincro(id); }); // uscendo parte quello che manca, tornando si riguarda tutto
addEventListener('pageshow', (e) => { if (e.persisted) tuttiSubito(); });
addEventListener('online', tuttiSubito);

// con la tastiera aperta il foglio resta sopra, e il campo attivo si vede
const vv = window.visualViewport;
if (vv) {
  const misura = () => {
    if (vv.scale > 1.05) return;
    const st = document.documentElement.style;
    st.setProperty('--vh', vv.height + 'px'); st.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px');
  };
  vv.addEventListener('resize', misura); vv.addEventListener('scroll', misura); misura();
}
document.addEventListener('focusin', (e) => { if (e.target.dataset.p) e.target.select(); });
document.addEventListener('focusin', (e) => { if (e.target.matches('.corpo input, .corpo textarea')) setTimeout(() => e.target.scrollIntoView?.({ block: 'nearest' }), 320); });

// ---------- avvio ----------
function splash() {
  let visto = false; try { visto = sessionStorage.getItem('romana.s'); sessionStorage.setItem('romana.s', '1'); } catch { }
  if (!S.imp.splash || visto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const d = document.createElement('div'); d.id = 'splash'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `<div class="anima">${LOGO('sotto', true)}<small>by <b>nautargo</b></small></div>`;
  document.body.append(d);
  setTimeout(() => d.classList.add('via'), 1500); setTimeout(() => d.remove(), 1800);
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const c0 = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const pronta = (nw) => { if (nw && c0) toast('Nuova versione pronta', 'Aggiorna', () => nw.postMessage('salta')); };
    pronta(reg.waiting);
    reg.addEventListener('updatefound', () => { const nw = reg.installing; nw?.addEventListener('statechange', () => { if (nw.state === 'installed') pronta(nw); }); });
  }).catch(() => { });
  let ric = !c0; // alla prima installazione non serve ricaricare
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!ric) { ric = true; location.reload(); } ric = false; });
}
for (const id in S.cestino) if (ora() - S.cestino[id].t > 30 * GIORNO) delete S.cestino[id];
// un conto che non si riesce a disegnare non deve bloccare gli altri: si riparte dall'elenco, e quello guasto va nel cestino
try { render(); } catch {
  U.vista = 'conti'; S.ultimo = null;
  const guasti = Object.keys(S.conti).filter(id => { try { rigaConto(S.conti[id]); vMov(S.conti[id]); vSaldi(S.conti[id]); vAna(S.conti[id]); return false; } catch { return true; } });
  guasti.forEach(butta); salva(); render(); if (guasti.length) toast(guasti.length === 1 ? 'Un conto non si apre: l\'ho spostato nel cestino' : `${guasti.length} conti non si aprono: li ho spostati nel cestino`);
}
splash(); daLink();
try { navigator.storage?.persisted?.().then(x => { U.fisso = x; if (!x && U.vista === 'conti' && !top()) render(false); }, () => { }); } catch { }
pulisciFoto().catch(() => { });
for (const id in S.rete) if (S.rete[id].st) sincro(id, true); // un conto fermo si riprova a ogni avvio
battito();
if (illeggibile) toast('Dati non leggibili: ne ho tenuto una copia');
})();

