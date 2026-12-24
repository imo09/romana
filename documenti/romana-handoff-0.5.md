# romana - handoff 0.5.0

App nautargo per dividere le spese di gruppo e tornare in pari, senza account e senza server. Web app installabile, prevista su romana.nautargo.com. Sostituisce `romana-handoff-0.4.md` e chiude i punti 1-64 di `romana-progetto-0.5.md`, che restano come storia. Il seguito è in `romana-progetto-0.6.md`, che prevale su questo documento dove dicono cose diverse.

**Dopo la consegna (23/12/2026)**: i link con dentro una copia del conto sono giudicati pericolosi e verranno sostituiti da un conto online su Cloudflare; la 0.5.0 non si pubblica; tutto resta gratuito.

## 0.5.1 (23/12/2026)

Due ritocchi grafici sulla 0.5.0, nessuna modifica a calcoli e dati. Dove i punti sotto parlano del logo o delle prove vale questa sezione.

- **Marchio 1.0**: marchio e scritta accanto nella testa (alti 28 px, senza riquadro); marchio e scritta sotto all'avvio e in Informazioni; solo marchio nella schermata vuota e in "Siete pari". Icona della scheda e quattro PNG dal pacchetto del marchio [fatto].
- **Nel codice**: `SEGNO` disegna le due barre; fermo è un tracciato unico con gli archi forati, in movimento (`mosso`) gli archi sono staccati e prendono il colore dello sfondo (`.ar`, scheda o avvio). `MARK` è il solo marchio, `LOGO('accanto' | 'sotto')` aggiunge la scritta. Barra sotto e scritta usano `--ink`, quindi seguono il tema [fatto].
- **Poppins**: tolto, serviva solo al nome. In `LICENZE.txt` al suo posto c'è Quattrocento, da cui deriva la scritta [fatto].
- **Pulsante +**: aveva un anello di 4 px del colore della barra, quasi invisibile in scuro ma evidente in chiaro. Tolto nei due temi: la linea della barra ora arriva fino al pulsante [fatto].
- **File**: "romana 0.5.1.zip" (9 file) e "romana 0.5.1 sorgenti e prove.zip", che contiene anche il marchio 1.0 [fatto].
- **Prove**: motore 164, schermo 1.462 (16 nuovi su marchio e +), contrasti 122 schermate a 0; nessun errore [fatto].

## Stato

1. **Versione**: 0.5.0, con i sette lavori del piano: ruoli, proposte, sicurezza, campanella, Cassa, elenco dei movimenti, logo [fatto].
2. **File**: `index.html` unico (circa 285 KB), `sw.js`, `manifest.webmanifest`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `CNAME`, `LICENZE.txt`, nello zip "romana 0.5.0.zip". Rispetto alla 0.4.0 cambiano `index.html`, `sw.js` (nome della cache) e i quattro PNG [fatto].
3. **Sorgenti**: "romana 0.5.0 sorgenti e prove.zip". `app/index.html` resta il sorgente unico, senza passo di costruzione [fatto].
4. **Prove**: 164 controlli del motore (erano 120) e 1.446 a schermo (erano 1.235), in Chrome a 390 x 844, 360 x 640, 320 x 568 e 1280 x 800, chiaro e scuro; nessun errore e nessuno scorrimento orizzontale. Contrasti: 122 schermate, 0 punti sotto soglia nei due temi [fatto].
5. **Compatibilità**: un conto lavorato nella 0.3.2 si riapre identico (totale, movimenti, saldi, pagamenti, Registro) dai dati salvati, dal link di modifica e da quello di sola lettura [fatto].
6. **Uso reale**: nessun gruppo usa ancora l'app e il sottodominio non esiste [deciso].

## Decisioni prese all'avvio (punti 53-58 del piano)

7. **Logo (53b)**: spazio 2, barre 13, ingombro 32 x 28 invariato. Il foglio di confronto è stato mandato con tre misure; senza risposta durante lo sviluppo è stata applicata la 1, quella consigliata. Superato dal marchio 1.0: punti 24-25 di `romana-progetto-0.6.md` [deciso].
8. **Anteprima (54b)**: per ogni conto ricevuto, anche "partecipa", solo se qualcosa cambia; si accetta o si rifiuta in blocco [deciso].
9. **Proposte spente (55a)**: quelle già arrivate restano da decidere [deciso].
10. **Campanella (56a)**: tutte le voci del Registro arrivate dagli altri [deciso].
11. **Rinnova i link (57a)**: Registro e proposte in attesa passano al conto rinnovato [deciso].
12. **Pagamenti (58)**: un pagamento spuntato non porta la spunta delle proposte [deciso].
13. **Modifiche non inviate al rinnovo**: se il link nuovo è di modifica si uniscono, con l'anteprima; se è "partecipa" si perdono, e l'app dice prima quante sono. Le proprie proposte in attesa restano. Corregge il punto 26 del piano [deciso].
14. **Correzione dopo l'approvazione**: la spunta resta e la "i" aggiunge "Modificato dopo l'approvazione", con data e ora [deciso].

## 1. Ruoli

15. **Regola unica**: decide il link. Chi ha il link di modifica aggiunge, cambia e approva; chi ha "partecipa" legge e propone. Spariti segno, sezione "Chi approva", interruttore "Approvato" [fatto].
16. **"Tu sei"**: solo saldo personale e firma. Chi partecipa lo sceglie al primo tentativo di proporre; chi modifica può anche non dirlo, e risulta "Qualcuno" [fatto].
17. **Spunta e provenienza**: solo sui movimenti nati o cambiati da una proposta. Aprendo il movimento, "Da una proposta approvata" porta a chi l'ha proposta, chi l'ha approvata e quando. Si legge anche a conto chiuso [fatto].

## 2. Proposte

18. **Effetto sui conti**: ogni proposta in attesa mostra differenze, totale, quanto c'è in cassa e saldo delle persone toccate, prima e dopo. Nelle prove, su 400 proposte casuali, coincide con quello che succede approvando [fatto].
19. **Persone**: chi partecipa propone una persona dal foglio del conto, oppure la nomina in una spesa (chip "+ Persona") o nel testo veloce: viaggia dentro la spesa ed entra quando la spesa è approvata. Se il nome c'è già nel conto vale quella persona, senza doppioni [fatto].
20. **Persona approvata da sola**: come per una persona aggiunta da chi modifica, si apre la scelta delle spese già segnate in cui entra [fatto].
21. **Chiusura**: la conferma dice "Rifiuti anche N proposte in sospeso"; la nota è "Conto chiuso". Una proposta che arriva a conto già chiuso risulta rifiutata allo stesso modo [fatto].

## 3. Sicurezza

22. **Accetta proposte**: interruttore nel conto. Spento, le proposte nuove restano fuori sia dal link breve sia dal "Link partecipa"; chi partecipa non vede più i tasti per proporre e può solo ritirare le sue [fatto].
23. **Rinnova i link**: identificativo nuovo; il conto ricorda quelli vecchi. Un link vecchio riaperto dice "Link vecchio: questo conto è stato rinnovato" e non crea doppioni, neanche da un backup [fatto].
24. **Ruolo dopo il rinnovo**: decide il link nuovo. Chi aveva la modifica e riceve "partecipa" non modifica più. Senza rinnovo, chi ha la modifica la conserva anche aprendo un link "partecipa" [fatto].
25. **Cosa cambia**: l'anteprima all'arrivo mostra effetto sui conti, movimenti nuovi, modificati ed eliminati, persone e impostazioni. Non compare al primo arrivo, se il conto è uguale, per le proposte (sono già in attesa) e per i backup con più conti. Ha sostituito l'Annulla dopo l'unione [fatto].
26. **Limite scritto nell'app**: sono cortesie, non protezioni; due rinnovi nello stesso momento creano due conti separati [fatto].

## 4. Campanella

27. **Cosa raccoglie**: proposte da decidere, esito delle proprie, voci del Registro arrivate dagli altri. L'esito di una propria proposta compare una volta sola. Al primo arrivo di un conto è tutto già letto; al massimo 30 voci [fatto].

## 5. Cassa

28. **Un interruttore**: "Cassa comune", uguale alla creazione e nel conto. Con "A testa" si scrive la quota per tutti e per ognuno si può mettere la sua: diventano versamenti "Quota iniziale" [fatto].
29. **Accesa dopo**: si spuntano le spese che erano pagate dal fondo, con l'avvertenza e l'effetto sui saldi prima della conferma. Se passano delle spese, l'avviso offre Annulla [fatto].
30. **Nomi vietati**: Cassa, Fondo, Comune, Cassa comune, Fondo comune, Tutti, senza badare a maiuscole e accenti [fatto].
31. **Esempi**: due, dalla schermata vuota e in fondo alla Guida [fatto].

## 6. Elenco dei movimenti

32. **Autore e ora**: sotto l'importo, "Anna 14:32"; nelle viste non divise per giorno c'è la data al posto dell'ora. I movimenti vecchi mostrano solo l'ora [fatto].
33. **Giorni**: tre più recenti e "Altri N"; con quattro si vedono tutti. La data apre e chiude il giorno e porta il totale delle spese [fatto].
34. **Vedi**: cerca, raggruppa (giorno, tipo, chi ha pagato, categoria, nessuno), ordina, filtro per persona. "Azzera" compare quando la vista è cambiata. Resta sul telefono [fatto].

## 7. Logo

35. **Misure**: griglia 48; barre 32 x 13 separate da 2; spigoli esterni 1,2, interni 2,6; archi invariati. Cambiati testa della pagina, icona della scheda, quattro PNG, avvio, "Siete pari" e foglio del marchio, che ora ha le misure a confronto [fatto].

## Formato dei dati

36. **Versione**: 3 con proposte, proposte spente, link rinnovati o movimenti nati da una proposta; 2 con la sola Cassa; 1 per il resto. Sopra 3 l'app dice "Aggiorna romana" [fatto].
37. **Campi nuovi**: nei movimenti `aut` (chi l'ha aggiunto) e `pr` (`da`, `c`, `chi`, `u`: chi e quando ha proposto e approvato); nel conto `noprop` con la sua ora in `uf`, ed `ex` (identificativi vecchi); proposte di tipo `persona` (`per`) e persone portate da una spesa (`pers`); nelle voci del Registro `q`, la proposta di cui parlano [fatto].
38. **Campi spariti**: `ap` nelle persone e `ok` nei movimenti; in lettura si ignorano [fatto].
39. **Proposte approvate**: perdono il contenuto, che è già nel movimento, così il link resta corto [fatto].
40. **Sul telefono**: `nov` (voci arrivate dagli altri) e `vista`, oltre a quelli di prima. Con un rinnovo passano tutti al conto nuovo [fatto].
41. **Chiave di archivio**: resta `pari.v1` [deciso].
42. **Lunghezza dei link**: un conto di prova con 4 persone e 30 spese sta in circa 2.350 caratteri, con 40 in circa 2.860 [fatto].

## Scelte fatte durante lo sviluppo, da confermare

43. **Ora di un movimento proposto**: autore e ora sono quelli di chi ha proposto, non dell'approvazione. Nell'elenco sta quindi al posto dell'ora in cui è stato proposto [aperto].
44. **Ordine e gruppi**: scegliendo un ordine diverso dalla data, il raggruppamento per giorno diventa "Nessuno", così l'elenco è davvero dal più alto al più basso. "Nessuno" è una voce in più rispetto al piano [aperto].
45. **Limite dei tre movimenti**: vale solo nella vista di partenza; cercando o filtrando si vede tutto [aperto].
46. **Persone in attesa**: nel foglio della spesa chi partecipa vede già le persone che ha proposto, ma "Tutti" in partenza non le comprende [aperto].

## Pubblicazione

I passi restano validi per la 0.7.0; la 0.5.0 non si pubblica.

47. **Repository**: su GitHub crea il repository `romana` e carica nella radice i 9 file di "romana 0.5.0.zip".
48. **Pages**: Settings > Pages > Deploy from a branch > main / root.
49. **Dominio**: su Aruba, record CNAME `romana` verso `imo09.github.io`; il file CNAME è già nello zip; poi in Pages spunta "Enforce HTTPS".

## Copia di prova

50. **Tre telefoni**: con i ruoli decisi dal link, in un solo browser non si potevano più provare. La copia ha in alto una striscia con i telefoni 1, 2 e 3, ognuno con i suoi dati; un link condiviso da uno si apre sugli altri con "Apri il link del N". La striscia esiste solo lì, non nei 9 file; la crea `prove/copia_prova.py` [fatto].
51. **Cosa lì non va**: scarico dei file, dettatura, installazione e uso senza rete [da sapere].

## Punti aperti

52. **Telefono vero**: tasto Indietro di Android, tastiera nei fogli su iPhone, "Incolla", condivisione dei link e dei file, app dalla schermata Home [da verificare].
53. **Sito pubblicato**: installazione, uso senza rete e avviso di nuova versione, in https [da verificare].
54. **Link lunghi**: quanto regge WhatsApp vicino e oltre 6.000 caratteri [da verificare].
55. **Marchi**: verifiche sul nome prima di pubblicare [da verificare].
56. **Nome definitivo**: "romana" è scelto "per ora" [aperto].
57. **Orologi**: nell'unione vince la modifica con l'ora più recente; con l'ora di un telefono sbagliata può vincere quella vecchia [aperto].
58. **Telefono non aggiornato**: chi non ha ancora ricevuto una persona nuova e divide "tra tutti" la esclude senza saperlo [aperto].
59. **Pagamenti di chi partecipa**: a conto chiuso chi partecipa non può segnalare "ho pagato", deve dirlo a voce [proposto].
60. **Percentuali, foto degli scontrini, codice QR** [proposto].
61. **"romana Insieme"**: superato dal conto online gratuito, fase B di `romana-progetto-0.6.md` [deciso].

## Per ripartire: 0.6.0 e 0.7.0

62. **Documenti**: `romana-progetto-0.6.md` (sequenza dei lavori) e questo handoff.
63. **Sorgenti**: ramo `sviluppo` del repository `imo09/romana` (dal 24/12/2026), al posto dello zip.
64. **Prove di partenza**: 164 del motore, 1.462 a schermo, contrasti a 0 nei due temi; vanno rifatte e ampliate, senza regressioni.
