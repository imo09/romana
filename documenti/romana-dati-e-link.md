# romana - perdita dei dati e uso scorretto dei link

Situazione alla 0.9.0. "Coperto" vuol dire che l'app lo evita o lo dice prima; "resta" che è un limite.

## Quando si perdono i dati

| Caso | Cosa succede | Stato |
|---|---|---|
| Conto non online, dati del browser cancellati | Si perde, salvo un backup | Resta. L'app ricorda il backup, prima se il browser non garantisce i dati |
| Conto online, dati cancellati da chi l'ha creato | Il conto resta nel servizio: si riapre dal link | Coperto, se il link c'è ancora in una chat o in una nota |
| Come sopra, ma il link di modifica stava solo su quel telefono | Gli altri leggono e propongono, nessuno può più approvare | Coperto da due lati: avviso "Salva il link" finché è l'unico a modificare, e "Copia in un conto nuovo" per chi resta |
| iPhone, sito non aperto per 7 giorni di uso di Safari | Safari può cancellare i dati del sito | Resta. Non vale per l'app aggiunta alla schermata Home |
| iPhone, Safari e app nella Home | Hanno dati separati: il conto dell'uno non si vede nell'altra | Resta. Si passa con il link o con un file |
| Navigazione privata, browser dentro le chat | I dati spariscono alla chiusura o restano in quel browser | Resta |
| Elimina conto | 30 giorni nel Cestino, poi sparisce dal telefono | Coperto. Avvisa se ci sono modifiche non partite o se è l'unico a modificare |
| Togli dall'online | Gli altri tengono la loro copia, ferma. Le foto nel servizio si perdono | Coperto: lo dice prima |
| Conto online mai aperto per 24 mesi | Si cancella dal servizio, le copie sui telefoni restano | Resta |
| Foto | Non sono nei file né nei backup | Resta |
| Telefono pieno | L'ultima modifica non si salva | Coperto: l'app lo dice |

## Uso scorretto del link "partecipa"

| Caso | Prima | Dalla 0.9.0 |
|---|---|---|
| Chi partecipa cambia o ritira la proposta in attesa di un altro | Possibile con un'app manomessa, ritirarla anche dallo schermo dicendo di essere l'altro | Vale solo dal telefono che l'ha fatta. Un ritiro coperto da un altro si rimanda da solo |
| Proposte a nome di un altro | Non si distinguevano | Chi approva legge che arriva da un telefono diverso dal solito |
| Proposte a raffica o enormi | Potevano riempire il conto e bloccarne l'aggiornamento per tutti | Tetti su quante entrano; le decise vecchie si tolgono; "Rifiuta tutte" |
| Proposte piccole, poi allungate | Non c'era un tetto | Il peso si conta anche sulle modifiche |
| Cassetta riempita di contenuti che nessuno sa leggere | Nessuna proposta passava più | Se ne tengono al massimo 50 |
| Oltre 1.000 proposte | Le nuove sparivano senza dirlo | Aspettano nel servizio e entrano appena c'è posto |
| Scrivere sul conto, cambiare le chiavi, toglierlo dall'online | Già rifiutato dal servizio | Uguale |

## Quello che un link non può garantire

1. **Chi è**: senza un accesso con password chiunque abbia il link può dire di essere chiunque. L'avviso sul telefono diverso aiuta, non prova.
2. **Link di modifica**: chi lo ha può fare tutto, anche rinnovare i link e lasciare fuori gli altri. Va dato solo a chi si conosce bene.
3. **Chi ha già letto**: rinnovare il link chiude gli aggiornamenti, ma la copia già scaricata resta.
4. **Foto**: chi partecipa può caricarne fino a 100 per conto e occupare i posti degli altri.
5. **Cosa fare se arriva una raffica**: Rifiuta tutte, poi spegnere le proposte o rinnovare il link "partecipa" dal foglio del conto.
6. **Proposta tornata in attesa**: se chi l'ha fatta resta a lungo senza rete e nel frattempo ne sono state decise più di 500, può ricomparire. I conti non cambiano finché qualcuno non la approva.
