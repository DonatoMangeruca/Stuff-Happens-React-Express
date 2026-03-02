
// Import di React-Bootstrap
import { Container } from "react-bootstrap";

// Import di React-Router
import { Link } from "react-router";

function Home(props){

    return(
        <>
            <Container>
                {props.loggedIn && props.user ? (
                    <>
                        <h1>Ciao {props.user.name}! Bentornato in Stuff Happens!</h1>
                        <h4>Visita il tuo Profilo o divertiti con una Nuova Partita!</h4>
                        <div className="my-2">
                            <Link to={`/cronologia`} className="btn btn-warning">Vai al Profilo</Link>
                        </div>
                    </>
                ) : (
                    <>
                        <h1>Benvenuto in Stuff Happens!</h1>
                        <h4>Gioca una partita di prova o effettua il Login per un'esperienza completa</h4>
                        <Link to="/login" className="btn btn-warning my-2">Fai il Login</Link>
                    </>
                    )
                }
                <div>
                    <Link to="/nuova-partita" className="btn btn-warning">Nuova Partita</Link>
                </div>
            </Container>
        </>
    )
}

export default Home;