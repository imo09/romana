# romana 0.5.1 - sorgenti e prove

## Cosa c'è

1. **app/**: i 9 file pubblicabili della 0.5.1 (la 0.5.0 con il marchio 1.0 e il + senza anello). `index.html` è il sorgente unico: motore nel primo blocco di script, icone e interfaccia nel secondo. Non c'è un passo di costruzione.
2. **prove/**: le prove da rifare a ogni versione.
3. **prove/riferimento/pari-0.2.0.html**: la versione 0.2.0, usata come confronto dalle prove del motore.
4. **prove/riferimento/romana-0.3.2.html**: la versione 0.3.2, usata dalle prove a schermo per la compatibilità.
5. **marchio/romana marchio 1.0/**: disegni, icone e misure del marchio in uso.
6. **documenti/**: `romana-progetto-0.6.md` (piano dei prossimi lavori) e `romana-handoff-0.5.md` (stato della 0.5.1). Dove dicono cose diverse vale il piano.
7. **Ramo**: si lavora su `sviluppo`; ciò che entra in `main` va online su romana.nautargo.com.

## Come si lanciano le prove

Servono Node e Playwright con Chrome. Negli script il percorso di Playwright è `/opt/npm-tools/node_modules/playwright`: va cambiato se è altrove.

1. **Motore** (164 controlli): `node prove/motore.test.js "$PWD/app/index.html" "$PWD/prove/riferimento/pari-0.2.0.html"`
2. **Schermo** (1.462 controlli, 4 misure, chiaro e scuro; circa 15 minuti): `mkdir -p foto && node prove/schermo.test.js "$PWD/app/index.html" "$PWD/foto"`. Con `LARGHEZZA=390` davanti si prova una misura sola; con `LARGHEZZA=390,1280` e `LARGHEZZA=360,320` si divide il giro in due; i 30 controlli sui casi a parte si ripetono, quindi ogni metà ne conta 746.
3. **Contrasti** (61 schermate per tema): `node prove/contrasti.test.js "$PWD/app/index.html"`, con `scuro` o `chiaro` in coda per un tema solo.
4. **Avvio** (6 fotogrammi dell'animazione): `node prove/avvio.js "$PWD/app/index.html" "$PWD/foto"`
5. **Icone PNG** dal marchio: `python3 prove/icone.py app` (serve `rsvg-convert`).
6. **Copia di prova** con tre telefoni simulati: `python3 prove/copia_prova.py app/index.html uscita.html`

## Cosa coprono le prove a schermo

1. **Blocco 0.3**: avvio, esempio, saldi, ingresso guidato, tasto Indietro, unione degli omonimi con anteprima, icone dei conti, impostazioni.
2. **Blocco 0.5**: quattro telefoni. Cassa alla creazione e su un conto esistente, nomi vietati, elenco e viste, ruoli dal link, proposte con persone nuove, effetto sui conti, provenienza, anteprima all'arrivo, campanella, proposte spente, link rinnovati, chiusura con proposte in sospeso, versioni dei dati.
3. **Compatibilità**: un conto lavorato nella 0.3.2 e riaperto dai dati salvati, dal link di modifica e da quello di sola lettura.
4. **Casi a parte**: ritiro di una proposta, conto chiuso, Cassa in rosso, Annulla, chi non ha detto chi è, file e backup, cestino.
5. **Riduci movimento**.

Nelle prove la condivisione è sostituita da una variabile (`window.__sh`), così gli script leggono i link che l'app manderebbe.

## Esito atteso sulla 0.5.1

1. Motore: 164 passati, 0 falliti.
2. Schermo: 1.462 passati, 0 falliti.
3. Contrasti: 122 schermate guardate, 0 punti sotto soglia, in chiaro e in scuro.
