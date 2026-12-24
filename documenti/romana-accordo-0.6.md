# romana - accordo su dati e servizio

Disegno comune del punto 13 di `romana-progetto-0.6.md`: il formato dei dati della 0.6.0 (in uso) e le richieste al servizio della 0.7.0 (bozza, si conferma con la prova tecnica B1). Chi cambia una di queste cose cambia prima questo documento.

## Dati della 0.6.0

1. **Versione**: 4 se il conto ha un cambio, un movimento in un'altra valuta, o un pagamento segnato da chi partecipa. Altrimenti resta 3, 2 o 1 come nella 0.5. Un'app che conosce solo la 3 rifiuta la 4 con "Aggiorna romana". Il link breve delle proposte porta 3 oppure 4, con la stessa regola.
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
12. **Per il cambio automatico (B6)**: si aggiungerà `a: 'AAAA-MM-GG'`, la data del tasso, ai soli cambi automatici. Un cambio senza `a` è scritto a mano e quello automatico non lo tocca.

## Richieste al servizio della 0.7.0 [bozza]

13. **Codici e chiavi**: `cod` casuale di 128 bit, diverso dall'`id` del conto; `kc` cifra il contenuto; `km` permette di modificare, `kp` di partecipare. Tutte nascono sul telefono. Il servizio riceve `km` o `kp` nell'intestazione `Authorization` e conserva solo l'impronta SHA-256; `kc` non la vede mai.
14. **Link**: `#m=cod.kc.km` per modificare, `#p=cod.kc.kp` per partecipare. Il gruppo `#p=` di oggi (proposte) sparisce con la fase B.
15. **Contenuto**: il conto in JSON compresso e cifrato con AES-GCM a 256 bit, un vettore iniziale nuovo a ogni salvataggio, `cod` come dato associato.

| Richiesta | Chiave | Manda | Riceve |
|---|---|---|---|
| `POST /c` | nessuna | `cod`, `dati`, impronte di `km` e `kp` | `ver: 1` |
| `GET /c/:cod?ver=N` | `km` o `kp` | niente | 304 se fermo a N, altrimenti `ver`, `dati`, `prop` |
| `PUT /c/:cod` | `km` | `ver` di partenza, `dati`, `prese` (proposte già accolte da togliere) | `ver` nuovo, oppure 409 con `ver` e `dati` attuali |
| `PUT /c/:cod/p/:id` | `km` o `kp` | `dati` della proposta, cifrati | 204 |
| `PUT /c/:cod/chiavi` | `km` | quale (`m` o `p`) e la nuova impronta | 204 |
| `DELETE /c/:cod` | `km` | niente | 204 |
| `GET /cambi` | nessuna | niente | `data`, `base: 'EUR'`, `x: { USD: 1.08, ... }` |

16. **Errori**: corpo `{ "err": "nome" }`.

| Codice | `err` | Cosa fa l'app |
|---|---|---|
| 400 | `richiesta` | si ferma: è un difetto |
| 401 | `chiave` | "Link vecchio o non valido", la copia sul telefono resta |
| 404 | `assente` | il conto non è più online, la copia sul telefono resta |
| 409 | `versione` | scarica, unisce, riprova |
| 413 | `grande` | lo dice e tiene la modifica sul telefono |
| 429 | `troppe` | aspetta il tempo indicato in `Retry-After` |
| 5xx | `servizio` | come senza rete: "Non ancora aggiornato" |

17. **Da decidere in B1**: dimensione massima, frequenza massima, foto (B7), scadenza dei conti fermi (punto 63 del piano).
