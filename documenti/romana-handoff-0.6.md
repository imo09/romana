# romana - handoff 0.6.0

App nautargo per dividere le spese di gruppo e tornare in pari. La 0.6.0 chiude la fase A di `romana-progetto-0.6.md`: altre valute, percentuali, "ho pagato". Non è pubblicata: si va online con la 0.7.0. Tutto quello che qui non è detto resta come in `romana-handoff-0.5.md`.

## Stato

1. **Versione**: 0.6.0, ramo `sviluppo` di `imo09/romana`. `main` non è stato toccato [fatto].
2. **Sorgente diviso**: si lavora in `sorgente/` (pagina, caratteri, stile, motore, icone, interfaccia, sincronizzazione); `node sorgente/unisci.js` scrive `app/index.html`, che non si modifica più a mano [fatto].
3. **Prova della divisione**: ricomposto senza modifiche, il file era identico byte per byte alla 0.5.1, che è poi passata in tutte le sue prove: 164, 1.462, contrasti a 0 [fatto].
4. **Prove della 0.6.0**: 258 controlli del motore e 2.042 a schermo, 0 falliti; contrasti su 142 schermate, 0 punti sotto soglia nei due temi. Tutto insieme in circa 3 minuti, con `prove/tutto.js` [fatto].
5. **Accordo**: `romana-accordo-0.6.md` fissa il formato dei dati (in uso) e le richieste al servizio (bozza per la 0.7.0) [fatto].

## Altre valute

6. **Valuta del conto**: alla creazione si sceglie fra €, USD, GBP, CHF e "Altra". Quando c'è almeno un cambio non si modifica più [fatto].
7. **Valuta del movimento**: si tocca la sigla accanto all'importo. Resta scritto l'importo originale; elenco, totali, saldi, pareggio e Cassa sono nella valuta del conto [fatto].
8. **Cambio**: uno per valuta e per conto, a mano, nella forma "1 € = 1,08 USD". Si chiede la prima volta, poi si corregge dal foglio del conto o dal movimento: prima di salvare si vede l'effetto, dopo si ricalcolano tutti i movimenti in quella valuta [fatto].
9. **Somma zero**: ogni movimento si converte una volta sola e poi si divide, quindi i saldi sommano a zero al centesimo anche con valute miste [fatto].
10. **Chi partecipa**: può proporre in una valuta che il conto non ha. Il cambio viaggia con la proposta ed entra solo con l'approvazione; un cambio già presente non viene sostituito [fatto].
11. **Dove altro**: testo veloce ("Anna 50 USD museo", "Luca 20 sterline taxi"; riconosce anche yen, corone con la sigla, zloty e fiorini), testo da copiare, CSV, Registro, richiesta per un assistente [fatto].

## Percentuali

12. **"Quote o %"**: sotto ogni nome si legge la percentuale e la sua parte. Il numero di quote ora si scrive, da 1 a 9.999: con 50, 30 e 20 si ottengono le percentuali. La somma mostrata è sempre 100,00% [fatto].

## "Ho pagato"

13. **Chi partecipa**: a conto chiuso, in Saldi tocca un pagamento; la riga dice "Segnato, da inviare" e, dopo l'invio, "In attesa di conferma". I saldi non cambiano fino alla conferma [fatto].
14. **Chi ha il link di modifica**: la campanella dice "Marta ha segnato 25,00 a Luca"; può confermare o rifiutare con una nota, oppure spuntare direttamente la riga. Le due strade portano allo stesso movimento, che non si somma due volte [fatto].
15. **Eccezione unica**: a conto chiuso ogni altra proposta è rifiutata. Con le proposte spente non si segna nemmeno il pagamento [fatto].

## Formato dei dati

16. **Versione**: 4 solo se il conto ha un cambio, un movimento in altra valuta o un pagamento segnato; altrimenti resta 1, 2 o 3 e si apre anche nella 0.5.1 [fatto].
17. **App vecchia**: la 0.5.1 davanti alla versione 4 dice "Aggiorna romana" e non tocca il conto che ha [fatto].
18. **Archivio**: stessa chiave `pari.v1`; i conti della 0.3.2 e della 0.5.1 si riaprono con gli stessi saldi [fatto].

## Scelte fatte durante lo sviluppo, da confermare

19. **Un cambio per tutto il conto**: correggendolo cambiano anche i movimenti già segnati, come dice il piano. Chi vuole il cambio del giorno per una spesa sola la scrive già convertita [aperto].
20. **Chi segna un pagamento**: chi partecipa può segnare qualunque riga del pareggio, non solo le sue, perché spesso paga uno per due. Si vede sempre chi l'ha segnata [aperto].
21. **Punto nei cambi**: "1.085" è ambiguo (milleottantacinque o uno virgola zero ottantacinque) e viene rifiutato, con l'invito a usare la virgola [aperto].
22. **Riapertura con un "ho pagato" in viaggio**: se nel frattempo quel pagamento non è più fra quelli da fare, si può solo rifiutare, così non conta due volte [aperto].

## Revisione di fine fase

Due revisioni indipendenti, sicurezza ed esperienza d'uso, prima della consegna.

23. **Link malformato**: un link costruito male poteva lasciare l'app bianca a ogni avvio, con tutti i conti dentro. Ora importi, quote, date e persone impossibili si rifiutano o si ripuliscono all'arrivo; se un conto non si riesce comunque a mostrare, tutto torna com'era, e all'avvio finisce nel cestino senza bloccare gli altri [fatto].
24. **Somma zero con dati di altri**: un conto ricevuto con parti che non tornano, o con persone che non esistono, non altera più i saldi [fatto].
25. **"Ho pagato" dopo una riapertura**: poteva contare due volte, o non comparire fra le spunte [fatto].
26. **Arrivo di un conto**: se i saldi cambiano si vede sempre l'anteprima. Una proposta cambiata dopo il primo invio si segnala come nuova [fatto].
27. **Backup**: un conto non leggibile si salta e lo si dice; prima rendeva inutile tutto il file [fatto].
28. **Uso**: una valuta scritta in "Altra" vale anche toccando subito Salva; nel testo veloce le righe non riconosciute restano nel foglio; chi partecipa vede "Chiuso"; il cursore resta al suo posto dopo le azioni nuove [fatto].

## Limiti noti

29. **Spunta tolta**: se una persona toglie una spunta mentre un'altra manda "ho pagato" per lo stesso importo, su due telefoni la proposta può risultare "confermata" o "in attesa" secondo l'ordine di arrivo. I saldi sono uguali. Sparisce con il conto online [da sapere].
30. **Orologi e telefoni non aggiornati**: punti 57-58 di `romana-handoff-0.5.md`, ancora validi [aperto].
31. **Link enormi**: un link compresso che si espande a dismisura non è stato provato [da verificare].
32. **Telefono vero**: tastiera con i decimali, Indietro, condivisione. Provato solo in Chrome su computer con misure da telefono [da verificare].

## Prove e copia di prova

33. **Tutte le prove**: `node prove/tutto.js`. Le prove nuove a schermo sono in `prove/schermo06.test.js`; dettagli in `LEGGIMI.md`.
34. **Prova vecchia cambiata**: una sola, sul testo veloce, perché ora la riga non riconosciuta resta nel foglio.
35. **Copia di prova**: la striscia in alto simula tre telefoni, come nella 0.5.0. Il foglio Condividi copre la striscia: va chiuso prima di cambiare telefono.

## Per ripartire: fase B, 0.7.0

36. **Prima di iniziare**: esito della prova dell'autore sulla 0.6.0, e risposte ai punti 19-22 qui sopra e 63, 64, 65, 7, 44 e 46 di `romana-progetto-0.6.md`.
37. **Primo passo**: prova tecnica B1, con la bozza delle richieste in `romana-accordo-0.6.md`.
