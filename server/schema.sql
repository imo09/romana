-- romana - archivio del servizio (Cloudflare D1, giurisdizione Unione europea)
CREATE TABLE IF NOT EXISTS conti (
  cod TEXT PRIMARY KEY,         -- codice casuale del conto, diverso dal suo id
  ver INTEGER NOT NULL,         -- cresce di uno a ogni salvataggio
  dati TEXT NOT NULL,           -- contenuto cifrato sul telefono
  hm TEXT NOT NULL,             -- impronta della chiave di modifica
  hp TEXT NOT NULL,             -- impronta della chiave per partecipare
  np INTEGER NOT NULL DEFAULT 0, -- cresce a ogni proposta arrivata
  creato INTEGER NOT NULL,
  visto INTEGER NOT NULL        -- ultima apertura, segnata al massimo una volta al giorno
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS conti_visto ON conti (visto);
CREATE INDEX IF NOT EXISTS conti_creato ON conti (creato);
CREATE TABLE IF NOT EXISTS prop (
  cod TEXT NOT NULL, id TEXT NOT NULL,
  n INTEGER NOT NULL,           -- valore di np quando è arrivata: dice se è cambiata dopo la lettura
  dati TEXT NOT NULL,           -- proposta cifrata sul telefono
  PRIMARY KEY (cod, id)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS tolti ( -- conti tolti dall'online: solo l'impronta di chi può rimetterli
  cod TEXT PRIMARY KEY, hm TEXT NOT NULL,
  t INTEGER NOT NULL
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS foto (
  cod TEXT NOT NULL, id TEXT NOT NULL,
  dati TEXT NOT NULL,           -- immagine cifrata sul telefono
  PRIMARY KEY (cod, id)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS cambi ( -- una riga sola: gli ultimi tassi di riferimento della Banca centrale europea
  k INTEGER PRIMARY KEY,
  data TEXT NOT NULL, x TEXT NOT NULL,
  t INTEGER NOT NULL            -- ultimo tentativo di lettura
);
