// tutte le prove insieme, divise in parti indipendenti che girano in parallelo
// uso: node prove/tutto.js [quante insieme, 6 se non detto]
const { spawn } = require('child_process'), path = require('path');
const qui = (f) => path.join(__dirname, f), APP = qui('../index.html'), MAX = +process.argv[2] || 6, W = [390, 360, 320, 1280], T = ['chiaro', 'scuro'];
const parti = [['sorgenti', [qui('../sorgente/unisci.js'), '--controlla']], ['motore', [qui('motore.test.js'), APP, qui('riferimento/pari-0.2.0.html')]], ['servizio', ['--no-warnings', qui('servizio.test.mjs')]], ['telefoni', ['--no-warnings', qui('telefoni.test.mjs')]], ['online', ['--no-warnings', qui('online.test.js'), APP]], ['permessi', ['--no-warnings', qui('permessi.test.js'), APP]], ['schermo casi', ['--no-warnings', qui('schermo.test.js'), APP], { BLOCCO: 'casi' }],
  ...W.flatMap(w => T.flatMap(t => [...['03', '05'].map(b => [`schermo ${b} ${w} ${t}`, ['--no-warnings', qui('schermo.test.js'), APP], { LARGHEZZA: w, TEMA: t, BLOCCO: b }]), [`schermo 06 ${w} ${t}`, ['--no-warnings', qui('schermo06.test.js'), APP], { LARGHEZZA: w, TEMA: t }], [`schermo 08 ${w} ${t}`, ['--no-warnings', qui('schermo08.test.js'), APP], { LARGHEZZA: w, TEMA: t }], [`schermo 09 ${w} ${t}`, ['--no-warnings', qui('schermo09.test.js'), APP], { LARGHEZZA: w, TEMA: t }], [`schermo 10 ${w} ${t}`, ['--no-warnings', qui('schermo10.test.js'), APP], { LARGHEZZA: w, TEMA: t }]])),
  ...T.map(t => [`contrasti ${t}`, [qui('contrasti.test.js'), APP, t]])];
let i = 0, male = 0; const conta = {}, t0 = Date.now();
const uno = () => new Promise(fine => { const [nome, arg, env] = parti[i++]; let out = ''; const p = spawn(process.execPath, arg, { env: { ...process.env, ...env } }); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', (cod) => { const m = out.match(/(\d+) controlli passati, (\d+) falliti/), c = out.match(/(\d+) schermate guardate, (\d+) punti/), k = nome.split(' ')[0]; conta[k] = conta[k] || [0, 0];
    if (m || c) { conta[k][0] += +(m || c)[1]; conta[k][1] += +(m || c)[2]; } if (cod || (c && +c[2])) { male++; console.log(`--- ${nome}\n${out.trim()}`); } fine(); }); });
(async () => {
  await Promise.all(Array.from({ length: MAX }, async () => { while (i < parti.length) await uno(); }));
  console.log(`${['motore', 'servizio', 'telefoni', 'online', 'permessi'].map(k => `${k} ${(conta[k] || ['?', '?']).join(' passati, ')} falliti`).join('; ')}; schermo ${conta.schermo.join(' passati, ')} falliti; contrasti ${conta.contrasti.join(' schermate, ')} punti sotto soglia; ${Math.round((Date.now() - t0) / 1000)} s`);
  console.log(male ? `${male} parti da guardare` : 'tutto a posto'); process.exit(male ? 1 : 0);
})();
