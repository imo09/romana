# romana - handoff 0.10.0

Analisi rifatta in una pagina corta, mesi coperti da un pagamento, ricorrenti che entrano da sole con l'avviso, Registro salvato come codici. Quello che qui non è detto resta come in `romana-handoff-0.9.md`; formato dei dati in `romana-accordo-0.7.md`. Il programma del servizio non è cambiato: non va ricaricato.

## Analisi

1. **Due scelte in alto**: il periodo (Mese, Anno, Tutto, Date) e come distribuire le spese (Tempo, Categoria, Persona). Tutto il resto segue [fatto].
2. **Grafici**: istogramma e linee per il tempo; torta, istogramma e linee per categoria e persona. Le linee chiedono almeno due colonne. Il tipo scelto si ricorda per ogni distribuzione finché l'app è aperta [fatto].
3. **Colori**: cinque voci hanno un colore loro, le altre stanno insieme in grigio. Il colore resta alla sua voce anche se cambia posto o periodo. Controllati anche per chi distingue male i colori, in chiaro e in scuro [fatto].
4. **Ordine**: più alti, più bassi, nome; per i mesi e le spese anche più recenti e meno recenti. Vale per l'elenco e per l'istogramma [fatto].
5. **Pagina corta**: al massimo cinque righe, poi "Vedi tutte" in un foglio. Filtri, persone e modo di contare stanno in "Vista e filtri" [fatto].
6. **Da una voce al suo andamento**: toccando una categoria o una persona si aprono le sue spese, e da lì "Vedi l'andamento" [fatto].

## Mesi coperti

7. **Cosa sono**: un'opzione della spesa, "Mesi coperti". Una bolletta di due mesi si divide su due mesi nell'Analisi. Saldi, pareggio e data della spesa non cambiano [fatto].
8. **Di partenza**: spenta. Accesa, l'ultimo mese coperto è quello della data; con le frecce si sposta [fatto].
9. **Nella vista**: "Spese su più mesi" si può contare diviso sui mesi oppure tutto alla data [fatto].

## Ricorrenti

10. **Si ripete**: ogni 1, 2, 3, 4, 6 o 12 mesi, su una spesa o su un versamento. Da lì in poi entra da sola, con la sua data e i suoi mesi coperti [fatto].
11. **Chi la inserisce**: il primo telefono con il link di modifica che apre il conto. Se sono due insieme ne resta una sola, perché tutti scrivono lo stesso movimento [fatto].
12. **Avviso**: messaggio all'apertura, punto sulla campanella, voce nel Registro [fatto].
13. **Correggere**: cambiata l'ultima, "Anche le prossime" porta la correzione nella regola. Dal foglio Ricorrenti si cambia, si sospende, si toglie [fatto].
14. **Eliminata**: non torna. Ripresa dopo una pausa, quelle saltate non si recuperano. A conto chiuso non entra nulla: riaprendo entrano quelle saltate, fino a 24 mesi [fatto].
15. **A mano**: quelle riconosciute dalla descrizione restano, con "Da segnare" [fatto].

## Registro

16. **Codici**: ogni voce salva un codice e i suoi valori, e la frase nasce in lettura. Resta anche la frase italiana, per le app più vecchie. Nessuna traduzione [fatto].

## Limiti noti

17. **Avviso solo dentro l'app**: a telefono chiuso non arriva niente, e la ricorrente entra quando qualcuno che può modificare apre il conto. Una notifica vera chiede un lavoro sul servizio [da decidere].
18. **Aggiornare tutti**: un conto con ricorrenti automatiche passa alla versione 6 dei dati. Chi ha la 0.9.0 o meno legge "Aggiorna romana" e intanto non riceve le novità [da sapere].
19. **Mesi coperti e app vecchie**: la 0.9.0 li conserva senza mostrarli [da sapere].

## Per ripartire

20. **Prima cosa**: provare con due telefoni veri una ricorrente e la nuova Analisi, poi pubblicare.
21. **Inglese**: il primo dei tre passi è fatto; valutazione in `romana-inglese-valutazione.md`.
