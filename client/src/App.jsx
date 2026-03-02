import { useState } from 'react'
import './App.css'

// Import di React-Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';


// Import di React
import { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router'
import { Navigate } from 'react-router';

// Import Componenti
import Layout from './components/Layout'
import Home from './components/Home';
import Regole from './components/Regole';
import Cronologia from './components/Cronologia';
import NuovaPartita from './components/NuovaPartita';
import { LoginForm } from './components/AuthComponents';
import DefaultRoute from './components/DefaultRoute';
import API from './API/API.mjs';




function App() {
    const [partitaTerminata, setPartitaTerminata] = useState(true);

  // Stati per il Login
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState({});
  const [message, setMessage] = useState('');

  // Gestione del Login e del Logout
  let didInit = false;
  useEffect(() => {
    if(!didInit) {
    didInit = true;
    const checkAuth = async () => {
      try{
        const user = await API.getUserInfo(); // informazioni dell'utente
        setLoggedIn(true);
        setUser(user);
      }
      catch(err){
        setLoggedIn(false);
        setUser(false);
      }
    };
    checkAuth();
    }
  }, []);

  // Funzione per la gestione del LOGIN!
  const handleLogin = async (credentials) => {
    try {
      const user = await API.logIn(credentials);
      setLoggedIn(true);
      setMessage({msg: `Welcome, ${user.name}!`, type: 'success'});
      setUser(user);
    }catch(err) {
      setMessage({msg: err, type: 'danger'});
      throw err;  
    }
  };

  // Se mentre sono LOGGATO decido di schiacciare il bottone di Logout -> Vengo reindirizzato alla Home!
  const navigate = useNavigate(); 

  const handleLogout = async () => {
    await API.logOut();
    setLoggedIn(false);
    setMessage('');
    navigate('/');
  };


  return (
    <>
        <Routes>
          <Route path="/" element={<Layout loggedIn={loggedIn} handleLogout={handleLogout} user={user} 
            partitaTerminata={partitaTerminata} setPartitaTerminata={setPartitaTerminata}/>}>
            <Route index element={<Home user={user} loggedIn={loggedIn}/>} />
            <Route path="regole" element={<Regole />}/>
            <Route path="cronologia" element={<Cronologia user={user}/>}/>
            <Route path="nuova-partita" element={<NuovaPartita loggedIn={loggedIn} handleLogout={handleLogout} user={user}
              partitaTerminata={partitaTerminata} setPartitaTerminata={setPartitaTerminata}/>} />
            <Route path='/login' element={loggedIn ? <Navigate replace to='/' /> : <LoginForm handleLogin={handleLogin} 
              partitaTerminata={partitaTerminata} setPartitaTerminata={setPartitaTerminata} />} />
            <Route path='*' element={<DefaultRoute />}/>
          </Route>
        </Routes>
    </>
  )
}

export default App
