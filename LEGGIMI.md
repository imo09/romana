# romana - sorgenti e prove

## Cosa c'è

1. **Radice**: l'app pubblicata, versione 0.10.0 (`index.html`, `sw.js`, `manifest.webmanifest`, icone, `LICENZE.txt`, `CNAME`). `index.html` si genera: non si modifica a mano. `_config.yml` tiene fuori dal sito tutte le cartelle qui sotto.
2. **sorgente/**: i pezzi di `index.html` (pagina, caratteri, stile, motore, icone, codice QR, interfaccia, sincronizzazione, foto). `node sorgente/unisci.js` li unisce; con `--controlla` dice se `index.html` è aggiornato. La versione sta in `interfaccia.js` (`VER`) e in `sw.js` (`CACHE`): devono coincidere.
3. **server/**: il servizio dei conti online (`servizio.js` su Cloudflare Workers, `schema.sql` per l'archivio D1, `wrangler.jsonc` con le impostazioni). `finto.mjs` lo fa girare in locale per le prove.
4. **prove/**: le prove da rifare a ogni versione. **prove/riferimento/**: `pari-0.2.0.html` per il motore, `romana-0.3.2.html` e `romana-0.5.1.html` per la compatibilità, motore e sincronizzazione della 0.8.1 e della 0.9.0 per i telefoni non aggiornati.
5. **marchio/romana marchio 1.0/**: disegni, icone e misure del marchio in uso.
6. **documenti/**: piano, accordo sul formato dei dati e sulle richieste al servizio, passaggi di consegne per versione. Dove dicono cose diverse vale il più recente.
7. **Ramo**: si lavora su `sviluppo`; ciò che entra in `main` va online su romana.nautargo.com.

## Come si lanciano le prove

Servono Node 22 e Playwright con Chrome; gli script lo caricano con `require('playwright')`.

0. **Tutte insieme** (circa 8 minuti): `node prove/tutto.js`. Divide le prove in parti indipendenti e ne lancia 6 alla volta; un numero in coda cambia quante.
1. **Motore**: `node prove/motore.test.js "$PWD/index.html" "$PWD/prove/riferimento/pari-0.2.0.html"`
2. **Servizio**: `node prove/servizio.test.mjs`, contro il programma vero con un archivio in memoria.
3. **Online**: `node prove/online.test.js index.html [cartella foto]`, più telefoni e lo stesso servizio in memoria: arrivi, conflitti, senza rete, risposte perse, chiavi rinnovate, conto tolto e rimesso, due schede, contenuti ostili.
    - **Permessi**: `node prove/permessi.test.js index.html`, chi ha solo "partecipa" contro chi modifica: schermo, app manomessa, richieste dirette, proposte false, proposte altrui cambiate o ritirate, raffiche. Con `VERO=1` davanti gira sull'app pubblicata e sul servizio vero, e alla fine toglie il conto di prova.
    - **Telefoni**: `node --no-warnings prove/telefoni.test.mjs`, motore e sincronizzazione senza schermo, anche con telefoni fermi alla 0.8.1 e alla 0.9.0: salvataggi senza fine, raffiche, segno del telefono, ricorrenti inserite da due telefoni insieme.
4. **Schermo** (4 misure, chiaro e scuro): `node prove/schermo.test.js "$PWD/index.html" [cartella foto]`; nello stesso modo `prove/schermo06.test.js`, `prove/schermo08.test.js`, `prove/schermo09.test.js` e `prove/schermo10.test.js` per ciò che è entrato con la 0.6.0, la 0.8.0, la 0.9.0 e la 0.10.0. `LARGHEZZA=390`, `TEMA=scuro` e, solo per il primo, `BLOCCO=03`, `05` o `casi` davanti al comando ne lanciano una parte.
5. **Contrasti**: `node prove/contrasti.test.js "$PWD/index.html"`, con `scuro` o `chiaro` in coda per un tema solo.
6. **Avvio** (6 fotogrammi dell'animazione): `node prove/avvio.js "$PWD/index.html" "$PWD/foto"`
7. **Icone PNG** dal marchio: `python3 prove/icone.py .` (serve `rsvg-convert`).

## Cosa coprono le prove a schermo

1. **Blocco 0.3**: avvio, esempio, saldi, ingresso guidato, tasto Indietro, unione degli omonimi con anteprima, icone dei conti, impostazioni.
2. **Blocco 0.5**: quattro telefoni. Cassa alla creazione e su un conto esistente, nomi vietati, elenco e viste, ruoli dal link, proposte con persone nuove, effetto sui conti, provenienza, anteprima all'arrivo, campanella, proposte spente, chiusura con proposte in sospeso, versioni dei dati.
3. **Compatibilità**: un conto lavorato nella 0.3.2 e riaperto dai dati salvati, dal link di modifica e da quello di sola lettura.
4. **Casi a parte**: ritiro di una proposta, conto chiuso, Cassa in rosso, Annulla, chi non ha detto chi è, file e backup, cestino.
5. **Riduci movimento**.
6. **Blocco 0.6**: conto in un'altra valuta, spesa con cambio nuovo e già noto, correzione del cambio, percentuali, testo veloce con altre valute, proposta con il suo cambio, "ho pagato" inviato, rifiutato, confermato, proposte spente.
7. **Con la 0.5.1**: dati salvati e link di modifica si riaprono con gli stessi saldi; un conto con altre valute lì chiede di aggiornare.
8. **Blocco 0.8**: foto scelta, ridotta, salita, scaricata, proposta, tolta, cambiata, senza rete; codice QR uguale al link; cambio BCE proposto, scritto a mano, ripreso, senza rete.
9. **Blocco 0.9**: "Altri 5" e "Vedi tutti", Registro dalla barra in alto, nomi in evidenza nei Saldi, Analisi per mese, anno e date con filtri sommati, spese ricorrenti, avviso sul link di modifica da salvare.
10. **Blocco 0.10**: Analisi in una pagina corta con torta, istogramma e linee, ordine e colori; mesi coperti; ricorrenti che entrano da sole al passare dei giorni, corrette, sospese, tolte, eliminate; chi partecipa le vede e basta.
11. **Dati guasti**: link ostili e un conto rovinato non bloccano gli altri.

Senza `VERO=1` le prove non raggiungono mai il servizio vero: ogni telefono parte isolato (`isola` in `prove/rete.js`) e parla solo con quello in memoria.

Nelle prove la condivisione è sostituita da una variabile (`window.__sh`), così gli script leggono i link che l'app manderebbe.

## Esito atteso sulla 0.10.0

1. Motore 353, servizio 68, telefoni 49, online 104, permessi 33, schermo 3.635: 0 falliti.
2. Contrasti: 190 schermate guardate, 0 punti sotto soglia, in chiaro e in scuro.
