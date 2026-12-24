# romana - handoff 0.8.0

Seconda metà della fase B: foto degli scontrini, cambio della Banca centrale europea, codice QR. Quello che qui non è detto resta come in `romana-handoff-0.7.md`; formato e richieste in `romana-accordo-0.7.md`.

## Foto degli scontrini

1. **Una per spesa**: si sceglie dal foglio della spesa, scattata o presa dalla galleria. Una graffetta nell'elenco dice dove c'è [fatto].
2. **Peso**: il telefono la riduce a 1.600 punti di lato e a circa 230 KB, e toglie i dati nascosti dello scatto (luogo, ora, modello) [fatto].
3. **Dove sta**: nel movimento c'è solo un codice (`foto`). L'immagine sta in un archivio a parte del telefono e, se il conto è online, nel servizio, cifrata come il conto [fatto].
4. **Quando si scarica**: solo aprendola; poi resta sul telefono e si rivede senza rete [fatto].
5. **Proposte**: chi partecipa può allegarla a una spesa proposta, o proporre di toglierla [fatto].
6. **Quando sparisce**: una settimana dopo che nessun movimento o proposta la nomina più, così un telefono rimasto indietro può ancora volerla; dopo un giorno se nel conto ce ne sono più di 90. Un movimento eliminato la conserva, perché si può ripristinare [fatto].
7. **Tolto e rimesso online**: ogni telefono guarda quali foto mancano nel servizio e rimanda quelle che ha [fatto].
    - **Modifiche insieme**: la foto ha la sua ora (`fu`). Chi cambia la descrizione non riporta indietro la foto, e viceversa; una proposta che non parla della foto non la tocca [fatto].
    - **Foto scambiate**: il codice nasce dall'immagine, e chi la scarica lo controlla [fatto].
    - **Se non sale**: si riprova rallentando, e in Condividi si legge quante foto non sono ancora online [fatto].

## Cambio della Banca centrale europea

8. **Proposto, non imposto**: scegliendo una valuta nuova il cambio è già scritto, con la sua data; si può cambiare. Correggendo un cambio c'è "Usa BCE" [fatto].
9. **Da dove arriva**: lo legge il servizio una volta al giorno; il telefono lo chiede al massimo ogni 6 ore e solo quando serve. Senza rete vale l'ultimo letto [fatto].
10. **Nel conto**: resta un cambio come gli altri, uno per valuta. Non cambia da solo il giorno dopo, così i saldi restano fermi [fatto].

## Codice QR

11. **Condividi, Codice QR**: parte da "Partecipa"; chi modifica può mostrare anche quello di "Modifica". Il disegno nasce sul telefono, non passa da nessun servizio [fatto].

## Permessi (0.8.1)

16. **Dove stanno**: i permessi sono del browser, non della scheda. Dove c'è già il link di modifica, aprire "Partecipa" non li toglie; ora l'app lo spiega con un foglio [fatto].
17. **Chi ha solo "Partecipa"**: il servizio rifiuta ogni scrittura sul conto, anche da un'app manomessa. L'app, in più, blocca ogni modifica prima di farla [fatto].
18. **Prova dedicata**: `prove/permessi.test.js`, 24 controlli [fatto].

## Limiti noti

12. **File e backup non contengono le foto** [da sapere].
13. **Tetti**: 100 foto per conto e 1.000 in tutto, per non togliere spazio ai conti. Oltre, la foto resta solo sul telefono e l'app lo dice [da sapere].
14. **Foto non ancora salita**: finché il telefono che l'ha aggiunta non si collega, gli altri leggono che non è disponibile [da sapere].

## Per ripartire

15. **Prima cosa**: provare con due telefoni veri: fotocamera, tastiera, condivisione, codice QR inquadrato. Il servizio è caricato su Cloudflare e provato con più telefoni simulati.
