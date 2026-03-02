import { Container, Card } from "react-bootstrap";

function Regole() {
  return (
    <Container className="my-4 p-4 border border-black rounded">
      <Card className="border-0">
        <Card.Body>
          <h1 className="text-center mb-4">Regole del Gioco</h1>
          <p className="text-justify">
            Il giocatore vede <strong>nome</strong> e <strong>immagine</strong> (ma non l’indice di sfortuna!) della situazione orribile assegnatagli, diversa da quelle presenti nelle sue carte.
          </p>
          <p className="text-justify">
            Il giocatore, potendo vedere tutte le carte in suo possesso con tutti i relativi dettagli, ordinate per indice di sfortuna crescente, deve indicare dove la situazione ricevuta si colloca, come indice di sfortuna, tra le carte in suo possesso.
          </p>
          <p className="text-justify">
            Per esempio, se il giocatore avesse carte con indice <strong>1.5</strong>, <strong>42.5</strong> e <strong>99</strong>, potrebbe ipotizzare che la situazione assegnata abbia un indice tra <strong>42.5</strong> e <strong>99</strong> e quindi collocarla tra quelle due carte.
          </p>
          <p className="text-justify">
            Se il giocatore <strong>indovina la collocazione corretta entro 30 secondi</strong>, ottiene la carta, che viene aggiunta al suo mazzo.
          </p>
          <p className="text-justify">
            Se invece <strong>sbaglia</strong> o <strong>scade il tempo</strong> senza risposta, la carta è persa per sempre e non verrà più ripresentata.
          </p>
          <p className="text-justify">
            La partita termina quando:
          </p>
            Il giocatore ha <strong>6 carte</strong> (vittoria)
            Oppure ha <strong>sbagliato 3 volte</strong> (sconfitta)
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Regole;
