import { useActionState } from "react";
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { Link } from 'react-router';

function LoginForm(props) {
    const [state, formAction, isPending] = useActionState(loginFunction, {username: '', password: ''});

    async function loginFunction(prevState, formData) {
        const credentials = {
            username: formData.get('username'),
            password: formData.get('password'),
        };

        try {
            await props.handleLogin(credentials);
            return { success: true };
        } catch (error) {
            return { error: 'Login Fallito! Controlla le tue Credenziali!' };
        }
    }

    return (
        <>
            { isPending && <Alert variant="warning">Caricando la risposta del Server...</Alert> }
            <Row className="justify-content-center mt-5"
                style={{ minWidth: '400px', 
                width: '100%',
                display: 'flex', 
                alignItems: 'center' }}>
                <Col md={12}>
                    <Form action={formAction} className="bg bg-dark rounded text-light p-2">
                        <h2>LOGIN</h2>
                        <Form.Group controlId='username' className='mb-3'>
                            <Form.Label>Email</Form.Label>
                            <Form.Control 
                                type='email' 
                                name='username' 
                                required 
                                placeholder="Inserisci la tua Email"/>
                        </Form.Group>

                        <Form.Group controlId='password' className='mb-3'>
                            <Form.Label>Password</Form.Label>
                            <Form.Control 
                                type='password' 
                                name='password' 
                                required 
                                style={{ minWidth: "100%" }}
                                placeholder="Inserisci la tua Password" />
                        </Form.Group>

                        {state.error && <Alert variant="danger">{state.error}</Alert>}

                        <Button type='submit' disabled={isPending}>Login</Button>
                        <Link className='btn btn-danger mx-2 my-2' to={'/'} disabled={isPending}>Cancel</Link>
                    </Form>
                </Col>
            </Row>
        </>
    );
}

function LogoutButton(props) {
    // Se sto ancora giocando, allora non potrò utilizzare la Navbar per reindirizzarmi verso altre schede!    
    
    return props.partitaTerminata ? (
    <Button variant='outline-light' onClick={props.logout}>Logout</Button>
) : (
    <>
    <Button variant='outline-light' onClick={props.logout} style={{ pointerEvents: 'none' }}>Logout</Button>
    </>
);
}

export { LoginForm, LogoutButton };