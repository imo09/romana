# romana - handoff 0.9.0

Registro in alto, elenco più comodo, analisi dei costi per la casa e le spese ricorrenti, difese sul link "partecipa" e contro la perdita dei dati. Quello che qui non è detto resta come in `romana-handoff-0.8.md`; formato e richieste in `romana-accordo-0.7.md`. Il programma del servizio non è cambiato: non va ricaricato.

## Conto

1. **Registro in alto**: un pulsante nella barra del conto apre lo stesso Registro di prima. Resta anche nel foglio del conto [fatto].
2. **Elenco**: ogni giorno mostra 3 movimenti, poi "Altri 5", poi "Vedi tutti", che apre il giorno intero in un foglio dal basso. Fino a 9 movimenti "Altri" li apre tutti, senza il secondo passaggio [fatto].
3. **Chi dà a chi**: nomi in grassetto, importi e resto come prima [fatto].

## Analisi

4. **Scelta**: nessun modulo a parte. Un appartamento è un conto che resta aperto; le bollette sono spese con una categoria. Un modulo separato avrebbe doppiato saldi, proposte, unione fra telefoni e prove, per gli stessi dati [deciso].
5. **Scheda Analisi**: terza voce in basso, accanto a Movimenti e Saldi. Il pulsante + sta a destra [fatto].
6. **Periodi**: Mese, Anno, Tutto, Date. Il grafico va per giorno, settimana, mese o anno secondo la durata; toccando una barra il resto si restringe a quella [fatto].
7. **Filtri**: categorie e persone si sommano fra loro e con il periodo. Delle persone conta la loro parte, oppure quanto hanno pagato [fatto].
8. **Confronto**: con il mese o l'anno prima, solo se i dati lo coprono; a periodo in corso si confrontano gli stessi giorni [fatto].
9. **Categorie della casa**: dodici nuove, riconosciute dalla descrizione o scelte a mano. Scelte a mano portano i dati alla versione 5: chi ha un'app più vecchia legge "Aggiorna romana" [fatto].
10. **Ricorrenti**: stessa descrizione in almeno tre mesi diversi. Mostra ogni quanto torna, la media, l'ultima volta e se manca; toccandola si segna di nuovo con la data di oggi [fatto].
11. **"Dove sono andati i soldi"** è passato da Saldi ad Analisi [fatto].
12. **Terzo esempio**: "Appartamento", tre persone e quattordici mesi di spese [fatto].

## Sicurezza dei dati

13. **Casi e difese**: in `romana-dati-e-link.md`.
    - **Salvataggi senza fine**: chiusi due casi, uno già presente nella 0.8.1 (proposta ritirata prima che la leggesse chi modifica) e uno fra telefoni con versioni diverse [fatto].
    - **Prova dedicata**: `prove/telefoni.test.mjs`, 35 controlli su più telefoni, anche fermi alla 0.8.1 [fatto].

## Limiti noti

14. **Competenza**: una bolletta di due mesi conta tutta nel mese della sua data [da sapere].
15. **Ricorrenti**: si propongono, non si inseriscono da sole; due descrizioni diverse per la stessa spesa contano come due [da sapere].
16. **Telefoni con la 0.8.1**: chi modifica da lì non controlla il segno del telefono sulle proposte. Le difese valgono quando chi modifica ha la 0.9.0 [da sapere].

## Per ripartire

17. **Prima cosa**: provare con due telefoni veri la scheda Analisi, le date e l'avviso sul link da salvare.
18. **Inglese**: valutazione in `romana-inglese-valutazione.md`, niente di fatto nell'app.
