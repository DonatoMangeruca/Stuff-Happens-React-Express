// Import del Model
import { Cards } from "../../../server/CardsModels.mjs";

const SERVER_URL = "http://localhost:3001";

// GET /api/questions
const getCards = async () => {
  const response = await fetch(SERVER_URL + "/api/cards");
  if(response.ok) {
    const cardsJson = await response.json();
    return cardsJson.map(c => new Cards(c.id, c.titolo, `${SERVER_URL}${c.immagine}`, c.data, c.gravita, c.attiva));
  }
  else
    throw new Error("Internal server error");
}

// GET /api/situation
const getSituation = async () => {
  const response = await fetch(SERVER_URL + "/api/situation");
  if(response.ok) {
    const cardsJson = await response.json();
    return new Cards(cardsJson.id, cardsJson.titolo, `${SERVER_URL}${cardsJson.immagine}`, cardsJson.data, cardsJson.gravita, cardsJson.attiva);
  }
  else
    throw new Error("Internal server error");
}

// PUT /api/set-attiva
const setAttiva = async (carte) => {
  const response = await fetch(SERVER_URL + "/api/set-attiva", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      carte: carte.map(c => ({ id: c.id }))  
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error("Errore nell'aggiornamento batch: " + errText);
  }

  return await response.json();
};

// PUT /api/reset-attiva
const resetAttiva = async (carte) => {
  const response = await fetch(SERVER_URL + "/api/reset-attiva", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      carte: carte.map(c => ({ id: c.id }))
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error("Errore nell'aggiornamento batch" + errText);
  }

  return await response.json();
};

// POST /api/salva-partita
const salvaPartita = async (partita) => {
  const response = await fetch(SERVER_URL + "/api/salva-partita", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: 'include',
    body: JSON.stringify(partita)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error("Errore salvataggio partita: " + errText);
  }

  return await response.json();  // opzionale, se il server restituisce qualcosa
};

// POST /api/partite/:pid/rounds
const salvaRound = async (pid, rounds) => {
  const response = await fetch(SERVER_URL + `/api/partite/${pid}/rounds`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({rounds})
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error("Errore salvataggio round: " + errText);
  }

  return await response.json();
};

// GET /api/cronologia
const getCronologia = async () => {
  const response = await fetch(SERVER_URL + "/api/cronologia", {
    credentials: "include"
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error("Errore nel recupero delle statistiche round: " + errText);
  }

  return await response.json();
};



// API PER LA GESTIONE DEL LOGIN, PER OTTENERE INFO SULL'UTENTE E DEL LOGOUT

// POST /api/sessions
const logIn = async (credentials) => {
  const response = await fetch(SERVER_URL + '/api/sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(credentials),
  });
  if(response.ok) {
    const user = await response.json();
    return user;
  }
  else {
    const errDetails = await response.text();
    throw errDetails;
  }
};

// GET /api/sessions/current
const getUserInfo = async () => {
  const response = await fetch(SERVER_URL + '/api/sessions/current', {
    credentials: 'include',
  });
  const user = await response.json();
  if (response.ok) {
    return user;
  } else {
    throw user;  // an object with the error coming from the server
  }
};

// DELETE /api/sessions/current
const logOut = async() => {
  const response = await fetch(SERVER_URL + '/api/sessions/current', {
    method: 'DELETE',
    credentials: 'include'
  });
  if (response.ok)
    return null;
}



const API = { getCards, getSituation, setAttiva, resetAttiva, salvaPartita, salvaRound, getCronologia, logIn, getUserInfo, logOut };
export default API;