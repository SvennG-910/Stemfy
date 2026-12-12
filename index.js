//VARIABLES GLOBALES : 

const API_URL = window.location.hostname === "localhost" ||
window.location.hostname === "127.0.0.1"
? "http://127.0.0.1:3000"
: "https://stemfy-production.up.railway.app";

const TextoTitulo = document.getElementById("titulo"),
      select = document.getElementById("genero"),
      file = document.getElementById("file"),
      SelectorTonalidad = document.getElementById("tonalidad"),
      SelectorBpm = document.getElementById("bpm"),
      FileStems = document.getElementById("FileStems"),
      API_PUBLICACIONES = `${API_URL}/publicaciones`,
      btn = document.getElementById("btn");



//EVENTOS : 

btn.addEventListener("click", UploadFile);




//PETICIONES : 


async function UploadFile () {

    const titulo = TextoTitulo.value.trim().toLowerCase();
    const genero = select.value;
    const tonalidad = SelectorTonalidad.value;
    const bpm = SelectorBpm.value;

    if(titulo == "" || !file.files[0] || !FileStems.files[0]){alert("Comprueba que todos los campos estan correctos"); return;}

    const datos = new FormData();

    datos.append("titulo", titulo);
    datos.append("genero", genero);
    datos.append("audio", file.files[0]);
    datos.append("stems", FileStems.files[0]);
    datos.append("tonalidad", tonalidad);
    datos.append("bpm", bpm);

    const resultado = await fetch(API_PUBLICACIONES, {

        method: "POST",
        credentials: "include",
        body: datos

    })

    const data = await resultado.json();

    if(!resultado.ok){
        Swal.fire({
            title: "Acceso denegado",
            icon: "warning",
            text: data.mensaje,
            footer: "Vuelve despues de haber iniciado sesion",
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            background: '#2c3e50',
            color: '#fff'
        });
        return;
    }

};
