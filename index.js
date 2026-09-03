//VARIABLES GLOBALES : 

let UsuarioActivo = JSON.parse(localStorage.getItem("UsuarioActivo"));

const TextoTitulo = document.getElementById("titulo"),
      select = document.getElementById("genero"),
      file = document.getElementById("file"),
      SelectorTonalidad = document.getElementById("tonalidad"),
      SelectorBpm = document.getElementById("bpm"),
      FileStems = document.getElementById("FileStems"),
      API = "http://localhost:3000/looperman",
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
    datos.append("usuario", UsuarioActivo.usuario);
    datos.append("audio", file.files[0]);
    datos.append("stems", FileStems.files[0]);
    datos.append("UserID", UsuarioActivo.id);
    datos.append("tonalidad", tonalidad);
    datos.append("bpm", bpm);

    const resultado = await fetch(API, {

        method: "POST",
        body: datos

    })

    const data = await resultado.json();

};
