// Import di React
import { Link } from "react-router";

function DefaultRoute(){

    return (
    <>
        <h1 className="text text-danger">Ti Sei Perso? Attenzione! La Route Selezionata NON è valida</h1>
        <Link to="/" className="btn btn-warning">Torna alla Home</Link>
    </>
    )
}

export default DefaultRoute;