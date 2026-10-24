// cada navegador tiene un identificador de votante (uuid) que se guarda en localStorage
const CLAVE = 'votanteId'

export function getVotanteId(){
  try{
    let id = localStorage.getItem(CLAVE)
    if(!id){
      id = crypto.randomUUID()
      localStorage.setItem(CLAVE, id)
    }
    return id
  }catch(e){
    // si el navegador no deja guardar, se crea uno nuevo en cada visita
    return crypto.randomUUID()
  }
}
