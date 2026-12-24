# romana - valutazione della versione inglese

Valutazione scritta sulla 0.9.0. Con la 0.10.0 è fatto il primo passo, i codici nei dati; di tradotto non c'è niente.

## Quanto c'è da tradurre

Conteggio automatico sui sorgenti della 0.9.0, quindi approssimato: circa 930 testi e 5.400 parole. Comprende le parole chiave delle categorie e i pezzi di frase.

| File | Testi | Parole |
|---|---|---|
| `interfaccia.js` | 660 | 4.400 |
| `motore.js` | 225 | 750 |
| `sincronizzazione.js` | 37 | 220 |
| `foto.js` | 7 | 70 |

## Punti critici, dal più delicato

1. **Registro**: le voci si salvano nei dati come frasi italiane ("ha aggiunto...") e il tipo si riconosce dalle prime parole (`VOCI` in `motore.js`). In un conto con due lingue ognuno leggerebbe la lingua di chi ha scritto. Serve salvare il tipo e i valori, e comporre la frase in lettura; le voci vecchie restano in italiano. Fatto nella 0.10.0 (`FRASI` in `motore.js`).
2. **Testi scritti nei dati**: "Quota iniziale", "Conto chiuso", "Proposte spente" e simili finiscono nel conto e li vedono tutti. Vanno sostituiti da un codice. Nella 0.10.0 l'app li riconosce (`FISSI`), ma nei dati resta il testo, per le app più vecchie.
3. **Categorie**: si riconoscono dalla descrizione con parole italiane. Servono parole inglesi accanto, non al posto: in una casa mista si scrive in tutte e due. Attenzione alle parole uguali con senso diverso.
4. **Testo veloce e dettatura**: "Anna 30 benzina" e le date a parole seguono l'italiano; la dettatura chiede `it-IT`. È la parte con più regole da riscrivere.
5. **Frasi composte**: singolare e plurale sono scritti sul posto ("1 spesa", "2 spese"), con pezzi uniti fra loro. Vanno riscritti come frasi intere.
6. **Numeri e date**: 1.234,56 diventa 1,234.56. Leggere gli importi scritti a mano è il rischio maggiore: "1.234" vale mille in una lingua e uno nell'altra. Il formato va legato alla lingua scelta, mai indovinato.
7. **Nomi vietati**: "Cassa" e simili non si possono usare come nomi; serve l'equivalente inglese in tutte e due le lingue.
8. **Aiuti e guida**: è la parte più lunga e va riscritta, non tradotta alla lettera. "Alla romana" in inglese non esiste: "split evenly" o "go Dutch" cambiano la battuta iniziale.
9. **Fuori dall'app**: lingua della pagina, descrizione nel manifest, titolo e anteprima dei link.
10. **Prove**: circa 290 controlli confrontano testi italiani. Restano in italiano; per l'inglese ne basta una serie più piccola.

## Strade

| | Cosa si fa | Vantaggi | Svantaggi |
|---|---|---|---|
| a | Un solo `index.html` con due dizionari, scelta in Impostazioni | Una app, un indirizzo, conti con lingue miste | File più pesante di circa 40 KB; ogni testo nuovo va scritto due volte |
| b | Due pagine generate dagli stessi sorgenti, `/` e `/en/` | File leggeri | Sullo stesso indirizzo i dati sono condivisi, ma i link e l'app nella Home puntano a una sola lingua |
| c | Traduzione automatica del browser | Nessun lavoro | Rompe nomi, importi e pulsanti: da escludere |

## Proposta

11. **Strada a**, in tre passi, ognuno pubblicabile da solo.
    - **Primo**: Registro e testi nei dati salvati come codici. Fatto nella 0.10.0, senza cambiare la versione dei dati.
    - **Secondo**: tutti i testi dell'interfaccia in un dizionario, solo italiano. Per chi usa l'app non cambia niente.
    - **Terzo**: dizionario inglese, numeri e date, categorie, testo veloce, guida.
12. **Controllo**: `unisci.js` si ferma se una voce manca in una delle due lingue.
13. **Lingua di partenza**: quella del telefono, con scelta in Impostazioni.
