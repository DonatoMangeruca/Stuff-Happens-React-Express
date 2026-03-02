[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/uNTgnFHD)
# Exam #1: "Gioco della Sfortuna"
## Student: s346354 MANGERUCA DONATO 

## React Client Application Routes

- Route `/`: 
  - Contenuto della Pagina: Home Page della mia applicazione React.
  - Scopo: Serve da entry point per l'applicazione React.
    Mostrerà la navbar, un messaggio di benvenuto (differenziato se l'utente è loggato o meno) e 2 bottoni (se loggato 1 per aprire il profilo utente e 1 per giocare una nuova partita, altrimenti 1 per fare il login e 1 per giocare una partita demo).
- Route `/regole`: 
  - Contenuto della Pagina: Istruzioni che illustrano come giocare.
  - Scopo: Schermata che illustra le regole del gioco.
- Route `/cronologia`: 
  - Contenuto della Pagina: Profilo Utente contenente la Cronologia.
  - Scopo: Se l'utente è loggato mostra le informazioni sugli utenti (nome ed email) e se sono state disputate partite la Cronologia.
  Se l'utente non è loggato non sarà raggiungibile.
- Route `/nuova-partita`: 
  - Contenuto della Pagina: Serve per cominciare il gioco.
  - Scopo: Serve per giocare la partita.
  Se l'utente è loggato potrà fare una partita completa, altrimenti la partita sarà limitata a un solo round.
- Route `/login`: 
  - Contenuto della Pagina: Form per la gestione del Login e gestione del bottone di Logout.
  - Scopo: Form che Permette agli utenti di effetturare il login se non sono ancora loggati.
  Se l'utente è già loggato verrà reindirizzato alla Home Page.
- Route `*`: 
  - Contenuto della Pagina: Default Route.
  - Scopo: Se l'utente provasse ad aggiornare manualmente la URL, nel caso non ne inserisse una valida, verrebbe rimandato alla Default Route che mostra un messaggio di errore e un pulsante per tornare alla Homepage. 

## API Server

- GET `/api/cards`
  - Description: Genero 3 carte casuali dalla tabella
  - Request Parameters: Nessuno
  - response body content (200 ok): 
  ```
  [
  {
    "id": 40,
    "titolo": "Passi ore a cercare una fonte per la tesi e scopri che è disponibile solo in consultazione",
    "immagine": "/cards/immagine40.jpg",
    "data": "2025-06-09T22:00:00.000Z",
    "gravita": 78.5,
    "attiva": 0
  },
  ...
  ]
  ```
  - Error Response: 500 (Internal Server Error)
  

- GET `/api/situation`
  - Description: Genero 1 Situazione casuale
  - request parameters: Nessuno
  - response body content (200 ok):
  ```
  {
  "id": 38,
  "titolo": "Il professore ti fa una domanda specifica durante la lezione e tu non sai cosa rispondere",
  "immagine": "/cards/immagine38.jpg",
  "data": "2025-06-09T22:00:00.000Z",
  "gravita": 61.5,
  "attiva": 0
  }
  ``` 
  - Error Response: 500 (Internal Server Error)


- PUT `/api/set-attiva`
  - Description: Metto il campo attiva della tabella situazioni_sfortunate a 1, per evitare che al momento della generazione di nuove situazioni, si vada a scegliere una carta già uscita.
  - request parameters: Nessuno
  - request body:
  ```
  {
  "carte": [
    {"id": 1},
    {"id": 2},
    {"id": 3}
  ]
  }
  ```
  - response body (200 ok):
  ```
  {
    "success": true,
    "updated": 3 
  }
  ```
  - Error Responses: 422 (Unprocessable Entity), 500 (Internal Server Error)
  

- PUT `/api/reset-attiva`
  - Description: Riporto i campi attiva delle situazioni_sfortunate che ho settato a 1 durante la partita a 0
  - request parameters: Nessuno
  - request body:
  ```
  {
  "carte": [
    {"id": 1},
    {"id": 2},
    {"id": 3}
  ]
  }
  ```
  - response body:
  ```
  {
    "success": true,
    "updated": 3  // Fino a un massimo di 8
  }
  ```
  - Error Responses: 422 (Unprocessable Entity), 500 (Internal Server Error)
 

- POST `/api/salva-partita`
  - Description: Salva le informazioni relative alla partita.
  - request parameters: Nessuno
  - request body:
  ```
  {
    "esito": "vinta",
    "carteIniziali": ["Un tuo amico ti chiede appunti..., Rimani Bloccato nei corridoi..., La lezione viene annullata ..."],
    "carteRaccolte": 6 // Variabile da 3 a 6,
  }
  ```
  - response body (201 created):
  ```
  {
    "id": 14
  }
  ```
  - Error Responses: 401 (Unauthorized), 422 (Unprocessable Entity), 500 (Internal Server Error)
  

- POST `/api/salva-round/:cid/rounds`
  - Description: Salvo le informazioni relative ai rounds.
  - request parameters: cid (rappresenta l'id della Partita)
  - request body:
  ```
  {
  "rounds": [
    {
      "numero_round": 1,
      "sid": 39,
      "situazione_sfortunata": "Situazione negativa",
      "vinta": 1
    },
    {
      "numero_round": 2,
      "sid": 40,
      "situazione_sfortunata": "Altra situazione",
      "vinta": 0
    }, 
    ...
  ]
  }
  ```
  - response body (201 created):
  ```
  {
    "success": true
  }
  ```
  - Error Responses: 401 (Unauthorized), 422 (Unprocessable Entity), 500 (Internal Server Error) 
  

- GET `/api/cronologia`
  - Description: Mostro la Cronologia delle partite dell'utente attualmente loggato, ordinate per data. 
  - request parameters: Nessuno
  - response body (200 ok):
  ```
  [
    {
    "situazione_sfortunata": "Ti accorgi di aver dimenticato a casa il caricatore del laptop proprio quando la batteria sta per morire",
    "vinta": 0,
    "carteIniziali": [
      "Il professore ti fa una domanda specifica durante la lezione e tu non sai cosa rispondere",
      "Scopri che il corso che volevi frequentare è già al completo",
      "Non trovi parcheggio e arrivi in ritardo all'esame"
    ],
    "carteRaccolte": 4,
    "esito": "persa",
    "dataGiocata": "2025-06-18T09:13:21.032Z"
    },
    ...
  ]
  ```
  - Error Responses: 401 (Unauthorized), 500 (Internal Server Error)


- POST `/api/sessions`
  - Description: Gestisco il Login dell'utente.
  - request parameters: Nessuno
  - request body: 
  ```
  {
  "username": "aldobaglio@gmail.com",
  "password": "miapassword"
  }
  ```
  - response body (201 ok):
  ```
  {
  "id": 1,
  "username": "aldobaglio@gmail.com",
  "name": "Aldo Baglio"
  }
  ```
  - Error Responses: 401 (Unauthorized), 500 (Internal Server Error)

- GET `/api/sessions/current`
  - Description: Prendo le informazioni relative all'utente attualmente loggato.
  - request parameters: Nessuno
  - Response Body (200 ok):
  ```
  {
  "id": 1,
  "username": "aldobaglio@gmail.com",
  "name": "Aldo Baglio"
  }
  ```
  - Error Responses: 401 (Unauthorized), 500 (Internal Server Error)
  

- DELETE `/api/sessions/current`
  - Description: Gestisco il Logout dell'utente attualmente loggato.
  - Request Body: Nessuno
  - Response Body: Vuoto (204 No Content)
  - Error Responses: 500 (Internal Server Error)

## Database Tables

- Tabella `users` - contiene id (Autoincrementale, non nullo e unico), name (non nullo),
email (non nullo e unico), password e salt (non nulli) utili a cifrare la password.
- Tabella `partite` - contiene id (Autoincrementale, non nullo e unico), idUtente (come chiave esterna), esito (non nullo), carteIniziali (non nullo), carteRaccolte (settato di default a 0) e dataGiocata (non nullo)
- Tabella `round` - contiene id (Autoincrementale, non nullo e unico), pid, sid e uid (come chiavi esterne), numero_round e situazione_sfortunata (non nulli) e vinta (settata di default a 0)
- Tabella `situazioni_sfortunate` - contiene id (Autoincrementale, non nullo e unico), titolo, immagine, data, gravita (non nulli) e attiva (settato di default a 0)

## Main React Components

- `LoginForm` (in `AuthComponents.jsx`): 
  - Scopo: Permettere all'utente di autenticarsi, mediante un form di Login.
  - Funzionalità Principali:
    - Utilizzo di useActionState per la gestione del Form di Login.
    - Richiama la Funzione handleLogin (presente in App.jsx) utile a richiamare l'API per la gestione del Login
    - Contiene i box per inserire email e password, che verranno poi confrontati con la email e la password (opportunamente cifrata mediante sale) presenti in db.
- `LogoutButton` (in `AuthComponents.jsx`): 
  - Scopo: Permettere all'utente di autenticarsi, mediante un form di Login.
  - Funzionalità Principali:
    - Contiene il Bottone di Logout, utile per richiamare una funzione handleLogout (in APP.jsx) per gestire il logout dell'utente.
    - Una volta premuto, riporta l'utente alla Homepage ('/').
- `NuovaPartita` (in `NuovaPartita.jsx`): 
  - Scopo: Componente Smart che contiene la Logica del mio gioco, gestisce tutti gli stati utili per lo svolgimento della partita come: la Generazione delle Carte e delle Situazioni, La gestione del Timer e il Reset della Partita una volta finita.
  - Funzionalità Principali:
    - Contiene buona parte degli stati e delle funzioni utili allo svolgimento di una partita, tra cui la gestione della randomicità delle situazioni e delle carte.
    - Timer: Imposta e aggiorna un timer di 30 secondi per ogni round.
    - resetGame: Contiene la logica di reset del gioco al termine di ogni partita, per poter ripartire da uno stato 'pulito' all'inizio di ognuna.
- `Carte` (in `Carte.jsx`): 
  - Scopo: Componente di Presentazione del mio gioco, mi permette di visualizzare le Carte, le Situazioni e i pulsanti per inserire le situazioni nella posizione giusta.
  Contiene inoltre i messaggi di Fine Partita (vinta o persa) e il riepilogo della Partita.
  - Funzionalità Principali:
    - Contiene l'interfaccia grafica della partita in corso, che comprende le 3 carte e la situazione generata, i pulsanti di scelta per la posizione e un timer a vista.
- `Cronologia` (in `Cronologia.jsx`): 
  - Scopo: Contiene il Profilo utente, mostrando nome ed email dell'utente Loggato e la sua Cronologia.
  - Funzionalità Principali:
    - Mostra le informazioni sull'utente loggato (nome ed email).
    - Mostra la cronologia di tutte le partite disputate dall'utente, raggruppate per pid (id della partita) e ordinate per data.
    - La cronologia mostra l'esito della partita, la data, le descrizioni delle carte iniziali, i singoli round e se sono stati vinti o persi.
- `DefaultRoute` (in `DefaultRoute.jsx`): 
  - Scopo: Contiene un Messaggio di Errore, mostrato nel caso l'utente cerchi di forzare la URL, inserendo valori non validi.
  - Funzionalità Principali:
    - Contiene un messaggio di errore e un pulsante che rimanda l'utente alla Homepage
- `Home` (in `Home.jsx`): 
  - Scopo: Componente di Benvenuto nel Gioco "Gioco della Sfortuna"
  - Funzionalità Principali:
    - Visualizza un messaggio di benvenuto (personalizzato se l'utente è loggato), e dei pulsanti.
    - Se Loggato: ho i pulsanti "Vai al Profilo" e "Nuova Partita" altrimenti "Login" e "Nuova Partita"
- `NavHeader.jsx` (in `NavHeader.jsx`): 
  - Scopo: Barra di Navigazione dell'applicazione, contenente bottoni per la gestione del ritorno alla Homepage, per il Login, per aprire il proprio Profilo utente (se si è loggati) e per vedere le Regole di Gioco.
  - Funzionalità Principali:
    - Contiene la Barra di Navigazione con il titolo dell'applicazione (che riporta alla Home se cliccato) e vari pulsanti per navigare l'applicazione
    - Comprende il pulsante home, regole del gioco e login/logout (che varia se l'utente è loggato)
    - Se l'utente è loggato sarà allora visibile anche il pulsante per accedere al Profilo Utente.
- `Regole` (in `Regole.jsx`): 
  - Scopo: Fornisce le Regole del "Gioco della Sfortuna"
  - Funzionalità Principali:
    - Testo che illustra le regole del gioco

## Screenshot

![Screenshot](./img/Screenshot_Gioco.jpg)
![Screenshot](./img/Screenshot_Cronologia.jpg)


## Users Credentials

- username aldobaglio@gmail.com, password miapassword - (Utente che ha giocato le partite)
- username giacomoporetti@gmail.com, password miapassword2 - (Utente che NON ha giocato le partite)
