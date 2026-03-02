// Import di React
import { Outlet } from "react-router";

// Import di Componenti
import NavHeader from "./NavHeader";

function Layout(props) {

    return(
        <>
            <NavHeader loggedIn={props.loggedIn} handleLogout={props.handleLogout} user={props.user}
                partitaTerminata={props.partitaTerminata} setPartitaTerminata={props.setPartitaTerminata}/>
            <Outlet />
        </>
    )
}

export default Layout;