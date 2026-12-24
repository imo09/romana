# copia di prova: l'app com'è, più una striscia che simula tre telefoni nello stesso browser.
# uso: python3 prove/copia_prova.py app/index.html uscita/index.html
import re, sys
s = open(sys.argv[1], encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80])
    s = s.replace(a, b)
s = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n', '', s, count=1)
rep("const K = 'pari.v1';", "let K = 'pari.v1';")
rep('render(); splash(); daLink();', """render(); splash(); daLink();
window.__prova = { apri: (u) => apriLink(cercaLink(u)), tel: (n) => { K = 'pari.v1' + (n > 1 ? '.tel' + n : ''); chiudiTutti(); leggi(); U.vista = S.ultimo && S.conti[S.ultimo] ? 'conto' : 'conti'; U.tab = 'mov'; render(); } };""")
rep('<div id="app"></div>', '''<div id="prova"></div>
<style>
#prova{background:#2A241E;color:#F1EADC;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 6px;padding:4px 8px;font-size:14px}
#prova button{min-height:44px;min-width:44px;padding:0 10px;border-radius:12px;font-weight:600;color:inherit}
#prova button[aria-pressed=true]{background:#E8A867;color:#2A241E}
#prova .apri{color:#E8A867;text-decoration:underline;text-underline-offset:4px}
</style>
<div id="app"></div>''')
rep('</body>', '''<script>
// solo nella copia di prova: ogni "telefono" ha i suoi dati, e un link condiviso si apre sugli altri con un tocco
{
  const el = document.getElementById('prova'); let tel = 1, link = null;
  const disegna = () => {
    el.innerHTML = '<span>Telefono</span>' + [1, 2, 3].map(n => `<button data-t="${n}" aria-pressed="${n === tel}" aria-label="Telefono ${n}">${n}</button>`).join('') + (link && link.da !== tel ? `<button class="apri" data-l="1">Apri il link del ${link.da}</button>` : '');
  };
  Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { if (d.url && d.url.includes('#')) { link = { da: tel, url: d.url }; disegna(); } else if (d.text) await navigator.clipboard.writeText(d.text); } });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { tel = +b.dataset.t; window.__prova.tel(tel); } else window.__prova.apri(link.url);
    disegna();
  });
  disegna();
}
</script>
</body>''')
open(sys.argv[2], 'w', encoding='utf-8').write(s)
print('copia di prova fatta')
