# romana - handoff 0.7.0

Prima metà della fase B: il conto sta online, cifrato, e si aggiorna da solo su tutti i telefoni che hanno un link. Quello che qui non è detto resta come in `romana-handoff-0.6.md`; formato e richieste in `romana-accordo-0.7.md`.

## Come funziona

1. **Mettere online**: Condividi, "Metti online". Finché non si condivide, il conto resta solo sul telefono [fatto].
2. **Due link**: "modifica" cambia il conto, "partecipa" legge e propone. Il ruolo lo controlla il servizio, non solo l'app [fatto].
3. **Un link per sempre**: non contiene più il conto, quindi non invecchia. Si manda una volta; le modifiche arrivano da sole [fatto].
4. **Aggiornamento**: ogni 10 secondi a conto aperto, subito dopo una modifica, aprendo e tornando sull'app; ogni minuto dopo 5 minuti senza tocchi [fatto].
5. **Senza rete**: si lavora come sempre; "Non ancora aggiornato" sparisce quando le modifiche sono partite [fatto].
6. **Modifiche insieme**: i conti si uniscono movimento per movimento. Sullo stesso movimento vale la modifica più recente, e solo per i campi toccati [fatto].
7. **Rinnovare e togliere**: rinnovando, il link vecchio smette subito di funzionare. Un conto tolto si rimette online con gli stessi link, ma solo da chi aveva la chiave di modifica valida in quel momento [fatto].
8. **Chi non è fra i nomi**: in "Chi sei?" c'è "Non ci sono". Chi modifica si aggiunge, chi partecipa si propone [fatto].
9. **Link delle versioni vecchie**: non si aprono più, e l'app lo dice. I conti già sul telefono restano [fatto].

## Revisioni prima di pubblicare

10. **Dati e sicurezza**: undici difetti trovati e riprodotti, tutti corretti: link vecchio che cancellava la chiave nuova, passaggio a "partecipa" che perdeva modifiche in silenzio, conto tolto e rimesso che ingannava chi era indietro, proposte gonfiate, cassetta piena, richieste a raffica, due schede aperte, foglio aperto su un movimento che cambia. Ognuno ha la sua prova [fatto].
11. **Uso**: dodici rilievi corretti, fra cui la lista che saltava all'arrivo di novità e i messaggi troppo brevi sui link non validi [fatto].

## Servizio

12. **Archivio**: D1 `romana`, giurisdizione Unione europea, creato con lo schema di `server/schema.sql` [fatto].
13. **Programma**: `server/servizio.js`, indirizzo `https://romana.nautargo.workers.dev`. Caricato il 24/12/2026 e provato con più telefoni simulati sull'app pubblicata [fatto].
14. **Aggiornarlo**: `cd server && npx wrangler deploy`. Se cambia `schema.sql`, prima `npx wrangler d1 execute romana --remote --file schema.sql`.
15. **Senza servizio**: l'app funziona sul telefono; "Metti online" risponde che serve la rete e non perde nulla.

## Limiti noti

16. **Chi è escluso** da un rinnovo conserva ciò che aveva già scaricato [da sapere].
17. **Link perso da tutti**: il conto online non si recupera, perché il servizio non ha la chiave [da sapere].
18. **Chi partecipa** condivide una sola chiave con gli altri che partecipano: può ritirare o cambiare una loro proposta in attesa, non i movimenti [da sapere].
19. **Tetti gratuiti**: 500 conti nuovi al giorno in tutto; un conto molto grande si ferma a 500.000 caratteri cifrati, e l'app lo dice [da sapere].
20. **Telefoni veri**: provato in Chrome con misure da telefono, non su iPhone né su Android installato [da verificare].

## Per ripartire: 0.8.0

21. **Contenuto**: cambio della Banca centrale europea proposto, foto degli scontrini, codice QR dei link.
