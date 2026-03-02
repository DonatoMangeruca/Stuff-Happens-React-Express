import sqlite from 'sqlite3'
import crypto from 'crypto'

import { Cards } from './CardsModels.mjs';


// Apertura del DB
const db = new sqlite.Database('db.sqlite', (err) => {
    if(err) throw err;
    console.log("Connesso Correttamente al DB!");
});



// Stampa le 3 Carte Iniziali
export const getCards = () => {
    return new Promise((resolve, reject) => {

        const resetSql = 'UPDATE situazioni_sfortunate SET attiva = 0';
        db.run(resetSql, [], (resetErr) => {
            if (resetErr) {
                reject(resetErr);
                return;
            }

            // Ora prendo 3 carte random
            const sql = 'SELECT * FROM situazioni_sfortunate WHERE attiva=0 ORDER BY RANDOM() LIMIT 3';
            db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const carte = rows
                        .map((c) => new Cards(c.id, c.titolo, c.immagine, c.data, c.gravita, c.attiva))
                        .sort((a,b) => a.gravita - b.gravita);
                    resolve(carte);
                }
            });
        });
    });
};


// Ottieni una Nuova Situazione per ogni Round
export const getSituation = () => {
    return new Promise((resolve, reject) => {
        const sql = 'SELECT * FROM situazioni_sfortunate WHERE attiva=0 ORDER BY RANDOM() LIMIT 1';
        db.get(sql, [], (err, row) => {
            if(err)
                reject(err);
            else
                {
                    const carta = new Cards(row.id, row.titolo, row.immagine, row.data, row.gravita, row.attiva);                    
                    resolve(carta);
                }
        })
    })
}



// Setta attiva a 1, una volta che la carta è stata selezionata
export const setAttiva = (carte) => {
  return new Promise((resolve, reject) => {
    if (!Array.isArray(carte) || carte.length === 0) {
      return reject(new Error("Nessuna carta valida da attivare"));
    }

    const ids = carte.map(c => c.id);
    const placeholders = ids.map(() => '?').join(', ');
    const sql = `UPDATE situazioni_sfortunate SET attiva = 1 WHERE id IN (${placeholders})`;

    db.run(sql, ids, function(err) {
      if (err) {
        console.error("Errore durante l'aggiornamento delle situazioni attive:", err);
        reject(err);
      } else {
        resolve(this.changes); // numero di righe aggiornate
      }
    });
  });
};



// A fine partita risetto attiva delle carte uscite a 0
export const resetAttiva = (carte) => {
  return new Promise((resolve, reject) => {
    if (!Array.isArray(carte) || carte.length === 0) {
      return reject(new Error("Nessuna carta valida da resettare"));
    }

    const ids = carte.map(c => c.id);
    const placeholders = ids.map(() => '?').join(', ');
    const sql = `UPDATE situazioni_sfortunate SET attiva = 0 WHERE id IN (${placeholders})`;

    db.run(sql, ids, function(err) {
      if (err) {
        console.error("Errore durante il reset attiva delle carte:", err);
        reject(err);
      } else {
        resolve(this.changes);
      }
    });
  });
};



// Alla fine della Partita, se l'utente è loggato, la salvo
export const salvaPartita = (partita) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO partite (idUtente, esito, carteIniziali, carteRaccolte, dataGiocata)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.run(sql, [
      partita.idUtente,
      partita.esito,
      JSON.stringify(partita.carteIniziali),
      partita.carteRaccolte,
      partita.dataGiocata
    ], function (err) {
      if (err) {
        console.error("Errore durante l'inserimento della partita:", err);
        reject(err);
      } else {
        resolve(this.lastID); // ULTIMO ID Autoincrementato dopo la INSERT
      }
    });
  });
};


// Alla fine della Partita, se l'utente è loggato, salvo tutti i round usciti
export const salvaRound = (round) => {

  return new Promise((resolve, reject) => {
    const sql=`INSERT INTO round(pid, numero_round, sid, situazione_sfortunata, vinta, uid)
    VALUES(?, ?, ?, ?, ?, ?)`;
    db.run(sql, [
      round.pid, round.numero_round, round.sid, round.situazione_sfortunata, round.vinta, round.uid
    ], (err) => {
      if (err) {
        console.error("Errore durante l'inserimento della partita:", err);
        reject(err);
      } else {
        resolve();
      }
    })
  })
}



// Ottengo la cronologia dell'utente loggato, ordinati per data
export const getCronologia = (uid) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT   
        p.id AS pid,
        r.situazione_sfortunata,
        r.vinta, 
        p.carteIniziali,
        p.carteRaccolte, 
        p.esito,
        p.dataGiocata
      FROM user u
      JOIN partite p ON p.idUtente = u.id
      JOIN round r ON r.pid = p.id
      WHERE u.id = ?
      ORDER BY p.dataGiocata DESC, r.pid, r.numero_round
    `;

    db.all(sql, [uid], (err, rows) => {
      if (err) {
        console.error("Errore durante la lettura dei round con partite:", err);
        reject(err);
      } else {
        const parsed = rows.map(r => ({
          ...r,
          carteIniziali: JSON.parse(r.carteIniziali)
        }));
        resolve(parsed);
      }
    });
  });
};





// Prendi dal DB l'utente che corrisponde alla mail inserita
// Il controllo della Password viene fatto all'interno per un discorso di sicurezza

export const getUser = (email, password) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM user WHERE email = ?';
    db.get(sql, [email], (err, row) => {
      if (err) { 
        reject(err); 
      }
      else if (row === undefined) { 
        resolve(false); 
      }
      else {
        const user = {id: row.id, username: row.email, name: row.name};
        
        crypto.scrypt(password, row.salt, 32 , function(err, hashedPassword) {
          if (err) reject(err);
          if(!crypto.timingSafeEqual(Buffer.from(row.password, 'hex'), hashedPassword))
            resolve(false);
          else
            resolve(user);
        });
      }
    });
  });
};
