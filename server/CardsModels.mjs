import dayjs from "dayjs";


export function Cards(id, titolo, immagine, data, gravita, attiva = 0){
    this.id = id;
    this.titolo = titolo;
    this.immagine = immagine;
    this.data = dayjs(data);
    this.gravita = gravita;
    this.attiva = attiva;
}