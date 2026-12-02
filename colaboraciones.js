const lista = document.getElementById("lista");

const API_COLABORACIONES = "http://127.0.0.1:3000/get_colabs";

const API_PUNTUACION = "http://127.0.0.1:3000/puntuacion";

const API_PENDIENTES = "http://127.0.0.1:3000/colab_pendiente";

const API_PROYECTO_FINAL = "http://127.0.0.1:3000/proyecto_final";
const API_PROYECTOS_EN_PROCESO = "http://127.0.0.1:3000/proyectos_en_proceso";
const API_STEMS_ENVIADOS = "http://127.0.0.1:3000/stems_enviados";
const API_CANCELAR_COLABORACION = "http://127.0.0.1:3000/colaboraciones";

document.addEventListener("DOMContentLoaded", ColabsPendientes);
document.addEventListener("DOMContentLoaded", CargarColabs);
document.addEventListener("DOMContentLoaded", CargarProyectosProceso);


async function ColabsPendientes(){

    const request = await fetch(API_PENDIENTES, {
        method: "GET",
        credentials: "include"
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    // SI NO HAY COLABORACIONES PENDIENTES, MOSTRAR MENSAJE :

    /*if(response.length === 0){
        const mensaje = document.createElement("p");
        mensaje.textContent = "No tienes colaboraciones pendientes";
        mensaje.classList.add("me_cago_en_tus_muertos");
        lista.appendChild(mensaje);
    
    }else{

        response.forEach(mostrar=> {
        MostrarColaboracionesPendientes(mostrar);
    })

    }
    */
}


async function CargarProyectosProceso() {

    const request = await fetch(API_PROYECTOS_EN_PROCESO, {
        method: "GET",
        credentials: "include"
    });

    const response = await request.json();

    if (!request.ok) {
        alert(response.mensaje);
        return;
    }

    response.forEach(mostrar => {
        MostrarProyectoProceso(mostrar);
    });
}

async function CargarColabs(){
    const request = await fetch(API_COLABORACIONES, {
        method:"GET",
        credentials: "include"
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    console.log(response);

   response.forEach(mostrar=> {
    MostrarColaboraciones(mostrar);
   })
};

let id_usuario_emisor;
let id_publicacion;

function MostrarColaboraciones(mostrar){

    const tarjeta = document.createElement("article");
    tarjeta.classList.add("tarjeta-pendiente", "colaboracion-entregada");

    const nombre = document.createElement("h3");

    const titulo = document.createElement("strong");

    const genero = document.createElement("p");

    const bpm = document.createElement("p");

    const tonalidad = document.createElement("p");

    const audio = document.createElement("audio");

    const descargar = document.createElement("button");
    const controles = document.createElement("div");
    controles.classList.add("controles-entregada");

    descargar.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-download"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" /><path d="M7 11l5 5l5 -5" /><path d="M12 4l0 12" /></svg>`;

    descargar.classList.add("descarga_post_valoracion");
    descargar.setAttribute("aria-label", "Descargar colaboración");

    nombre.textContent = `${mostrar.nombre} ha colaborado con tu cancion`;
    titulo.textContent = mostrar.titulo;
    genero.textContent = mostrar.genero;
    bpm.textContent = mostrar.bpm;
    tonalidad.textContent = mostrar.tonalidad;
    audio.src = `http://127.0.0.1:3000/audios/${mostrar.audio}`;
    audio.controls = true;
id_usuario_emisor = mostrar.id;
id_publicacion = mostrar.publicacion_id;
    tarjeta.appendChild(nombre);
    tarjeta.appendChild(titulo);
    tarjeta.appendChild(genero);
    tarjeta.appendChild(bpm);
    tarjeta.appendChild(tonalidad);
    controles.append(audio, descargar);
    tarjeta.appendChild(controles);

    lista.appendChild(tarjeta);

    descargar.addEventListener("click", () => {
        valoracion();
    })
}

function MostrarColaboracionesPendientes(mostrar){

    const tarjeta = document.createElement("article");

    tarjeta.classList.add("tarjeta-pendiente");

    const nombre = document.createElement("h3");

    const titulo = document.createElement("strong");

    const genero = document.createElement("p");

    const bpm = document.createElement("p");

    const tonalidad = document.createElement("p");

    nombre.textContent = `${mostrar.nombre} esta colaborando con tu cancion`;
    titulo.textContent = mostrar.titulo;
    genero.textContent = mostrar.genero;
    bpm.textContent = mostrar.bpm;
    tonalidad.textContent = mostrar.tonalidad;
id_usuario_emisor = mostrar.id;
id_publicacion = mostrar.publicacion_id;
    tarjeta.appendChild(nombre);
    tarjeta.appendChild(titulo);
    tarjeta.appendChild(genero);
    tarjeta.appendChild(bpm);
    tarjeta.appendChild(tonalidad);
   

    lista.appendChild(tarjeta);
}



function MostrarProyectoProceso(mostrar) {

    const tarjeta = document.createElement("article");

    tarjeta.classList.add("tarjeta-pendiente", "proyecto-activo");

    const nombre = document.createElement("h3");
    const titulo = document.createElement("strong");
    const genero = document.createElement("p");
    const bpm = document.createElement("p");
    const tonalidad = document.createElement("p");
    const entrega = document.createElement("div");

    nombre.textContent =
        `Estas trabajando en el proyecto de ${mostrar.nombre_receptor}`;
    titulo.textContent = mostrar.titulo;
    genero.textContent = `Género: ${mostrar.genero}`;
    bpm.textContent = `BPM: ${mostrar.bpm}`;
    tonalidad.textContent = `Tonalidad: ${mostrar.tonalidad}`;

    tarjeta.appendChild(nombre);
    tarjeta.appendChild(titulo);
    tarjeta.appendChild(genero);
    tarjeta.appendChild(bpm);
    tarjeta.appendChild(tonalidad);

    CrearContenedorEntrega(mostrar, entrega);
    tarjeta.appendChild(entrega);

    lista.appendChild(tarjeta);
}

function CrearContador(fechaLimite) {
    const contador = document.createElement("p");
    contador.classList.add("contador");
    let intervalo;

    const actualizar = () => {
        const diferencia = new Date(fechaLimite).getTime() - Date.now();

        if (diferencia <= 0) {
            contador.textContent = "El plazo de entrega ha finalizado";
            clearInterval(intervalo);
            return;
        }

        const dias = Math.floor(diferencia / 86400000);
        const horas = Math.floor((diferencia % 86400000) / 3600000);
        const minutos = Math.floor((diferencia % 3600000) / 60000);
        const segundos = Math.floor((diferencia % 60000) / 1000);

        contador.textContent =
            `Quedan ${dias} días, ${horas} horas, ${minutos} minutos y ${segundos} segundos`;
    };

    actualizar();
    if (new Date(fechaLimite).getTime() > Date.now()) {
        intervalo = setInterval(actualizar, 1000);
    }
    contador.intervalo = intervalo;

    return contador;
}

function CrearContenedorEntrega(proyecto, entrega) {
    entrega.classList.add("contenedor-entregar");

    const titulo = document.createElement("h4");
    const instruccion = document.createElement("p");
    const contador = CrearContador(proyecto.fecha_limite);
    const botonArchivo = document.createElement("label");
    const archivo = document.createElement("input");
    const icono = document.createElement("i");
    const textoArchivo = document.createElement("span");
    const cancelar = document.createElement("button");

    titulo.textContent = "Proyecto en producción";
    instruccion.textContent = "Sube los stems producidos";

    botonArchivo.classList.add("boton-archivo");
    botonArchivo.setAttribute("role", "button");
    botonArchivo.setAttribute("tabindex", "0");
    botonArchivo.setAttribute("aria-label", "Arrastra un archivo o haz clic para seleccionarlo");

    archivo.type = "file";
    icono.classList.add("fa-solid", "fa-arrow-up-from-bracket");
    icono.setAttribute("aria-hidden", "true");
    textoArchivo.textContent = "Arrastra un archivo o haz clic para seleccionarlo";
    botonArchivo.append(icono, textoArchivo, archivo);

    cancelar.type = "button";
    cancelar.textContent = "X";
    cancelar.classList.add("cancelar");
    cancelar.setAttribute("aria-label", "Cancelar colaboración");

    const prepararArchivo = (archivoSeleccionado) => {
        if (!archivoSeleccionado) return;

        botonArchivo.remove();
        entrega.classList.add("archivo-listo");

        const nombreArchivo = document.createElement("p");
        const enviar = document.createElement("button");

        nombreArchivo.classList.add("archivo-seleccionado");
        nombreArchivo.textContent = archivoSeleccionado.name;
        nombreArchivo.title = archivoSeleccionado.name;

        enviar.type = "button";
        enviar.classList.add("enviar-stems");
        enviar.textContent = "Enviar";
        enviar.addEventListener("click", () => {
            EnviarStems(proyecto, archivoSeleccionado, entrega);
        });

        entrega.append(nombreArchivo, enviar);
    };

    archivo.addEventListener("change", () => prepararArchivo(archivo.files[0]));
    botonArchivo.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            archivo.click();
        }
    });
    botonArchivo.addEventListener("dragover", (event) => {
        event.preventDefault();
        botonArchivo.classList.add("drag-over");
    });
    botonArchivo.addEventListener("dragleave", () => {
        botonArchivo.classList.remove("drag-over");
    });
    botonArchivo.addEventListener("drop", (event) => {
        event.preventDefault();
        botonArchivo.classList.remove("drag-over");
        prepararArchivo(event.dataTransfer.files[0]);
    });

    cancelar.addEventListener("click", async () => {
        const resultado = await Swal.fire({
            icon: "question",
            title: "¿Estás seguro?",
            text: "Si aceptas, cancelarás la colaboración.",
            showCancelButton: true,
            confirmButtonText: "Cancelar colaboración",
            cancelButtonText: "Volver",
            background: "#000",
            color: "gray"
        });

        if (resultado.isConfirmed) {
            await CancelarColaboracion(proyecto, entrega);
        }
    });

    entrega.append(titulo, instruccion, contador, botonArchivo, cancelar);
}

async function EnviarStems(proyecto, stems, entrega) {
    const datos = new FormData();
    datos.append("publicacion_id", proyecto.publicacion_id);
    datos.append("usuario_id", proyecto.receptor_id);
    datos.append("stems", stems);

    const enviar = entrega.querySelector(".enviar-stems");
    enviar.disabled = true;

    const request = await fetch(API_STEMS_ENVIADOS, {
        method: "POST",
        credentials: "include",
        body: datos
    });

    const response = await request.json();

    if (!request.ok) {
        enviar.disabled = false;
        alert(response.mensaje);
        return;
    }

    clearInterval(entrega.querySelector(".contador").intervalo);
    entrega.closest(".proyecto-activo").remove();
}

async function CancelarColaboracion(proyecto, entrega) {
    const request = await fetch(
        `${API_CANCELAR_COLABORACION}/${proyecto.colaboracion_id}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    const response = await request.json();

    if (!request.ok) {
        alert(response.mensaje);
        return;
    }

    clearInterval(entrega.querySelector(".contador").intervalo);
    entrega.closest(".proyecto-activo").remove();
}


async function GuardarPuntuacion(puntuacion, id_usuario_emisor){
    const request = await fetch(API_PUNTUACION, {
        method:"PUT",
        credentials: "include",
        headers:{
            "Content-Type" : "application/json"
        },
        body: JSON.stringify({puntuacion: puntuacion, id: id_usuario_emisor})
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    console.log(response);

    const tarjeta_valoracion = document.querySelector(".valoracion");
    const fondo_valoracion = document.querySelector(".fondo-oscuro");
    const boton_descargar = document.querySelector(".descarga_post_valoracion");

    tarjeta_valoracion.remove();
    fondo_valoracion.remove();
    boton_descargar.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-progress-check"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M10 20.777a8.942 8.942 0 0 1 -2.48 -.969" /><path d="M14 3.223a9.003 9.003 0 0 1 0 17.554" /><path d="M4.579 17.093a8.961 8.961 0 0 1 -1.227 -2.592" /><path d="M3.124 10.5c.16 -.95 .468 -1.85 .9 -2.675l.169 -.305" /><path d="M6.907 4.579a8.954 8.954 0 0 1 3.093 -1.356" /><path d="M9 12l2 2l4 -4" /></svg>`;
    boton_descargar.disabled;
}


function valoracion() {

    const btn = document.createElement("button");
    const mensaje = document.createElement("p");
    const fondo = document.createElement("div");
    const tarjeta_valoracion = document.createElement("div");
    const contenedor_estrellas = document.createElement("div");

    fondo.classList.add("fondo-oscuro");
    tarjeta_valoracion.classList.add("valoracion");
    contenedor_estrellas.classList.add("contenedor-estrellas");
    btn.classList.add("btn_valorar");

    mensaje.textContent = "Para descargar tu canción primero debes valorarla";
    mensaje.classList.add("mensaje_valoracion");

    btn.textContent = "Valorar";

    let puntuacion = 0;

    for (let i = 1; i <= 5; i++) {

        const estrella = document.createElement("div");

        estrella.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245"/>
        </svg>`;

        estrella.classList.add("estrellas");

        contenedor_estrellas.appendChild(estrella);

        estrella.addEventListener("click", () => {

            puntuacion = i;

            const todas_estrellas = contenedor_estrellas.querySelectorAll(".estrellas");

            todas_estrellas.forEach((elemento, indice) => {

                elemento.classList.toggle("estrella_fondo_add", indice < puntuacion);

            });

        });

    }

     btn.addEventListener("click", () => {

        if(puntuacion === 0){
            alert("Selecciona una puntuación primero");
        return;
        }

                GuardarPuntuacion(puntuacion, id_usuario_emisor);
            });

    tarjeta_valoracion.appendChild(mensaje);
    tarjeta_valoracion.appendChild(contenedor_estrellas);
    tarjeta_valoracion.appendChild(btn);

    fondo.appendChild(tarjeta_valoracion);

    document.body.appendChild(fondo);

    // Evitar que pulsar dentro de la tarjeta cierre la ventana

    tarjeta_valoracion.addEventListener("click", (e) => {
        e.stopPropagation();
    });

    // Cerrar al pulsar fuera

    fondo.addEventListener("click", () => {
        fondo.remove();
    });

}
