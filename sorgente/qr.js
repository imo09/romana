// ---------- codice QR ----------
// byte, correzione M, versioni da 1 a 10 (fino a 213 caratteri: i link sono di circa 120). Torna le righe di moduli, 1 = scuro
const QR = (() => {
  // per versione: codici di correzione per blocco, poi blocchi e dati di ognuno
  const M = [, [10, [16]], [16, [28]], [26, [44]], [18, [32, 32]], [24, [43, 43]], [16, [27, 27, 27, 27]], [18, [31, 31, 31, 31]], [22, [38, 38, 39, 39]], [22, [36, 36, 36, 37, 37]], [26, [43, 43, 43, 43, 44]]];
  const CENTRI = [, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const E = [], L = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x <<= 1; if (x > 255) x ^= 285; }
  const per = (a, b) => a && b ? E[(L[a] + L[b]) % 255] : 0;
  function resto(dati, n) { // codici di Reed-Solomon
    let g = [1]; for (let i = 0; i < n; i++) { const h = Array(g.length + 1).fill(0); g.forEach((x, j) => { h[j] ^= x; h[j + 1] ^= per(x, E[i]); }); g = h; }
    const r = [...dati, ...Array(n).fill(0)]; for (let i = 0; i < dati.length; i++) { const f = r[i]; if (f) g.forEach((x, j) => { r[i + j] ^= per(x, f); }); } return r.slice(dati.length);
  }
  const bch = (x, g, n) => { let r = x << n; for (let i = 31; i >= n; i--) if (r >> i & 1) r ^= g << (i - n); return x << n | r; };
  const MASCHERE = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  function pena(m) { // quanto è difficile da leggere
    const n = m.length; let p = 0, scuri = 0;
    for (const v of [(i, j) => m[i][j], (i, j) => m[j][i]]) for (let i = 0; i < n; i++) {
      let s = ''; for (let j = 0; j < n; j++) s += v(i, j);
      for (const x of s.match(/0{5,}|1{5,}/g) || []) p += x.length - 2;
      for (let j = 0; j + 11 <= n; j++) { const x = s.slice(j, j + 11); if (x === '10111010000' || x === '00001011101') p += 40; }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { scuri += m[i][j]; if (i && j && m[i][j] === m[i - 1][j] && m[i][j] === m[i][j - 1] && m[i][j] === m[i - 1][j - 1]) p += 3; }
    return p + Math.floor(Math.abs(scuri * 20 - n * n * 10) / (n * n)) * 10;
  }
  return (testo) => {
    const b = [...new TextEncoder().encode(testo)], posto = (v) => M[v][1].reduce((a, x) => a + x, 0); let v = 1;
    while (v < 11 && 4 + (v > 9 ? 16 : 8) + b.length * 8 > posto(v) * 8) v++; if (v > 10) return null;
    const lung = v > 9 ? 16 : 8, bit = (x, n) => x.toString(2).padStart(n, '0'); let s = '0100' + bit(b.length, lung) + b.map(x => bit(x, 8)).join('');
    s += '0'.repeat(Math.min(4, posto(v) * 8 - s.length)); s += '0'.repeat((8 - s.length % 8) % 8);
    const cod = s.match(/.{8}/g).map(x => parseInt(x, 2)); for (let i = 0; cod.length < posto(v); i++) cod.push(i % 2 ? 17 : 236);
    let da = 0; const bl = M[v][1].map(n => cod.slice(da, da += n)), cr = bl.map(x => resto(x, M[v][0])), fila = [];
    for (const g of [bl, cr]) for (let i = 0; i < Math.max(...g.map(x => x.length)); i++) for (const x of g) if (i < x.length) fila.push(x[i]);
    const flusso = fila.map(x => bit(x, 8)).join(''), n = 17 + 4 * v, base = Array.from({ length: n }, () => Array(n).fill(null)), metti = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) base[r][c] = x; };
    for (const [y, x] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const d = Math.max(Math.abs(i), Math.abs(j)); metti(y + i, x + j, +(d !== 2 && d !== 4)); }
    for (let i = 8; i < n - 8; i++) base[6][i] = base[i][6] = +(i % 2 === 0);
    for (const y of CENTRI[v]) for (const x of CENTRI[v]) if (base[y][x] === null || (y === 6) !== (x === 6)) { if ((y === 6 && x === 6) || (y === 6 && x === n - 7) || (y === n - 7 && x === 6)) continue; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) base[y + i][x + j] = +(Math.max(Math.abs(i), Math.abs(j)) !== 1); }
    const segni = (m, k) => { // formato (correzione M e maschera) e versione
      const f = bch(k, 0x537, 10) ^ 0x5412, F = (i) => f >> i & 1;
      for (let i = 0; i < 6; i++) { m[i][8] = F(i); m[8][5 - i] = F(9 + i); } m[7][8] = F(6); m[8][8] = F(7); m[8][7] = F(8);
      for (let i = 0; i < 8; i++) m[8][n - 1 - i] = F(i); for (let i = 8; i < 15; i++) m[n - 15 + i][8] = F(i); m[n - 8][8] = 1;
      if (v > 6) { const w = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const r = Math.floor(i / 3), c = n - 11 + i % 3; m[r][c] = m[c][r] = w >> i & 1; } }
    };
    segni(base, 0); const libere = []; let su = true;
    for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) for (const x of [c, c - 1]) { const r = su ? n - 1 - i : i; if (base[r][x] === null) libere.push([r, x]); } su = !su; }
    let meglio = null, min = Infinity;
    MASCHERE.forEach((f, k) => { const m = base.map(r => [...r]); libere.forEach(([r, c], i) => { m[r][c] = +(flusso[i] || 0) ^ +(f(r, c) === 0); }); segni(m, k); const p = pena(m); if (p < min) { min = p; meglio = m; } });
    return meglio;
  };
})();
