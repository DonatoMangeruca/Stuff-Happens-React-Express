// Import di React-bootstrap
import { Navbar, Nav, Container }  from 'react-bootstrap'

// Import di React
import { Link } from 'react-router';

// Import di Componenti
import { LogoutButton } from './AuthComponents';



function NavHeader(props){
    // Se sto ancora giocando, allora non potrò utilizzare la Navbar per reindirizzarmi Verso altre schede!
    return(
        <>
        {props.partitaTerminata ? (
        <Navbar bg="dark" data-bs-theme="dark" fixed="top">
            <Container fluid>
            <Navbar.Brand><Link to="/" className="btn rounded btn-outline-warning">Stuff Happens</Link></Navbar.Brand>
            <Nav className="me-auto">
                <Link to="/" className="btn rounded">Home</Link>
                <Link to="/regole" className="btn rounded">Regole del Gioco</Link>

                {/* Il tuo Profilo Utente (e la CRONOLOGIA) Visibile solo se l'utente è loggato */}
                {props.loggedIn ? 
                <Link to="/cronologia" className='btn rounded'>Il tuo Profilo</Link>
                : <></>
                }

                {/* Se l'utente è loggato potrà fare Logout e viceversa*/}
                {props.loggedIn ? 
                <LogoutButton logout={props.handleLogout} partitaTerminata={props.partitaTerminata}>Logout</LogoutButton> :
                <Link to='/login'className='btn btn-outline-light'>Login</Link>
                }
            </Nav>
            </Container>
        </Navbar>
        ) : (        
        <Navbar bg="dark" data-bs-theme="dark" fixed="top">
            <Container fluid>
            <Navbar.Brand><Link to="/" className="btn rounded btn-outline-warning"
                style={{pointerEvents: 'none'}}>Stuff Happens</Link></Navbar.Brand>
            <Nav className="me-auto">
                <Link to="/" className="btn rounded" style={{pointerEvents: 'none'}}>Home</Link>
                <Link to="/regole" className="btn rounded" style={{pointerEvents: 'none'}}>Regole del Gioco</Link>

                {/* Il tuo profilo utente (e la CRONOLOGIA) Visibile solo se l'utente è loggato */}
                {props.loggedIn ? 
                <Link to="/cronologia" className='btn rounded' style={{pointerEvents: 'none'}}>Le Tue Partite</Link>
                : <></>
                }

                {/* Se l'utente è loggato potrà fare Logout e viceversa*/}
                {props.loggedIn ? 
                <LogoutButton logout={props.handleLogout} partitaTerminata={props.partitaTerminata}>Logout</LogoutButton> :
                <Link to='/login' className='btn btn-outline-light' style={{pointerEvents: 'none'}}>Login</Link>
                }
            </Nav>
            </Container>
        </Navbar>)}
        </>
    )
}

export default NavHeader;