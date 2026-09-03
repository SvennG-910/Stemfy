
// =====================================
// VARIABLES GLOBALES
// =====================================

let UsuarioActivo = JSON.parse(localStorage.getItem("UsuarioActivo"));
const bienvenida = document.getElementById("intro-copy");
const btnStems = document.getElementById("upload-link");
const API_USER = "http://localhost:3000/usuarios";

//SI NO INICIAS SESION :

if(!UsuarioActivo){

    btnStems.addEventListener("click", (e) => {
        e.preventDefault();
        alert("Debes iniciar sesion para poder subir maquetas y stems");
        return;
    })

    bienvenida.innerHTML = "";

    const conten = document.createElement("div");
    const contenidos = document.createElement("strong");

    contenidos.textContent = "Para ver el contenido de stemfy debes iniciar sesion";

    conten.appendChild(contenidos);

    bienvenida.appendChild(conten);

}


//SIDEBAR CONTENT : 


const FotoPerfilSidebar =
    document.getElementById("FotoPerfilSidebar");

FotoPerfilSidebar.src =
    `http://localhost:3000/imgPerfil/${UsuarioActivo.FotoPerfil}`;

    const SidebarUsername = document.getElementById("SidebarUsername");

    const SidebarRol = document.getElementById("SidebarRol");

    SidebarUsername.textContent = UsuarioActivo.usuario;

    SidebarRol.textContent = UsuarioActivo.rol;


let comentariosAbiertos = new Set();

const BuscarUser = document.getElementById("SearchUser"),
      lista = document.getElementById("lista"),
      select = document.getElementById("genero"),
      btnFiltrar = document.getElementById("btnFiltrar"),
      API = "http://localhost:3000/looperman",
      btn = document.getElementById("btn"),
      menuToggle = document.getElementById("menuToggle"),
      sidebar = document.getElementById("sidebar"),
      closeSidebar = document.getElementById("closeSidebar"),
      sidebarOverlay = document.getElementById("sidebarOverlay");


// =====================================
// EVENTOS
// =====================================

window.addEventListener("DOMContentLoaded", CargarTodo);

btnFiltrar.addEventListener("click", FiltrarGenero);

btn.addEventListener("click", BuscarUsuario);

// =====================================
// SIDEBAR
// =====================================

menuToggle.addEventListener("click", () => {
    sidebar.classList.add("active");
    sidebarOverlay.classList.add("active");
    menuToggle.classList.add("hidden");
});

closeSidebar.addEventListener("click", () => {
    sidebar.classList.remove("active");
    sidebarOverlay.classList.remove("active");
    menuToggle.classList.remove("hidden");
});

sidebarOverlay.addEventListener("click", () => {
    sidebar.classList.remove("active");
    sidebarOverlay.classList.remove("active");
    menuToggle.classList.remove("hidden");
});


// =====================================
// PETICIONES
// =====================================

async function CargarTodo() {

    lista.innerHTML = "";

    const resultado = await fetch(API);

    const data = await resultado.json();

    data.forEach(mostrar => {
        

        CrearTarjeta(mostrar);

    });

}


async function MeGusta(id) {

    const result = await fetch(`${API}/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            UsuarioActivo: UsuarioActivo.id
        })

    });

    CargarTodo();

}


async function Comentar(id, comentario) {

    const req = await fetch(`${API}/comentario/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            UsuarioActivo: UsuarioActivo.id,
            UsuarioNombre: UsuarioActivo.usuario,
            comentario: comentario
        })

    });

    await req.json();

    CargarTodo();

}


async function FiltrarGenero() {

    const genero = select.value;

    if (genero === "Todos") {

        CargarTodo();

        return;

    }

    const re = await fetch(`${API}/genero/${genero}`);

    const resu = await re.json();

    lista.innerHTML = "";

    if (resu.length === 0) {

        const DivNotFound = document.createElement("div");

        const mensaje = document.createElement("h3");

        mensaje.textContent =
            "Todavia no hay canciones disponibles de " + genero;

        DivNotFound.appendChild(mensaje);

        lista.appendChild(DivNotFound);

        return;

    }

    resu.forEach(mostrar => {

        CrearTarjeta(mostrar);

    });

};



async function BuscarUsuario() {

    lista.innerHTML = "";

    const buscar = BuscarUser.value.trim().toLowerCase();

    if (buscar === "") return;

    const resultado = await fetch(`${API_USER}/usuario/${buscar}`);

    const data = await resultado.json();

    if(!resultado.ok){
        const error = data;

        Swal.fire({

            title: "Usuario no encontrado...",
            icon: "question",
            text: error.mensaje,
            background: "#918BAD",
            color: "#fff"


        });

        return;
    }

    console.log(data);

    const ContenedorBuscarUser = document.createElement("div");

    ContenedorBuscarUser.className = "ContainerBuscar";

    const versuperfil = document.createElement("button");

    versuperfil.textContent = "Ver perfil";

    const NombreUsuario = document.createElement("p");

    const EstadisticasBusqueda = document.createElement("div");

    EstadisticasBusqueda.className = "estadisticas-busqueda";

    const FondoOscuro = document.createElement("div");

    FondoOscuro.className = "fondo-busqueda";

    FondoOscuro.addEventListener("click", () => {

        FondoOscuro.remove();
        ContenedorBuscarUser.remove();

    });

    const imgUsuario = document.createElement("img");

    const NumSeguidores = document.createElement("span");

    NumSeguidores.textContent =
    data.seguidores.length + " seguidores";


    const Numseguidos = document.createElement("span");

    Numseguidos.textContent =
    data.seguidos.length + " seguidos";

    NombreUsuario.textContent = data.usuario;

    imgUsuario.src = `http://localhost:3000/imgPerfil/${data.FotoPerfil}`;
    imgUsuario.width = 30;

    ContenedorBuscarUser.appendChild(imgUsuario);
    ContenedorBuscarUser.appendChild(NombreUsuario);

    EstadisticasBusqueda.appendChild(NumSeguidores);

    EstadisticasBusqueda.appendChild(Numseguidos);

    ContenedorBuscarUser.appendChild(EstadisticasBusqueda);

    ContenedorBuscarUser.appendChild(versuperfil);

    document.body.appendChild(FondoOscuro);

    document.body.appendChild(ContenedorBuscarUser);

    if(UsuarioActivo.id === data.id){

        ContenedorBuscarUser.remove();
        FondoOscuro.remove();

    }


   versuperfil.addEventListener("click", () => {

    window.location.href = `Perfiles.html?id=${data.id}`;

   })




}


// =====================================
// CREAR TARJETA
// =====================================

function CrearTarjeta(mostrar) {

const div = document.createElement("div");

const cambioColor = UsuarioActivo.id === mostrar.UserID;

const titulo = document.createElement("h4");

const tonalidad = document.createElement("p");
const bpm = document.createElement("p");

const username = document.createElement("span");

const btnLike = document.createElement("i");

const CajaComentarios = document.createElement("input");

const BtnComentar = document.createElement("button");

const ComentarioRow = document.createElement("div");

const BtnToggleComentarios = document.createElement("button");

const comentariosContenedor = document.createElement("div");

const actionRow = document.createElement("div");

const descargarStems = document.createElement("a");

const genero = document.createElement("p");

const VerPerfil = document.createElement("button");

const usernameRow = document.createElement("div");

// =====================================
// CONTENEDOR DE METADATOS
// =====================================

const metaRow = document.createElement("div");
metaRow.className = "audio-meta";

// =====================================
// INFORMACIÓN
// =====================================

titulo.textContent = mostrar.titulo;


genero.textContent = `#${mostrar.genero}`;

tonalidad.textContent =
    "Escala - " + mostrar.tonalidad;

bpm.textContent =
    "BPM - " + mostrar.bpm + " bpm";

username.textContent =
    `Subido por: ${mostrar.usuario}`;

VerPerfil.className = "view-profile-btn";
VerPerfil.textContent = "Ver Perfil";

usernameRow.className = "username-row";
usernameRow.appendChild(username);

if(cambioColor){

    div.style.background = "#303042";
    username.textContent = "Subido por ti";

}

// =====================================
// METER METADATOS EN LA MISMA FILA
// =====================================

metaRow.appendChild(genero);
metaRow.appendChild(tonalidad);
metaRow.appendChild(bpm);
metaRow.appendChild(usernameRow);

// =====================================
// REPRODUCTOR
// =====================================

const reproductor =
    CrearReproductor(mostrar);

// =====================================
// LIKE
// =====================================

btnLike.innerHTML =
    `<i class="fa-solid fa-thumbs-up"></i>`;

btnLike.className = "like-button";

const HayLike =
    mostrar.UsuariosLikes.includes(
        UsuarioActivo.usuario
    );

if (HayLike) {
    btnLike.classList.add("liked");
}

// =====================================
// COMENTARIOS
// =====================================

CajaComentarios.value = "";
CajaComentarios.type = "text";

CajaComentarios.placeholder =
    "Escribe un comentario...";

CajaComentarios.className =
    "comment-input";

BtnComentar.textContent =
    "Enviar";

BtnComentar.className =
    "comment-submit";

ComentarioRow.className =
    "comment-row";

ComentarioRow.appendChild(
    CajaComentarios
);

ComentarioRow.appendChild(
    BtnComentar
);

BtnToggleComentarios.className =
    "comment-toggle-button";

BtnToggleComentarios.textContent =
    `Comentarios (${mostrar.comentarios.length})`;

comentariosContenedor.className =
    "comments-container hidden";

if (comentariosAbiertos.has(mostrar.id)) {

    comentariosContenedor.classList.remove(
        "hidden"
    );

    BtnToggleComentarios.textContent =
        "Ocultar comentarios";
}

const comentariosDiv =
    document.createElement("div");

comentariosDiv.className =
    "comments-list";

mostrar.comentarios.forEach(com => {

    const comentario =
        document.createElement("p");

    comentario.textContent =
        `${com.usuario}: ${com.comentario}`;

    if (
        UsuarioActivo &&
        com.usuario === UsuarioActivo.usuario
    ) {

        comentario.classList.add(
            "my-comment"
        );

    } else {

        comentario.classList.add(
            "other-comment"
        );

    }

    comentariosDiv.appendChild(
        comentario
    );
});

comentariosContenedor.appendChild(
    comentariosDiv
);

comentariosContenedor.appendChild(
    ComentarioRow
);

BtnToggleComentarios.addEventListener(
    "click",
    () => {

        const estaVisible =
            comentariosContenedor
                .classList
                .toggle("hidden") === false;

        BtnToggleComentarios.textContent =
            estaVisible
                ? "Ocultar comentarios"
                : `Comentarios (${mostrar.comentarios.length})`;

        if (estaVisible) {

            comentariosAbiertos.add(
                mostrar.id
            );

            comentariosDiv.scrollTop =
                comentariosDiv.scrollHeight;

        } else {

            comentariosAbiertos.delete(
                mostrar.id
            );
        }
    }
);

// =====================================
// DESCARGAR STEMS
// =====================================

descargarStems.href =
    `http://localhost:3000/audios/${mostrar.stems}`;

descargarStems.innerHTML =
    `<i class="fa-solid fa-download"></i>`;

descargarStems.download = "";

descargarStems.className =
    "download";

// =====================================
// CONSTRUIR TARJETA
// =====================================

div.appendChild(titulo);

// AHORA LOS CUATRO DATOS VAN JUNTOS
div.appendChild(metaRow);

div.appendChild(reproductor);

div.appendChild(
    comentariosContenedor
);

actionRow.className =
    "action-row";

actionRow.appendChild(
    btnLike
);

actionRow.appendChild(
    descargarStems
);

actionRow.appendChild(
    BtnToggleComentarios
);

div.appendChild(
    actionRow
);

div.appendChild(
    VerPerfil
);

lista.appendChild(
    div
);

// =====================================
// PERMISOS PERFIL
// =====================================

const permisos =
    UsuarioActivo.id === mostrar.UserID;

if (permisos) {
    VerPerfil.remove();
}

// =====================================
// PERMISOS STEMS
// =====================================

if (
    mostrar.usuario ===
    UsuarioActivo.usuario
) {

    descargarStems.remove();
}

// =====================================
// EVENTO LIKE
// =====================================

btnLike.addEventListener(
    "click",
    () => {

        MeGusta(
            mostrar.id
        );

    }
);

// =====================================
// EVENTO COMENTARIO
// =====================================

BtnComentar.addEventListener(
    "click",
    () => {

        const comentario =
            CajaComentarios.value.trim();

        if (comentario === "") {
            return;
        }

        const sonido =
            new Audio("appSound.mp3");

        sonido.play();

        comentariosAbiertos.add(
            mostrar.id
        );

        Comentar(
            mostrar.id,
            comentario
        );

    }
);

// =====================================
// EVENTO VER PERFIL
// =====================================

VerPerfil.addEventListener(
    "click",
    () => {

        window.open(
            `Perfiles.html?id=${mostrar.UserID}`,
            "_blank"
        );

    }
);


}
