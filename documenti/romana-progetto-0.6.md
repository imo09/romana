# romana - progetto 0.6.0 e 0.7.0

Sequenza dei lavori dopo la 0.5.1, da sviluppare in una nuova chat con agenti. Lo stato di partenza è in `romana-handoff-0.5.md`. Dove i documenti dicono cose diverse vale questo, anche sui punti 65-72 di `romana-progetto-0.5.md` (valute).

**Stato al 24/12/2026**: fase A fatta, versione 0.6.0 in prova (`romana-handoff-0.6.md`). La fase B aspetta il via dell'autore. Per i punti 11, 16, 61, 62, 66, 75 e 76 valgono le proposte scritte qui [deciso].

## Decisioni

1. **Link statici**: abbandonati. Un link che porta una copia del conto che non si aggiorna è giudicato pericoloso [deciso].
2. **Conto online**: servizio su Cloudflare [deciso].
3. **Tutto gratuito**: nessuna versione a pagamento. Decade il premium di "romana Insieme" [deciso].
4. **Ordine**: prima tutte le modifiche all'app, poi Cloudflare [deciso].
5. **Entrano**: valute, percentuali, "ho pagato" di chi partecipa, foto degli scontrini, codice QR [deciso].
6. **Marchio e scritta**: scelti, versione 1.0 (variante 27a), già inseriti nell'app con la 0.5.1. Misure ai punti 24-25 [fatto].
7. **Pubblicazione**: la 0.5.0 non si pubblica. Si va online con la 0.7.0 [proposto].

## Perché due fasi

8. **Fase A, 0.6.0**: ciò che cambia calcoli e dati, e funziona su un solo telefono. Farlo prima evita di cambiare il formato quando i conti sono già online.
9. **Fase B, 0.7.0**: ciò che ha bisogno del servizio. Foto e QR stanno qui: una foto non entra in un link, e un QR si legge bene solo se il link è corto.
10. **Condivisione nella fase A**: resta quella della 0.5.0 e non si rifinisce, perché la fase B la sostituisce.

## Preparazione

11. **Sorgente diviso**: oggi è un solo file, e due agenti non possono scriverci insieme. Si divide in stile, motore, icone, interfaccia e sincronizzazione, uniti da uno script breve come in folio e scorta. Il file pubblicato resta un `index.html` unico [proposto].
12. **Prova della divisione**: il file ricomposto deve superare le prove della 0.5.1 senza modifiche: 164 del motore, 1.462 a schermo, contrasti a 0.
13. **Accordo scritto**: prima del codice si fissano il formato dei dati e le richieste al servizio (nomi, contenuto, errori). È il disegno comune su cui lavorano gli agenti.

## Fase A - 0.6.0, modifiche all'app [fatto]

### A1. Valute

14. **Valuta del conto**: scelta alla creazione. Ogni movimento può averne un'altra, fra poche comuni più "Altra" a mano [deciso].
15. **Un solo binario**: saldi e pareggio nella valuta del conto; sul movimento si legge l'importo originale [deciso].
16. **Cambio**: uno per valuta e per conto, modificabile. In questa fase si scrive a mano; quello automatico arriva in B6 [proposto].
17. **Dove tocca**: motore, foglio del movimento, testo veloce, proposte ed effetto sui conti, Cassa, esportazioni.
18. **Fatto quando**: i saldi sommano a zero al centesimo anche con valute miste, e cambiando il cambio si ricalcola tutto.

### A2. Percentuali

19. **Divisione in percentuale**: la somma deve fare 100,00; il centesimo che avanza si assegna come nelle quote.
20. **Attenzione**: con le quote si ottiene già lo stesso risultato (50, 30, 20). Vedi punto 61.

### A3. "Ho pagato"

21. **A conto chiuso**: chi partecipa segna un pagamento del pareggio come fatto; diventa una proposta in attesa e chi ha il link di modifica la conferma.
22. **Eccezione**: a conto chiuso le altre proposte restano rifiutate; passa solo questa.
23. **Avviso**: la campanella di chi conferma dice "Marta ha segnato 25,00 a Luca".

### A4. Marchio e scritta [fatto nella 0.5.1]

24. **Marchio 1.0** [deciso]:
    - Uguale: due barre 32 x 13 separate da 2, tutti gli otto angoli a raggio 1,2 (non più 2,6 all'interno).
    - Tre archi a vela, da sinistra larghezza x altezza: 6,4 x 5,4 - 11,4 x 10 - 4 x 8; fianchi 2,9, pilastri 2,2.
    - Scritta: disegno derivato da Quattrocento Bold senza grazie, tutta entro l'altezza delle aste. È un tracciato, quindi nell'app non si aggiunge un carattere; sostituisce Poppins per il nome.
    - Testa dell'app: marchio e scritta accanto, senza riquadro. La scritta è alta quanto la barra con gli archi e allineata a quella.
    - Colori: ottone #E8A867; barra sotto e scritta #2A241E in chiaro, #F1EADC in scuro.
25. **Dove è stato messo**: testa della pagina, icona della scheda, quattro PNG, avvio, schermata vuota, "Siete pari", Informazioni. Nel codice `ARCHI`, `SEGNO`, `MARK`, `SCRITTA`, `LOGO`; dettagli in `romana-handoff-0.5.md`, sezione 0.5.1.

### A5. Chiusura della fase

26. **Consegna**: 0.6.0 con prove ampliate, copia di prova e handoff 0.6. Punto di fermata: l'autore prova e corregge prima della fase B.

## Fase B - 0.7.0, conto online

### B1. Prova tecnica breve

27. **Cosa si prova**: due telefoni, modifiche nello stesso momento, uno senza rete che poi rientra, un link "partecipa" che tenta di modificare.
28. **Fatto quando**: nessuna modifica persa, nessun doppione, tentativo respinto dal servizio. Se fallisce ci si ferma e si ridiscute.

### B2. Servizio

29. **Forma**: un programma piccolo (Worker) e un archivio (D1), nella cartella `server`, separata dall'app.
30. **Cosa conserva**: codice casuale del conto, contenuto cifrato, numero di versione, impronte delle chiavi, date. Le proposte stanno in una cassetta a parte, cifrate.
31. **Cifratura**: avviene sul telefono. La chiave sta nel link dopo il "#", che il browser non manda al servizio. È come un armadietto di cui solo il gruppo ha la chiave.
32. **Salvataggi insieme**: il servizio accetta un salvataggio solo se parte dall'ultima versione; altrimenti il telefono scarica, unisce con l'unione già esistente e riprova.
33. **Limiti contro gli abusi**: dimensione massima, numero di richieste, scadenza dei conti fermi (punto 63).

### B3. Link fissi e aggiornamento

34. **Nascita**: un conto resta sul telefono finché non si condivide; al primo "Condividi" va online e prende il suo link.
35. **Aggiornamento**: all'apertura, al ritorno sull'app, dopo ogni modifica e a intervalli mentre il conto è a schermo.
36. **Senza rete**: si lavora sulla copia del telefono; una scritta breve dice "Non ancora aggiornato" finché non si riallinea.
37. **Novità**: entrano da sole, la campanella le racconta.

### B4. Ruoli veri

38. **Due link, due chiavi**: con "modifica" si scrive il conto; con "partecipa" si legge e si aggiunge solo alla cassetta delle proposte. Lo controlla il servizio, non l'app.
39. **Rinnovo**: si rinnova un link alla volta; quello vecchio smette subito di funzionare. Chi resta deve ricevere il link nuovo. Chi è escluso conserva ciò che aveva già scaricato.

### B5. Cosa si toglie

40. **Spariscono**: link con il conto dentro, link delle proposte, "Invia proposte", anteprima da accettare a ogni arrivo, avviso delle modifiche perse, punto sul pulsante Condividi.
41. **Restano**: proposte, effetto sui conti, spunta e provenienza, "Accetta proposte", file e backup, esportazioni in testo ed Excel.
42. **Conti esistenti**: quelli già salvati si aprono e vanno online al primo "Condividi".

### B6. Cambio automatico

43. **Fonte**: tassi di riferimento della Banca centrale europea, presentati come cambio indicativo [deciso].
44. **Percorso**: li legge il servizio una volta al giorno e li passa all'app. Così l'app parla con un solo indirizzo e non serve un intermediario. Supera il punto 69 del piano 0.5 [proposto, lettura da verificare].

### B7. Foto degli scontrini

45. **Come**: una per movimento, ridotta sul telefono a circa 200 KB, cifrata prima di partire. Anche chi partecipa può allegarla a una proposta.
46. **Dove**: nell'archivio D1, che accetta righe fino a 2 MB. Con database gratuiti da 500 MB sono circa 2.500 foto per database [proposto].
47. **Sul telefono**: servono un archivio più capiente di quello attuale (IndexedDB) e lo scarico solo quando si apre la foto.

### B8. Codice QR

48. **Come**: in Condividi, un QR per ognuno dei due link, creato sul telefono. Si legge con la fotocamera, senza lettore dentro l'app.

### B9. Verifica e pubblicazione

49. **Prove**: motore, schermo, contrasti, servizio, compatibilità con i conti della 0.3.2 e successivi.
50. **Revisione indipendente**: sicurezza (cifratura, ruoli, dati ricevuti) ed esperienza d'uso, fatta da chi non ha scritto il codice.
51. **Testi**: Guida, icone "i" e nota sulla privacy: cosa va online, cifrato, per quanto tempo.
52. **Consegna**: file dell'app, cartella del servizio, guida di pubblicazione passo per passo, handoff 0.7.

## Cloudflare: limiti e passi

53. **Limiti gratuiti** (letti il 23/12/2026): Worker 100.000 richieste al giorno; D1 5 GB in totale, 500 MB per database, 100.000 righe scritte e 5 milioni lette al giorno. Oltre i limiti le richieste falliscono fino al giorno dopo; il piano a pagamento parte da 5 $ al mese.
54. **Indirizzo**: quello fornito da Cloudflare (`....workers.dev`). Un indirizzo sotto nautargo.com richiede il dominio gestito da Cloudflare, mentre oggi i DNS sono su Aruba. L'app resta su romana.nautargo.com con GitHub Pages.
55. **Conti e repository**: conto su dash.cloudflare.com [fatto]; repository `romana` [fatto, pubblico]; il servizio sta nello stesso repository, vedi punto 78.
56. **In fase B, l'autore, con guida**: carica i file del servizio nel repository, lo collega da "Workers e Pages", crea l'archivio D1, copia nella chat solo l'indirizzo pubblico.
57. **Mai in chat**: password, chiavi e token di Cloudflare o GitHub.

## Agenti

58. **Regola**: un solo agente scrive in ogni file; chi coordina unisce, prova e risponde all'autore.
59. **Divisione**:
    - Coordinatore: accordo scritto, unione, consegne.
    - Motore: valute, percentuali, "ho pagato", con le loro prove.
    - Interfaccia: schermate, dopo il motore di ogni lavoro.
    - Servizio: cartella `server`, con un Cloudflare simulato in locale. Può partire durante la fase A, appena fissato l'accordo.
    - Prove: copioni a più telefoni, compatibilità, contrasti.
    - Revisori: uno per la sicurezza, uno per l'esperienza d'uso, solo alla fine di ogni fase.
60. **Costo**: gli agenti accorciano i tempi ma consumano di più, perché ognuno rilegge i documenti. Si usano dove i lavori sono davvero separati, non per ogni modifica.

## Da decidere all'inizio [aperto]

61. **Percentuali**: (a) quarta scelta accanto a Uguale, Quote, Importi; (b) la voce Quote diventa "Quote o %" e mostra la percentuale di ognuno. Proposta: (b), meno scelte e meno codice.
62. **Chi conferma "ho pagato"**: (a) chi ha il link di modifica; (b) anche chi deve ricevere i soldi, pure se partecipa. Proposta: (a), più semplice da garantire.
63. **Conti fermi**: si cancellano dal servizio dopo (a) 12 mesi, (b) 24 mesi senza aperture; la copia sul telefono resta. Proposta: (b).
64. **Aggiornamento a schermo**: (a) controllo ogni 30 secondi circa; (b) dal vivo, immediato. Proposta: (a), più semplice; la (b) si aggiunge se serve.
65. **Link**: (a) due per conto, modifica e partecipa; (b) uno per persona, così se ne esclude una senza rimandare il link alle altre. Proposta: (a), perché basta un messaggio nel gruppo.
66. **Consegne**: (a) 0.6.0 e 0.7.0 con una fermata in mezzo; (b) una consegna sola alla fine. Proposta: (a).

Altri punti aperti e stato al 24/12/2026: punti 74-84.

## Da verificare

67. **Cloudflare**: lettura dei tassi BCE dal servizio, limiti di richieste per indirizzo.
68. **Telefono vero**: Indietro su Android, tastiera su iPhone, installazione, uso senza rete, fotocamera e QR.
69. **Perdita del link**: senza account, chi perde telefono e link recupera il conto solo da un'altra persona del gruppo o da un backup. Va detto nell'app.
70. **Marchi e nome**: verifiche sul nome e nome definitivo, prima di pubblicare.

## Per ripartire

71. **Documenti**: questo piano e `documenti/romana-handoff-0.5.md`.
72. **Sorgenti**: ramo `sviluppo` del repository `imo09/romana`, con app, prove, marchio 1.0 e documenti.
73. **Messaggio di apertura**:

```
Riparto da documenti/romana-progetto-0.6.md e documenti/romana-handoff-0.5.md.
Repository imo09/romana, ramo sviluppo. Non toccare main: va online.
Obiettivo: fase A (0.6.0), nell'ordine del piano, con agenti solo dove servono (punti 58-60).
Per i punti 11, 16, 61, 62, 66, 75 e 76 valgono le proposte scritte nel piano. Procedi.
Fermati alla fine della fase A: provo e ti do il via per la fase B.
```

## Registro dei punti aperti al 24/12/2026

Nessuno dei punti segnati [aperto] ha ancora una risposta. Le proposte sono consigli, non decisioni.

### Prima della fase A

74. **Già descritti sopra**: percentuali (61), chi conferma "ho pagato" (62), consegne (66), sorgente diviso (11), cambio scritto a mano nella 0.6.0 (16) [aperto].
75. **Valute pronte da scegliere**: (a) EUR, USD, GBP, CHF più "Altra"; (b) un elenco diverso. Proposta: (a) [aperto].
76. **Scelte già presenti nella 0.5.0**, punti 43-46 di `romana-handoff-0.5.md`: (a) confermate; (b) da cambiare, indicando quale. Proposta: (a) [aperto].

### Prima della fase B

77. **Già descritti sopra**: conti fermi (63), aggiornamento a schermo (64), link (65), pubblicazione solo con la 0.7.0 (7), percorso dei cambi (44), foto in D1 (46) [aperto].
78. **Dove sta il servizio**: cartella `server` nel repository `romana`, l'unico esistente. Il codice è pubblico, ma non contiene chiavi e i conti sono cifrati sul telefono [deciso].

### Senza una data

79. **Unione fra telefoni**: orologi sbagliati e telefono non aggiornato, punti 57-58 di `romana-handoff-0.5.md`; da riguardare nella prova tecnica B1 [aperto].
80. **Nome e marchi**: punto 70, da chiudere prima di pubblicare [aperto].

### Collegamenti

81. **GitHub, `romana`**: raggiungibile in lettura e scrittura. In `main` ci sono solo README e CNAME. Pages è già attivo e romana.nautargo.com risponde in https con la pagina provvisoria: ciò che si carica nel ramo `main` va online [fatto].
82. **Cloudflare, conto**: collegato e raggiungibile. Nome del conto registrato: `nautargo.workers.dev`, valido anche per servizi di altre app. Per il resto è vuoto: nessun Worker, nessun archivio D1, nessun dominio [fatto]. L'archivio va creato con la restrizione all'Unione europea, che si può indicare solo alla creazione [da fare in fase B].
83. **Ramo di lavoro**: sorgenti, prove, marchio e documenti nel ramo `sviluppo` dal 24/12/2026; `main` resta com'è fino alla pubblicazione, così nulla va online per sbaglio [fatto].
84. **Cloudflare**: il collegamento a GitHub si fa da "Workers e Pages" quando nel repository c'è già il servizio, anche minimo. Il nome del Worker deve coincidere con `name` nel file di configurazione, altrimenti la costruzione fallisce. Dopo, ogni caricamento aggiorna il servizio da solo [da fare].

## Decisioni del 24/12/2026 sulla fase B

85. **Aggiornamento a schermo** (punto 64) [deciso]: controllo ogni 10 secondi a conto aperto, e subito dopo ogni modifica, all'apertura e tornando sull'app. Dopo 5 minuti senza toccare nulla, ogni minuto.
86. **Conti fermi** (punto 63) [deciso]: (b), 24 mesi senza aperture.
87. **Link** (punto 65) [deciso]: (a), due per conto. Rinnovando "modifica" si rinnova anche "partecipa" (supera il punto 39).
88. **Pubblicazione** [deciso]: in due tempi, 0.7.0 con sincronizzazione e ruoli, 0.8.0 con cambi BCE, foto e codice QR.
89. **Cambi e foto** (punti 44 e 46) [deciso]: i cambi li legge il servizio una volta al giorno; le foto, cifrate, stanno nello stesso archivio.
