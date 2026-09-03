// =====================================
// VARIABLES GLOBALES
// =====================================

const UsuarioActivo =
    JSON.parse(
        localStorage.getItem("UsuarioActivo")
    );

const lista =
    document.getElementById("lista");


const parametros =
    new URLSearchParams(
        window.location.search
    );


const id =
    Number(
        parametros.get("id")
    );


const API_USER =
    "http://localhost:3000/usuarios";


const API =
    "http://localhost:3000/looperman";


// =====================================
// EVENTOS
// =====================================

window.addEventListener(
    "DOMContentLoaded",
    CargarPerfil
);


// =====================================
// CARGAR PERFIL
// =====================================

async function CargarPerfil() {

    lista.innerHTML = "";


    try {

        const resultado =
            await fetch(
                `${API_USER}/perfiles/${id}`
            );


        const data =
            await resultado.json();


        console.log(
            "Perfil:",
            data
        );


        if (!resultado.ok) {

            console.error(
                data.mensaje ||
                "No se pudo cargar el perfil"
            );

            return;

        }


        CrearTarjeta(data);


        await CargarProyectos(
            data.id
        );


    } catch (error) {

        console.error(
            "Error cargando perfil:",
            error
        );

    }

}


// =====================================
// SEGUIR / DEJAR DE SEGUIR
// =====================================

async function followUser(
    idUsuario
) {

    try {

        const resultado =
            await fetch(
                `${API_USER}/seguir/${idUsuario}`,
                {

                    method: "PUT",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({
                            UsuarioActivo:
                                UsuarioActivo.id
                        })

                }
            );


        const data =
            await resultado.json();


        console.log(
            "Follow:",
            data
        );


        if (!resultado.ok) {

            alert(
                data.mensaje ||
                "No se pudo realizar la acción"
            );

            return;

        }


        // =====================================
        // ACTUALIZAR USUARIO ACTIVO
        // =====================================

        UsuarioActivo.seguidos =
            data.UsuarioActivo.seguidos;


        localStorage.setItem(
            "UsuarioActivo",
            JSON.stringify(
                UsuarioActivo
            )
        );


        // =====================================
        // RECARGAR PERFIL
        // =====================================

        CargarPerfil();


    } catch (error) {

        console.error(
            "Error siguiendo usuario:",
            error
        );

    }

}


// =====================================
// CREAR TARJETA DEL PERFIL
// =====================================

function CrearTarjeta(
    data
) {

    // =====================================
    // TARJETA PRINCIPAL
    // =====================================

    const div =
        document.createElement(
            "div"
        );


    div.className =
        "profile-card";


    // =====================================
    // CABECERA
    // =====================================

    const perfilContainer =
        document.createElement(
            "div"
        );


    perfilContainer.className =
        "perfil-container";


    // =====================================
    // CONTENEDOR FOTO
    // =====================================

    const imgContainer =
        document.createElement(
            "div"
        );


    imgContainer.className =
        "perfil-img-container";


    // =====================================
    // FOTO
    // =====================================

    const img =
        document.createElement(
            "img"
        );


    img.src =
        `http://localhost:3000/imgPerfil/${data.FotoPerfil}`;


    img.alt =
        data.usuario;


    img.className =
        "perfil-img";


    // =====================================
    // ONLINE
    // =====================================

    const onlineIndicator =
        document.createElement(
            "span"
        );


    onlineIndicator.className =
        "online-indicator";


    imgContainer.appendChild(
        img
    );


    imgContainer.appendChild(
        onlineIndicator
    );


    // =====================================
    // INFORMACIÓN
    // =====================================

    const perfilInfo =
        document.createElement(
            "div"
        );


    perfilInfo.className =
        "perfil-info";


    // =====================================
    // NOMBRE
    // =====================================

    const username =
        document.createElement(
            "h1"
        );


    username.textContent =
        data.usuario;


    // =====================================
    // UBICACIÓN
    // =====================================

    const ubicacion =
        document.createElement(
            "p"
        );


    ubicacion.className =
        "profile-location";


    ubicacion.textContent =
        "📍 " +
        data.ubicacion;


    // =====================================
    // DESCRIPCIÓN
    // =====================================

    const descripcion =
        document.createElement(
            "p"
        );


    descripcion.className =
        "profile-description";


    descripcion.textContent =
        data.descripcion;


    // =====================================
    // CONSTRUIR INFO
    // =====================================

    perfilInfo.appendChild(
        username
    );


    perfilInfo.appendChild(
        ubicacion
    );


    perfilInfo.appendChild(
        descripcion
    );


    // =====================================
    // CONSTRUIR CABECERA
    // =====================================

    perfilContainer.appendChild(
        imgContainer
    );


    perfilContainer.appendChild(
        perfilInfo
    );


    div.appendChild(
        perfilContainer
    );


    // =====================================
    // ESTADÍSTICAS
    // =====================================

    const stats =
        document.createElement(
            "div"
        );


    stats.className =
        "profile-stats";


    // =====================================
    // CREAR ESTADÍSTICA
    // =====================================

    function CrearEstadistica(
        numero,
        texto
    ) {

        const caja =
            document.createElement(
                "div"
            );


        caja.className =
            "stat";


        const valor =
            document.createElement(
                "strong"
            );


        valor.textContent =
            numero;


        const nombre =
            document.createElement(
                "span"
            );


        nombre.textContent =
            texto;


        caja.appendChild(
            valor
        );


        caja.appendChild(
            nombre
        );


        return caja;

    }


    // =====================================
    // SEGUIDORES
    // =====================================

    stats.appendChild(

        CrearEstadistica(
            data.seguidores.length,
            "Seguidores"
        )

    );


    // =====================================
    // SIGUIENDO
    // =====================================

    stats.appendChild(

        CrearEstadistica(
            data.seguidos.length,
            "Siguiendo"
        )

    );


    // =====================================
    // PROYECTOS
    // =====================================

    stats.appendChild(

        CrearEstadistica(
            0,
            "Proyectos"
        )

    );


    div.appendChild(
        stats
    );


    // =====================================
    // BOTÓN SEGUIR
    // =====================================

    const BtnSeguir =
        document.createElement(
            "button"
        );


    BtnSeguir.className =
        "btn-editar-perfil";


    // =====================================
    // COMPROBAR SI YA SIGUE
    // =====================================

    const siguiendo =
        Array.isArray(
            UsuarioActivo.seguidos
        ) &&
        UsuarioActivo.seguidos.includes(
            data.id
        );


    if (siguiendo) {

        BtnSeguir.textContent =
            "Dejar de seguir";

    } else {

        BtnSeguir.textContent =
            "Seguir";

    }


    // =====================================
    // EVENTO BOTÓN
    // =====================================

    BtnSeguir.addEventListener(
        "click",
        () => {

            followUser(
                data.id
            );

        }
    );


    div.appendChild(
        BtnSeguir
    );


    // =====================================
    // INFORMACIÓN
    // =====================================

    const infoSection =
        document.createElement(
            "div"
        );


    infoSection.className =
        "profile-info-section";


    const infoTitulo =
        document.createElement(
            "h2"
        );


    infoTitulo.textContent =
        "Información";


    const email =
        document.createElement(
            "p"
        );


    email.innerHTML =
        `<span>✉</span> ${data.email}`;


    infoSection.appendChild(
        infoTitulo
    );


    infoSection.appendChild(
        email
    );


    div.appendChild(
        infoSection
    );


    // =====================================
    // PROYECTOS
    // =====================================

    const proyectos =
        document.createElement(
            "section"
        );


    proyectos.className =
        "profile-projects";


    proyectos.id =
        "mis-proyectos";


    // =====================================
    // TÍTULO
    // =====================================

    const proyectosTitulo =
        document.createElement(
            "h2"
        );


    proyectosTitulo.textContent =
        "Proyectos";


    // =====================================
    // LISTA
    // =====================================

    const proyectosLista =
        document.createElement(
            "div"
        );


    proyectosLista.className =
        "proyectos-lista";


    proyectosLista.id =
        "proyectos-lista";


    proyectos.appendChild(
        proyectosTitulo
    );


    proyectos.appendChild(
        proyectosLista
    );


    div.appendChild(
        proyectos
    );


    // =====================================
    // AÑADIR PERFIL A LA PÁGINA
    // =====================================

    lista.appendChild(
        div
    );

}


// =====================================
// CARGAR PROYECTOS
// =====================================

async function CargarProyectos(
    idUsuario
) {

    const contenedor =
        document.getElementById(
            "proyectos-lista"
        );


    if (!contenedor) {

        return;

    }


    try {

        const resultado =
            await fetch(
                `${API}/MisTemas/${idUsuario}`
            );


        const data =
            await resultado.json();


        console.log(
            "Proyectos:",
            data
        );


        if (
            !resultado.ok ||
            !Array.isArray(data)
        ) {

            MostrarProyectosVacios(
                contenedor
            );

            return;

        }


        // =====================================
        // SIN PROYECTOS
        // =====================================

        if (
            data.length === 0
        ) {

            MostrarProyectosVacios(
                contenedor
            );

            return;

        }


        // =====================================
        // ACTUALIZAR NÚMERO DE PROYECTOS
        // =====================================

        const estadisticas =
            document.querySelectorAll(
                ".stat strong"
            );


        if (estadisticas.length >= 3) {

            estadisticas[2].textContent =
                data.length;

        }


        // =====================================
        // PINTAR PROYECTOS
        // =====================================

        data.forEach(
            mostrar => {

                CrearTarjetaTema(
                    mostrar,
                    contenedor
                );

            }
        );


    } catch (error) {

        console.error(
            "Error cargando proyectos:",
            error
        );


        MostrarProyectosVacios(
            contenedor
        );

    }

}


// =====================================
// PROYECTOS VACÍOS
// =====================================

function MostrarProyectosVacios(
    contenedor
) {

    contenedor.innerHTML = "";


    const mensaje =
        document.createElement(
            "p"
        );


    mensaje.className =
        "proyectos-vacio";


    mensaje.textContent =
        "Este usuario todavía no tiene proyectos.";


    contenedor.appendChild(
        mensaje
    );

}


// =====================================
// CREAR TARJETA DE PROYECTO
// =====================================

function CrearTarjetaTema(
    mostrar,
    contenedor
) {

    const div =
        document.createElement("div");

    div.className =
        "proyecto-card";


    // =====================================
    // TÍTULO
    // =====================================

    const titulo =
        document.createElement("div");

    titulo.className =
        "proyecto-titulo";

    titulo.textContent =
        mostrar.titulo;


    // =====================================
    // REPRODUCTOR
    // =====================================

    const reproductor =
        CrearReproductor(mostrar);


    // =====================================
    // INFORMACIÓN
    // =====================================

    const info =
        document.createElement("div");

    info.className =
        "proyecto-info";


    // =====================================
    // GÉNERO
    // =====================================

    const genero =
        document.createElement("div");

    genero.className =
        "proyecto-dato";

    genero.innerHTML =
        `
        <i class="fa-solid fa-music"></i>
        <span>${mostrar.genero}</span>
        `;


    // =====================================
    // TONALIDAD
    // =====================================

    const tonalidad =
        document.createElement("div");

    tonalidad.className =
        "proyecto-dato";

    tonalidad.innerHTML =
        `
        <i class="fa-solid fa-key"></i>
        <span>${mostrar.tonalidad}</span>
        `;


    // =====================================
    // BPM
    // =====================================

    const bpm =
        document.createElement("div");

    bpm.className =
        "proyecto-dato";

    bpm.innerHTML =
        `
        <i class="fa-solid fa-gauge-high"></i>
        <span>${mostrar.bpm} BPM</span>
        `;


    // =====================================
    // LIKES
    // =====================================

    const likes =
        document.createElement("div");

    likes.className =
        "proyecto-dato proyecto-like";

    likes.innerHTML =
        `
        <i class="fa-solid fa-heart"></i>
        <span>${mostrar.likes}</span>
        `;

    const descargarStems = document.createElement("a");


    descargarStems.href =
    `http://localhost:3000/audios/${mostrar.stems}`;

descargarStems.innerHTML =
    `<i class="fa-solid fa-download"></i>`;

descargarStems.download = "";

descargarStems.className =
    "download";



    // =====================================
    // CONSTRUIR
    // =====================================

    info.appendChild(genero);

    info.appendChild(tonalidad);

    info.appendChild(bpm);

    info.appendChild(likes);


    div.appendChild(titulo);

    div.appendChild(reproductor);

    div.appendChild(descargarStems);

    div.appendChild(info);


    contenedor.appendChild(div);

}