// unisce i sorgenti nel solo file pubblicato, index.html
// uso: node sorgente/unisci.js             scrive index.html
//      node sorgente/unisci.js --controlla  dice se index.html è aggiornato, senza scrivere
const fs = require('fs'), path = require('path');
const qui = (f) => path.join(__dirname, f), APP = qui('../index.html');
// ogni riga /*{{nome}}*/ lascia il posto al file con quel nome, che può contenerne altre
const unisci = (f) => fs.readFileSync(qui(f), 'utf8').replace(/^\/\*\{\{([\w.-]+)\}\}\*\/\n/gm, (_, n) => unisci(n));
const html = unisci('pagina.html');
const ver = html.match(/const VER = '([\d.]+)'/)[1], cache = fs.readFileSync(qui('../sw.js'), 'utf8').match(/'romana-([\d.]+)'/)[1];
if (ver !== cache) { console.error(`versioni diverse: ${ver} nell'interfaccia, ${cache} in sw.js`); process.exit(1); }
if (!process.argv.includes('--controlla')) { fs.writeFileSync(APP, html); console.log(`index.html ${ver}: ${Buffer.byteLength(html)} byte`); }
else if (fs.readFileSync(APP, 'utf8') === html) console.log(`index.html ${ver} è aggiornato`);
else { console.error('index.html non corrisponde ai sorgenti: lancia node sorgente/unisci.js'); process.exit(1); }
