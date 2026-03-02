// Import React-bootstrap
import { Container, Card, Button } from 'react-bootstrap';
import { useEffect } from 'react';

function Carte(props){
    // Logica per gestire il fatto che la partita termina dopo un round se sono in versione Demo
    useEffect(() => {
        if (props.roundTerminato && !props.loggedIn && props.rounds.length > 0) {
            props.setPartitaTerminata(true);
        }
    }, [props.roundTerminato, props.loggedIn]);

    return(
        <>
        {!props.partitaTerminata && 
        <Container className='d-flex justify-content-center mt-5'>
            <h1>Tempo Rimanente: {props.tempoRimanente}</h1>
        </Container>
        }
        <Container className='d-flex justify-content-center p-5'>
            {props.carte.map(carta => (
            <Card 
                key={carta.id} 
                style={{ 
                    width: '12rem', 
                    height: '20rem', 
                    fontSize: '0.9rem', 
                    backgroundColor: 'black', 
                    padding:'2px', 
                    margin:'2px',
                    textOverflow: 'ellipsis' }}>
            <Card.Img variant="top" src={carta.immagine} />
            <Card.Body>
                <Card.Title style={{fontSize: '0.9rem', color: 'yellow'}}>{carta.titolo}</Card.Title>
                <Card.Text style={{
                    color: 'yellow',
                    fontSize: '0.75rem',
                    wordWrap: 'break-word',
                    overflow: 'hidden',
                    textAlign: 'center',
                }}>
                Sfortunometro: {carta.gravita}
                </Card.Text>
            </Card.Body>
            </Card>
            ))}
        </Container>


        {props.carte.length < 8 && !props.partitaTerminata &&
        <Container className='d-flex justify-content-center align-items-center mb-2'>
            <Card style={{ 
                width: '12rem', 
                minHeight: '18rem', 
                height: '100%',
                fontSize: '0.9rem', 
                backgroundColor: 'black', 
                padding:'2px', 
                margin:'2px', 
                textOverflow: 'ellipsis'
            }}>
            <Card.Img variant="top" src={props.situazione.immagine} />
            <Card.Body>
                <Card.Title style={{fontSize: '0.9rem', color: 'yellow'}}>{props.situazione.titolo}</Card.Title>
                <Card.Text style={{color: 'yellow'}} >
                Sfortunometro: ??
                </Card.Text>
            </Card.Body>
            </Card>
        </Container>
        }

        {/* Gestisco il caso di un nuovo Round al termine del tempo -> Aggiungo un Bottone */}
        {!props.timerAttivo && !props.partitaTerminata && props.roundTerminato && (
        <Button className='mt-3' 
            onClick={() => {
            props.setTimerAttivo(true);
            props.setRoundTerminato(false);
            }
        }>Prossimo Round</Button>
        )}

        {/* SELEZIONA DOVE INSERIRE LA CARTA */}
        <Container>
            {
            !props.roundTerminato && props.carte.length >= 3 && props.carte.length <= 7 && !props.partitaTerminata && (
                <>
                    {Array.from({ length: props.carte.length + 1 }).map((_, index) => (
                        <Button style={{margin: '2px'}} key={index} onClick={() => props.handleAddSituation(index)}>
                            {index === 0 ? "All'inizio" : index === props.carte.length ? "In Fondo" : `tra ${index} e ${index + 1}`}
                        </Button>
                    ))}
                </>
            )}               
        </Container>


        {/* SOMMARIO */}
        {/* Gestisco il Caso in cui si Vinca */}
        { (props.loggedIn && props.partitaTerminata && props.carte.length===6 &&
        <> 
            <h1>Complimenti Hai Vinto</h1>
            <Button className='btn btn-primary' onClick={props.resetGame}>Nuova Partita</Button>
        </>) || 
        (!props.loggedIn && props.partitaTerminata && props.carte.length===4 &&
        <> 
            <h1>Complimenti Hai Vinto! Loggati per giocare una partita completa</h1>
            <Button className='btn btn-primary' onClick={props.resetGame}>Nuova Partita</Button>
        </>)
        }

        {/* Gestisco il Caso in cui si Perda */}
        { (props.loggedIn && props.partitaTerminata && props.carte.length < 6 &&
            <> 
                <h1>Che Peccato hai Perso!</h1>
                <Button className='btn btn-primary' onClick={props.resetGame}>Nuova Partita</Button>
            </>) || 
            (!props.loggedIn && props.partitaTerminata && props.carte.length !== 4 &&
            <> 
                <h1>Che Peccato hai Perso! Loggati per giocare una partita completa</h1>
                <Button className='btn btn-primary' onClick={props.resetGame}>Nuova Partita</Button>
            </>)
        }
        </>
    )
}

export default Carte;