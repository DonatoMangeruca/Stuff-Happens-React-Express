// Import di React
import { useEffect, useState } from "react";

// Import di API
import API from "../API/API.mjs";

// Import di React-Bootstrap
import { Card } from "react-bootstrap";

function Cronologia(props) {
  const [partite, setPartite] = useState([]);
  const [errore, setErrore] = useState("");


  let didInit = false;

  useEffect(() => {
    if(!didInit){
      didInit = true;
      const fetchCronologia = async () => {
        try {
          const dati = await API.getCronologia();

          // Raggruppa i dati per pid
          const mappa = new Map();

          dati.forEach((entry) => {
            if (!mappa.has(entry.pid)) {
              mappa.set(entry.pid, {
                pid: entry.pid,
                carteIniziali: entry.carteIniziali,
                carteRaccolte: entry.carteRaccolte,
                esito: entry.esito,
                dataGiocata: entry.dataGiocata,
                rounds: [],
              });
            }

            mappa.get(entry.pid).rounds.push({
              situazione_sfortunata: entry.situazione_sfortunata,
              vinta: entry.vinta,
            });
          });

          setPartite(Array.from(mappa.values()));
        } catch (err) {
          setErrore(err.message);
        }
      };

      fetchCronologia();
    }
  }, []);

  return (
    <div style={{ display: "flex", paddingTop: "80px" }}>
      
      {/* Sidebar a sinistra, fissa e attaccata */}
      <div
        style={{
          width: "350px",
          minHeight: "100vh",
          padding: "1rem",
          position: "fixed",
          top: "80px",
          left: 0,
          borderRight: "1px solid #dee2e6",
        }}
      >
        <Card className="shadow-sm">
          <Card.Body className="text-center">
            <Card.Title>Sei Loggato come:</Card.Title>
            <Card.Subtitle className="mb-2 text-muted">{props.user.username}</Card.Subtitle>
            <Card.Text>Bentornato {props.user.name}! Consulta la tua cronologia.</Card.Text>
          </Card.Body>
        </Card>
      </div>

      {/* Contenuto principale (CRONOLOGIA) */}
      <div style={{ marginLeft: "350px", 
        padding: "20px", 
        flexGrow: 1,
        maxWidth: "calc(100% - 350px)"}}>
        <h2 className="mb-4">Cronologia Partite</h2>

        {errore && <p className="text-danger">{errore}</p>}

        {partite.length === 0 ? (
          <p>Nessuna partita giocata.</p>
        ) : (
          partite.map((p, idx) => (
            <Card className="mb-3 shadow-sm" key={idx}>
              <Card.Body>
                <Card.Title>Esito: {p.esito?.toUpperCase()}</Card.Title>
                <div>
                  <p><strong>Data:</strong> {p.dataGiocata ? new Date(p.dataGiocata).toLocaleString() : "N/A"}</p>
                  <p>
                    <strong>Carte Iniziali:</strong><br />
                    {p.carteIniziali
                      ? p.carteIniziali.map((carta, index) => (
                          <span key={index}>{carta}<br /></span>
                        ))
                      : "N/D"}
                  </p>
                  <p><strong>Carte raccolte:</strong> {p.carteRaccolte ?? "N/D"}</p>
                </div>

                {p.rounds.length > 0 ? (
                  <div className="mt-3">
                    <strong>Round giocati:</strong>
                    {p.rounds.map((r, i) => (
                      <div key={i} className="ms-3 mt-1">
                        <p>Round {i + 1}: {r.situazione_sfortunata}</p>
                        <h5 className={r.vinta ? "text-success" : "text-danger"}>
                          {r.vinta ? "VINTO" : "PERSO"}
                        </h5>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p><em>Nessun round registrato</em></p>
                )}
              </Card.Body>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export default Cronologia;

