// Import di React
import { useEffect, useState } from 'react';

// Import dell'API
import API from '../API/API.mjs';

// Import Componenti
import Carte from './Carte';

const SERVER_URL = "http://localhost:3001";

function NuovaPartita(props){

    // Stato per la gestione delle carte
    const [carte, setCarte] = useState([]);
    
    // Stato per la gestione delle carte Iniziali
    const [carteInizio, setCarteInizio] = useState([]);

    //Gestisco la generazione di una nuova carta
    const [situazione, setSituazione] = useState([]);

    // Stati per gestire Risposte Giuste e Risposte Sbagliate
    const [giusta, setGiusta] = useState(0);
    const [errore, setErrore] = useState(0);

    // Stati per il Timer del Gioco
    const [tempoRimanente, setTempoRimanente] = useState(30);
    const [timerAttivo, setTimerAttivo] = useState(true);

    // Stati per il termine del Round
    const [roundTerminato, setRoundTerminato] = useState(false);

    // Stato per Salvare la Partita
    const [salvata, setSalvata] = useState(false);

    // Stato per salvare i Rounds
    const [rounds, setRounds] = useState([]);



    //Generazione di Tutte le Carte
    const getCards = async() => {
        const carte = await API.getCards();  
        setCarte(carte);
        setCarteInizio(carte);
        try {
            const result = await API.setAttiva(carte);  // attiva tutte le carte lato server
        } catch (err) {
            console.error("Errore durante setAttiva:", err);
        }
        return carte;
    };

    //Generazione di una Situazione Unica
    const getUniqueSituation = async (carteEsistenti) => {
        let situazione;
        do {
            situazione = await API.getSituation();
            } 
            while (carteEsistenti.some(c => c.id === situazione.id));
        setSituazione(situazione);
        return situazione;
    };

    // All'apertura della Route, faccio resetGame per pulire gli stati e iniziare il gioco
    let didInit = false;
        useEffect(() => {
            if(!didInit){
                didInit = true;
                resetGame();
            }
         }, []);

    // FUNZIONE per Terminare la PARTITA
    const terminaPartita = (esito) => {
        if (!salvata) {
            setSalvata(true);
            props.setPartitaTerminata(true);
            salvaPartita(esito);
        }
    };

    // FUNZIONE per il Salvataggio della Partita
    const salvaPartita = async (esito) => {
        if (!props.loggedIn || !props.user) return;

        const partita = {
            esito: esito,
            carteIniziali: carteInizio.map(c => c.titolo),
            carteRaccolte: carte.length  
        };

        try {
            const result = await API.salvaPartita(partita);

            // result.id sarebbe pid (id della partita) restituito dal DAO come this.lastID
            await API.salvaRound(result.id, rounds);    
            const resultReset = await API.resetAttiva([
                ...carteInizio,
                ...rounds.map(r => ({ id: r.sid }))
            ]);
            setRounds([]);
        } catch (err) {
            console.error("Errore salvataggio partita:", err);
        }
    };


    // Funzione per l'aggiunta di Round
    const aggiungiRound = async (esito) => {
        setRounds(prev => [...prev, {
                sid: situazione.id,
                situazione_sfortunata: situazione.titolo,
                numero_round: prev.length + 1,
                vinta: esito === "vinto" ? 1 : 0
            }]);
        }


    // Controllo e Gestisco mediante useEffect, al variare degli stati giusta e errore se ho vinto o perso la partita. 
    useEffect(() => {
        if (giusta === 3) {
            terminaPartita("vinta");
        }
    }, [giusta]);

    useEffect(() => {
        if (errore === 3) {
            terminaPartita("persa"); 
        }
    }, [errore]);


    // Funzione per gestire l'inserimento della situazione nella posizione giusta giusta
    const handleAddSituation = async (indice) => {
    
    await getUniqueSituation(carte); // carica nuova situazione

    const gravita=situazione.gravita;

    if(indice===0 && gravita < carte[indice].gravita){
            setCarte(prev => [
                situazione,
                ...prev.slice(indice)
            ]);  
            // Controllo se ho VINTO!
            setGiusta(prev => prev + 1);
            aggiungiRound("vinto");
    }
    else if(indice===carte.length && gravita > carte[indice - 1].gravita){
                setCarte(prev => [
            ...prev.slice(0, indice),
            situazione
        ]);        
            // Controllo se ho VINTO!
            setGiusta(prev => prev + 1); 
            aggiungiRound("vinto");   
    }
    else if (indice > 0 && indice < carte.length &&(gravita > carte[indice-1].gravita) && (gravita < carte[indice].gravita)) {
        setCarte(prev => [
            ...prev.slice(0, indice),
            situazione,
            ...prev.slice(indice)
        ]);
            // Controllo se ho VINTO!
            setGiusta(prev => prev + 1);
            aggiungiRound("vinto");   
    }
    else{
        // Controllo se ho PERSO!
            setErrore(prev => prev + 1);
            aggiungiRound("perso");
    }

    try {
        const result = await API.setAttiva([situazione]);  // aggiorno attiva nel Server, per evitare di pescare situazioni già uscite
    } catch (err) {
        console.error("Errore durante setAttiva:", err);
    }

    setTimerAttivo(false); 
    setTempoRimanente(30); 
    setRoundTerminato(true);

    };


  // Funzione per la gestione del timer di gioco
  // Entro nello useEffect -> ogni volta che cambia tempoRimanente (ogni secondo), se il timer è attivo o meno (quando termino e comincio un round) e quando termina la Partita.
    useEffect(() => {
        if (!timerAttivo || props.partitaTerminata) return;

        if (tempoRimanente === 0) {
            const handleTimeOut = async () => {
            // Aggiorna errori
            setErrore((prev) => prev + 1)
            aggiungiRound("perso");
            await API.setAttiva([situazione]);
            await getUniqueSituation(carte);
            setTimerAttivo(false);
            setTempoRimanente(30);
            setRoundTerminato(true);
        };

        handleTimeOut();
        return;
    }

    const timer = setInterval(() => {
    setTempoRimanente((t) => t - 1);
  }, 1000);

  return () => clearInterval(timer);
}, [tempoRimanente, timerAttivo, props.partitaTerminata]);


  // Funzione per gestire il reset del gioco, all'inizio (con useEffect) o ogni volta schiaccio su nuova partita
    const resetGame = async () => {
        setCarte([]);
        setCarteInizio([]);
        setSituazione([]);
        setGiusta(0);
        setErrore(0);
        props.setPartitaTerminata(false);
        setSalvata(false); 
        setRoundTerminato(true);
        setTimerAttivo(false);
        const carteIniziali = await getCards();
        await getUniqueSituation(carteIniziali);
    };



    return(
        <>
            {/* Uso un Componente a parte per gestire la stampa delle Carte */}
            <Carte carte={carte} situazione={situazione} 
            handleAddSituation={handleAddSituation}
            resetGame={resetGame}
            loggedIn={props.loggedIn} 
            tempoRimanente={tempoRimanente}
            timerAttivo={timerAttivo}
            setTimerAttivo={setTimerAttivo}
            roundTerminato={roundTerminato}
            setRoundTerminato={setRoundTerminato}
            rounds={rounds}
            partitaTerminata={props.partitaTerminata}
            setPartitaTerminata={props.setPartitaTerminata}
            />
        </>
    )
}

export default NuovaPartita;