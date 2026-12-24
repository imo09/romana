# romana 0.6.0 - sorgenti e prove

## Cosa c'è

1. **app/**: i 9 file pubblicabili della 0.6.0. `index.html` si genera: non si modifica a mano.
2. **sorgente/**: i pezzi di `index.html` (pagina, caratteri, stile, motore, icone, interfaccia, sincronizzazione). `node sorgente/unisci.js` li unisce; con `--controlla` dice se `app/index.html` è aggiornato. La versione sta in `interfaccia.js` (`VER`) e in `app/sw.js` (`CACHE`): devono coincidere.
3. **prove/**: le prove da rifare a ogni versione.
4. **prove/riferimento/**: `pari-0.2.0.html` per il motore, `romana-0.3.2.html` e `romana-0.5.1.html` per la compatibilità a schermo.
5. **marchio/romana marchio 1.0/**: disegni, icone e misure del marchio in uso.
6. **documenti/**: `romana-progetto-0.6.md` (piano), `romana-handoff-0.6.md` (stato della 0.6.0), `romana-accordo-0.6.md` (formato dei dati e richieste al servizio), `romana-handoff-0.5.md` (tutto ciò che la 0.6.0 non ha cambiato). Dove dicono cose diverse vale il piano.
7. **Ramo**: si lavora su `sviluppo`; ciò che entra in `main` va online su romana.nautargo.com.

## Come si lanciano le prove

Servono Node e Playwright con Chrome; gli script lo caricano con `require('playwright')`.

0. **Tutte insieme** (circa 3 minuti): `node prove/tutto.js`. Divide le prove in parti indipendenti e ne lancia 6 alla volta; un numero in coda cambia quante.
1. **Motore** (258 controlli): `node prove/motore.test.js "$PWD/app/index.html" "$PWD/prove/riferimento/pari-0.2.0.html"`
2. **Schermo** (4 misure, chiaro e scuro): `node prove/schermo.test.js "$PWD/app/index.html" [cartella foto]` per ciò che c'era fino alla 0.5, `node prove/schermo06.test.js app/index.html [cartella foto]` per la 0.6.0. In tutto 2.042 controlli. `LARGHEZZA=390`, `TEMA=scuro` e, solo per il primo, `BLOCCO=03`, `05` o `casi` davanti al comando ne lanciano una parte.
3. **Contrasti** (71 schermate per tema): `node prove/contrasti.test.js "$PWD/app/index.html"`, con `scuro` o `chiaro` in coda per un tema solo.
4. **Avvio** (6 fotogrammi dell'animazione): `node prove/avvio.js "$PWD/app/index.html" "$PWD/foto"`
5. **Icone PNG** dal marchio: `python3 prove/icone.py app` (serve `rsvg-convert`).
6. **Copia di prova** con tre telefoni simulati: `python3 prove/copia_prova.py app/index.html uscita.html`

## Cosa coprono le prove a schermo

1. **Blocco 0.3**: avvio, esempio, saldi, ingresso guidato, tasto Indietro, unione degli omonimi con anteprima, icone dei conti, impostazioni.
2. **Blocco 0.5**: quattro telefoni. Cassa alla creazione e su un conto esistente, nomi vietati, elenco e viste, ruoli dal link, proposte con persone nuove, effetto sui conti, provenienza, anteprima all'arrivo, campanella, proposte spente, link rinnovati, chiusura con proposte in sospeso, versioni dei dati.
3. **Compatibilità**: un conto lavorato nella 0.3.2 e riaperto dai dati salvati, dal link di modifica e da quello di sola lettura.
4. **Casi a parte**: ritiro di una proposta, conto chiuso, Cassa in rosso, Annulla, chi non ha detto chi è, file e backup, cestino.
5. **Riduci movimento**.
6. **Blocco 0.6**: conto in un'altra valuta, spesa con cambio nuovo e già noto, correzione del cambio, percentuali, testo veloce con altre valute, proposta con il suo cambio, "ho pagato" inviato, rifiutato, confermato, proposte spente.
7. **Con la 0.5.1**: dati salvati e link di modifica si riaprono con gli stessi saldi; un conto con altre valute lì chiede di aggiornare.
8. **Dati guasti**: link ostili e un conto rovinato non bloccano gli altri.

Nelle prove la condivisione è sostituita da una variabile (`window.__sh`), così gli script leggono i link che l'app manderebbe.

## Esito atteso sulla 0.6.0

1. Motore: 258 passati, 0 falliti.
2. Schermo: 2.042 passati, 0 falliti.
3. Contrasti: 142 schermate guardate, 0 punti sotto soglia, in chiaro e in scuro.
