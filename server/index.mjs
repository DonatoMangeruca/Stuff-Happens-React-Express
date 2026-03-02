// import
import express from 'express';
import morgan from 'morgan';
import {body, param, validationResult} from 'express-validator';
import cors from 'cors'

import passport from 'passport';
import LocalStrategy from 'passport-local';
import session from 'express-session';

import path from 'path';
import { fileURLToPath } from 'url';


// Imports dal DAO
import { getCards, getSituation, getUser, setAttiva, resetAttiva, salvaPartita, salvaRound, getCronologia } from './dao.mjs';

// Ricrea __dirname
// Converte import.meta.url (che è un URL) in un percorso di file locale. Questo permette di ottenere il percorso esatto del file corrente.
const __filename = fileURLToPath(import.meta.url);
//Estrae la directory del file a partire dal suo percorso
const __dirname = path.dirname(__filename);

// inizializza express
const app = new express();
const port = 3001;

// express-static per poter utilizzare le immagini
// Rende la cartella 'server' pubblicamente accessibile
app.use('/cards', express.static(path.join(__dirname, 'cards')));

// middleware
app.use(express.json());
app.use(morgan('dev'));


const corsOptions = {
  origin: 'http://localhost:5173',
  optionsSuccessState: 200,
  credentials: true
};

app.use(cors(corsOptions));


// Aggiunta di Passport e Session per l'Autenticazione
passport.use(new LocalStrategy(async function verify(username, password, cb) {
  const user = await getUser(username, password);
  if(!user)
    return cb(null, false, 'Incorrect username or password.');
    
  return cb(null, user);
}));

passport.serializeUser(function (user, cb) {
  cb(null, user);
});

passport.deserializeUser(function (user, cb) {
  return cb(null, user);
});

const isLoggedIn = (req, res, next) => {
  if(req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({error: 'Not authorized'});
}

app.use(session({
  secret: "shhhhh... it's a secret!",
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.authenticate('session'));



/* ROUTES */
// GET /api/cards
app.get('/api/cards', async (req, res) => {
  try {
    const cards = await getCards();
    res.status(200).json(cards);
  } catch (error) {
    console.error("Errore nel recupero delle carte:", error);
    res.status(500).json({ error: "Errore interno del server" });
  }
})

// GET /api/situation
app.get('/api/situation', async (req, res) => {
  try {
    const situation = await getSituation();
    res.status(200).json(situation);
  } catch (error) {
    console.error("Errore nel recupero delle situazioni:", error);
    res.status(500).json({ error: "Errore interno del server" });
  }
});


// PUT /api/set-attiva - aggiorna il campo "attiva" per più situazioni
app.put('/api/set-attiva',
  body('carte').isArray({min:1, max:3}).withMessage("'carte' deve essere un array non vuoto"), 
  async (req, res) => {
    const errors = validationResult(req);
    if(!errors.isEmpty())
      return res.status(422).json({error: errors.array()});

  try {
    const { carte } = req.body;

    // In result salvo il numero di righe aggiornate con this.changes nel DAO
    const result = await setAttiva(carte);
    res.status(200).json({ success: true, updated: result });

  } catch (err) {
    console.error("Errore in /api/set-attiva:", err);
    res.status(500).json({ error: "Errore interno del server" });
  }
});


// PUT /api/reset-attiva - aggiorna il campo "attiva" a 0 per più situazioni 
app.put('/api/reset-attiva',
  // NEL CASO SI ESCA (Mediante Refresh della Pagina) DAL GIOCO avrò almeno 3 carte settate come ATTIVA
  body('carte').isArray({min:3, max:8}).withMessage("'carte' deve essere un array di almeno 3 elementi e al massimo 8 elementi"), 
  async (req, res) => {
    const errors = validationResult(req);
    if(!errors.isEmpty())
      return res.status(422).json({error: errors.array()});
  
  try{
    const { carte } = req.body;

  // Chiama una funzione nel DAO
    const result = await resetAttiva(carte);
    res.status(200).json({ success: true, updated: result });

  } catch (err) {
    console.error("Errore in /api/reset-attiva:", err);
    res.status(500).json({ error: "Errore interno del server" });
  }
});

// POST /api/salva-partita - salva la partita per l'utente loggato
app.post('/api/salva-partita', isLoggedIn, 
  body('esito').isString().withMessage("'esito' è richiesto e deve essere una stringa"),
  body('carteIniziali').isArray({ min: 3, max:3 }).withMessage("'carteIniziali' deve essere un array non vuoto"),
  body('carteRaccolte').isInt({ min: 3, max:6 }).withMessage("'carteRaccolte' deve essere un numero intero compreso tra 3 e 6"), 
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    try {
    const { esito, carteIniziali, carteRaccolte } = req.body;
    const idUtente = req.user.id;

    // Usa il DAO per salvare nel DB (crealo sotto)
    const id = await salvaPartita({
      idUtente,
      esito,
      carteIniziali,
      carteRaccolte: carteRaccolte || 0,
      dataGiocata: new Date().toISOString()
    });

    res.status(201).json({ id });
  } catch (error) {
    console.error("Errore salvataggio partita:", error);
    res.status(500).json({ error: "Errore interno del server" });
  }
});


// POST /api/salva-round
app.post("/api/partite/:pid/rounds", isLoggedIn, 
  param('pid').isInt({ min: 1 }).withMessage("'pid' deve essere un intero positivo"),
  body('rounds').isArray({ min: 1 }).withMessage("'rounds' deve essere un array non vuoto"),
  body('rounds.*.numero_round').isInt({ min: 1 }).withMessage("'numero_round' deve essere un intero positivo"),
  body('rounds.*.sid').isInt({ min: 1 }).withMessage("'sid' deve essere un intero positivo"),
  body('rounds.*.situazione_sfortunata').isString().withMessage("'situazione_sfortunata' deve essere una stringa"),
  body('rounds.*.vinta').isInt({ min: 0, max: 1 }).withMessage("'vinta' deve essere 0 o 1"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const uid = req.user.id;
    const pid = req.params.pid;
    const { rounds } = req.body;

    try {
      for (const r of rounds) {
        await salvaRound({
          uid,
          pid,
          numero_round: r.numero_round,
          sid: r.sid,
          situazione_sfortunata: r.situazione_sfortunata,
          vinta: r.vinta
        });
      }

      res.status(201).json({ success: true });
    } catch (err) {
      console.error("Errore durante il salvataggio dei round:", err);
      res.status(500).json({error: "Errore interno del server"});
    }
  });

// GET /api/cronologia -> restituisce le statistiche dei round per l’utente loggato
app.get('/api/cronologia', isLoggedIn, async (req, res) => {
  try {
    const stats = await getCronologia(req.user.id);
    res.json(stats);
  } catch (error) {
    console.error("Errore nel recupero delle statistiche round:", error);
    res.status(500).json({ error: "Errore interno del server" });
  }
});




// ROUTE PER LA GESTIONE DI LOGIN, INFO SULL'UTENTE LOGGATO E LOGOUT
// POST /api/sessions
app.post('/api/sessions', passport.authenticate('local'), function(req, res) {
  try{
    return res.status(201).json(req.user);
  }
  catch(error) {
    console.error("Errore durante il login:", error);
    res.status(500).json({ error: "Errore interno del server" });
  }
  });

// GET /api/sessions/current
app.get('/api/sessions/current', (req, res) => {
  try{
    if(req.isAuthenticated()) {
      res.json(req.user);}
    else
      res.status(401).json({error: 'Not authenticated'});
    }
  catch(error){
    console.error("Errore nel recupero dell'utente autenticato:", error);
    res.status(500).json({ error: "Errore interno del server" });
  }
});

// DELETE /api/sessions/current
app.delete('/api/sessions/current', (req, res) => {
  try{
    req.logout(() => {
    res.status(204).end();
  });
  }
  catch(error){
    console.error("Errore in fase di logout:", error);
    res.status(500).json({ error: "Errore interno del server" });
  }
});


// activate the server
app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
