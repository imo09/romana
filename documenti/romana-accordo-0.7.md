# romana - accordo su dati e servizio

Disegno comune del punto 13 di `romana-progetto-0.6.md`: il formato dei dati (in uso dalla 0.6.0) e le richieste al servizio (in uso dalla 0.7.0), con le aggiunte fino alla 0.10.0. Chi cambia una di queste cose cambia prima questo documento.

## Dati

1. **Versione**: 6 (dalla 0.10.0) se il conto ha ricorrenti automatiche, o una proposta con i mesi coperti. 5 se un movimento o una proposta ha una categoria della casa scelta a mano (`cat` fra `affitto`, `condominio`, `bollette`, `luce`, `gas`, `acqua`, `internet`, `pulizie`, `riparazioni`, `arredo`, `tasse`, `abbonamenti`), perché le app prima della 0.9.0 la butterebbero. Se l'app la riconosce da sola dalla descrizione non si scrive, e la versione non cambia. 4 se il conto ha un cambio, un movimento in un'altra valuta, o un pagamento segnato da chi partecipa. Altrimenti resta 3, 2 o 1 come nella 0.5. Un'app che conosce solo la 3 rifiuta la 4 con "Aggiorna romana".
2. **Importi**: sempre in centesimi interi, nella valuta in cui sono stati scritti. Chi scrive può arrivare a 1.000.000.000,00 nella valuta del conto; in lettura si accetta fino a 1.000.000.000.000,00, oltre si rifiuta.
3. **Valuta del conto**: `valuta`, "€" oppure una sigla (`USD`, `GBP`, `CHF`, o quella scritta a mano, massimo 8 caratteri). Vale per saldi, pareggio, Cassa, arrotondamento.
4. **Valuta del movimento**: `val`, presente solo se diversa da quella del conto. `imp` e `quote` sono allora in quella valuta.
5. **Cambi del conto**: `cambi: { USD: { x: 1.08, u: 1735000000000 } }`. `x` dice quante unità di quella valuta valgono 1 unità della valuta del conto (1 € = 1,08 USD), come nei tassi della Banca centrale europea. Maggiore di 0, massimo 1.000.000.000, fino a 8 decimali. `u` è l'ora della modifica.
6. **Conversione**: `imp / x`, arrotondato al centesimo e mai sotto 0,01, una volta sola per movimento. Le parti dividono l'importo già convertito, quindi i saldi sommano sempre a zero.
7. **Regola fissa**: ogni `val` usato da un movimento ha il suo cambio in `cambi`. Un conto ricevuto che non la rispetta è rifiutato.
8. **Unione dei cambi**: per sigla, vince `u` più recente; a pari ora, `x` più alto. Se una sola delle due copie ha dei cambi, vale la sua valuta del conto.
9. **Cambio dentro una proposta**: se la valuta non è ancora nel conto, la proposta porta `cambio: { v: 'CHF', x: 0.94 }`. Entra con l'approvazione solo se il conto non ne ha già uno.
10. **Pagamento segnato da chi partecipa**: proposta di tipo `pagato`, con `mov` completo: `tipo: 'versa'`, `pg: true`, un solo destinatario, `id` uguale a quello che avrebbe la spunta fatta da chi modifica (`pg-da-a-importo-chiusura`). Alla conferma l'`id` si ricalcola sulla chiusura attuale, e si conferma solo se il pagamento è ancora fra quelli da fare. Così la conferma e la spunta diretta sono lo stesso movimento e non si sommano.
11. **Percentuali**: nessun campo nuovo, si calcolano da `pesi`. `pesi` sono interi da 1 a 9999.
    - **Controlli in lettura** (`controlla`): chi paga e chi divide sono fra le persone del conto; almeno una persona divide; a importi le parti fanno il totale; le date sono giorni veri; le ore sono intere; le sigle non contengono `< > & " '`.
    - **Foto** (dalla 0.8.0): `foto` nel movimento è il codice dell'immagine: `f` e i primi 20 byte, in esadecimale, dell'impronta SHA-256 di `id del conto/` seguito dal jpeg. `fu` è l'ora in cui la foto è cambiata: nell'unione foto e resto del movimento seguono ognuno la propria ora. In una proposta di modifica `null` vuol dire toglierla. Se `foto` manca, la foto resta com'è. La 0.7.0 conserva `foto` senza mostrarla e toglie `fu`; la versione dei dati non cambia.
    - **Cambio BCE** (dalla 0.8.0): è scritto in `cambi` come gli altri, senza segno di provenienza.
12. **Proposte**: di una proposta si tengono solo i campi conosciuti, al massimo 12.000 caratteri; una proposta ritirata resta come segno, senza contenuto.
    - **Quante** (dalla 0.9.0): nel conto entrano al massimo 300 proposte in attesa e 150.000 caratteri; le altre restano nella cassetta del servizio e entrano quando si libera posto. Di quelle decise restano le 500 più recenti; a pari ora decide l'`id`, così ogni telefono tiene le stesse. Oltre 100.000 caratteri le rifiutate diventano un segno senza contenuto, come le ritirate. La sola potatura non fa partire un salvataggio. Prima della 0.9.0 il massimo era 1.000 in tutto.
    - **Segno del telefono** (dalla 0.9.0): `fk` nella proposta è l'inizio (32 cifre esadecimali) dell'impronta SHA-256 di un segreto che resta sul telefono di chi l'ha mandata. Una proposta in attesa con `fk` si cambia o si ritira solo mandando lo stesso segreto. `fk` lo scrive chi modifica quando la riceve; quello scritto da chi propone si butta. Se una copia passata dalla 0.8.1 lo ha perso, l'unione lo rimette.
    - **Rimandi** (dalla 0.9.0): una proposta consegnata che non compare nel conto si rimanda al massimo 5 volte. Un ritiro che non risulta si rimanda, se il segno è il proprio.
    - **Mesi coperti** (dalla 0.10.0): `cp: { da: 'aaaa-mm', n }` nel movimento, `n` da 1 a 24. Serve solo all'Analisi. Da solo non alza la versione: la 0.9.0 lo conserva. In una proposta di modifica `null` vuol dire toglierlo.
    - **Ricorrenti** (dalla 0.10.0): `ric: [{ id, c, u, ogni, dal, g, m, cp, ferma, del }]`. `ogni` è 1, 2, 3, 4, 6 o 12 mesi; `dal` la prima data da inserire; `g` il giorno del mese, accorciato nei mesi più brevi; `m` il movimento da ripetere, senza data; `cp: { n, s }` i mesi coperti e di quanto il primo è spostato dal mese della data. Nell'unione vince `u` più recente. Senza ricorrenti il campo non c'è.
    - **Movimenti nati da una ricorrente**: `id` è `rc-` seguito dall'`id` della regola e da anno e mese, `rc` è la regola. `id`, ore e voce del Registro si ricavano da regola e data, quindi due telefoni scrivono la stessa cosa. Un movimento eliminato resta come segno e non rinasce. `u` è l'ora della regola: fra due versioni della regola vale il movimento della più recente. Unendo due copie, quelli inseriti almeno un giorno dopo il cambio della regola e mai toccati a mano seguono la regola nuova, o risultano eliminati. Entrano al massimo 100 regole per conto. Una proposta non può usare un `id` che comincia con `rc-`.
    - **Registro a codici** (dalla 0.10.0): una voce ha `k` (codice, massimo 20 caratteri) e `v` (valori, massimo 6.000 caratteri) accanto a `x`, la frase italiana. Se `k` è sconosciuto o `v` non basta, si mostra `x`. Le voci delle ricorrenti hanno `k: 'auto'` e autore `romana`.

## Richieste al servizio

13. **Codici e chiavi**: `cod` casuale di 128 bit, diverso dall'`id` del conto; `kc` (256 bit) cifra il contenuto; `km` permette di modificare, `kp` di partecipare. Tutte nascono sul telefono. Il servizio riceve `km` o `kp` nell'intestazione `Authorization: Bearer` e conserva solo l'impronta SHA-256 in esadecimale; `kc` non la vede mai.
14. **Link**: `#m=cod.kc.km` per modificare, `#p=cod.kc.kp` per partecipare. Chi modifica conosce anche `kp`, che sta dentro il contenuto cifrato.
15. **Contenuto**: `{ kp, c: conto }` in JSON compresso e cifrato con AES-GCM a 256 bit, un vettore iniziale nuovo a ogni salvataggio. Dato associato: `cod` per il conto, `cod/id` per una proposta, `cod/f/id` per una foto.
16. **Versione sul servizio**: `ver` nasce dall'ora in millisecondi e cresce di uno a ogni salvataggio. Così un conto tolto e rimesso non può sembrare quello di prima a un telefono rimasto indietro.
17. **Cassetta**: le proposte aspettano fuori dal conto finché passa un telefono che può modificare; lui le unisce e, salvando, dice quali ha preso (`prese`, coppie `[id, n]`). `np` cresce a ogni proposta arrivata.
    - **Contenuto di una proposta**: `{ v, p, s }`. `v` è 6 se la proposta ha i mesi coperti, 5 se ha una categoria della casa scelta a mano, altrimenti 4. `s` (dalla 0.9.0) è il segreto del telefono: lo legge solo chi modifica, perché la cassetta è chiusa a chi partecipa. Un'app 0.8.1 ignora `s`. Di quelle con `v` più nuova se ne lasciano in cassetta al massimo 50.
    - **Proposte rimaste fuori**: chi modifica non le mette in `prese` e tiene `np` a -1, così al giro dopo riguarda la cassetta.

| Richiesta | Chiave | Manda | Riceve |
|---|---|---|---|
| `POST /c` | nessuna | `cod`, `dati`, `hm`, `hp` (impronte) | 201 `ver`; 200 `ver: 0` se c'è già con la stessa chiave; 409 `esiste` se la chiave è un'altra |
| `GET /c/:cod?ver=N&np=M` | `km` o `kp` | niente | 204 se fermo, altrimenti `ver`, `dati` e, per chi modifica, `np` e `prop` |
| `PUT /c/:cod` | `km` | `ver` di partenza, `dati`, `prese`, e per rinnovare i link `hm` e `hp` | `ver` nuovo, oppure 409 `versione` |
| `PUT /c/:cod/p/:id` | `km` o `kp` | `dati` della proposta | 204, oppure 429 `piena` con 200 proposte in attesa |
| `DELETE /c/:cod` | `km` | niente | 204; resta solo l'impronta di chi può rimetterlo |
| `GET /c/:cod/f` | `km` o `kp` | niente | `f`: codici delle foto presenti |
| `GET, PUT, DELETE /c/:cod/f/:id` | `km` o `kp`; per togliere solo `km` | `dati` della foto | `dati` oppure 204; 507 `pieno` |
| `GET /cambi` | nessuna | niente | `data`, `base: 'EUR'`, `x: { USD: 1.08, ... }` |

18. **Rinnovo dei link**: avviene dentro un salvataggio, quindi o cambia tutto o non cambia niente. Rinnovando "modifica" si rinnova anche "partecipa", perché chi modificava li conosce entrambi.
19. **Errori**: corpo `{ "err": "nome" }`.

| Codice | `err` | Cosa fa l'app |
|---|---|---|
| 400, 403 | `richiesta`, `ruolo` | si ferma: è un difetto |
| 401 | `chiave` | il link è stato rinnovato, la copia sul telefono resta |
| 404 | `assente` | il conto non è più online, la copia sul telefono resta |
| 409 | `versione` | scarica, unisce, riprova |
| 413 | `grande` | lo dice e tiene la modifica sul telefono |
| 429 | `troppe`, `piena` | aspetta il tempo indicato in `Retry-After` |
| 5xx | `servizio` | come senza rete: "Non ancora aggiornato" |

20. **Limiti**: 500.000 caratteri cifrati per conto, 20.000 per proposta, 420.000 per foto; 200 proposte in attesa e 100 foto per conto; 1.000 foto e 500 conti nuovi al giorno in tutto; 300 richieste e 30 foto mandate al minuto per indirizzo di rete, 10 per i conti nuovi.
21. **Conti fermi**: dopo 730 giorni senza aperture si cancellano dal servizio. `visto` si aggiorna al massimo una volta al giorno.
