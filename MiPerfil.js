// =====================================
// VARIABLES GLOBALES
// =====================================

const UsuarioActivo =
    JSON.parse(localStorage.getItem("UsuarioActivo"));

const API_USER =
    "http://localhost:3000/usuarios";

const API =
    "http://localhost:3000/looperman";

const API_NOTI = "http://localhost:3000/notificaciones";    

const lista =
    document.getElementById("lista");

const id =
    UsuarioActivo.id;


// =====================================
// EVENTOS
// =====================================

window.addEventListener(
    "DOMContentLoaded",
    CargarMiPerfil
);


// =====================================
// PETICIONES
// =====================================

async function CargarMiPerfil() {

    lista.innerHTML = "";

    const resultado =
        await fetch(
            `${API_USER}/MiPerfil/${id}`
        );

    const data =
        await resultado.json();

    console.log(data);


    const project =
        await MisTemas();


    CrearTarjeta(
        data,
        project
    );

}


// =====================================
// EDITAR PERFIL
// =====================================

async function Editar(id, PerfilEditado) {

    const result =
        await fetch(
            `${API_USER}/EditarPerfil/${id}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    PerfilEditado:
                        PerfilEditado
                })
            }
        );


    const appData =
        await result.json();

    console.log(appData);

        if (!result.ok) {

        const error = appData;

        alert(error.mensaje);

        return;

    }

    await CargarMiPerfil();

}


// =====================================
// MIS TEMAS
// =====================================

async function MisTemas() {

    const req =
        await fetch(
            `${API}/MisTemas/${UsuarioActivo.id}`
        );

    const res =
        await req.json();


    console.log(
        "Mis temas:",
        res
    );


    if (!req.ok) {

        alert(
            res.mensaje
        );

        return [];

    }


    return res;

};



async function EliminarTema (id){
    
    const request = await fetch(`${API}/${id}`, {

        method: "DELETE",
        headers: {

            "Content-Type" : "application/json"

        },

    });

    const response = await request.json();

    console.log(response);

    if(!request.ok){

        const error = response;

        alert(error.mensaje);

        return;

    }

    CargarMiPerfil();

};


//NOTIFICACIONES :

async function CargarNotificaciones(id, indicadorNotificaciones) {

    const reques =
        await fetch(`${API_NOTI}/${id}`);

    const resp =
        await reques.json();

        console.log("🔔 NOTIFICACIONES RECIBIDAS:", resp);

    const SinLeer = resp.some(notifi=> notifi.leida === false);
    
    if(SinLeer){

        indicadorNotificaciones.style.display = "block";


    }else{

        indicadorNotificaciones.style.display = "none";

    }


    // =====================================
    // COMPROBAR SI YA EXISTE EL PANEL
    // =====================================

    const panel =
        document.querySelector(".notificaciones-panel");


    if (!panel) {

        // =====================================
        // CREAR PANEL
        // =====================================

        const CajaNotificaciones =
            document.createElement("div");

        CajaNotificaciones.className =
            "notificaciones-panel";


        // =====================================
        // TÍTULO
        // =====================================

        const titulo =
            document.createElement("h2");

        titulo.textContent =
            "Notificaciones";

        CajaNotificaciones.appendChild(
            titulo
        );


        // =====================================
        // MOSTRAR NOTIFICACIONES
        // =====================================

       for (const noti of resp) {

        console.log("👉 NOTIFICACIÓN:", noti);

            const pedir =
                await fetch(
                    `${API_USER}/perfiles/${noti.emisor}`
                );

            const recibir =
                await pedir.json();

            if(UsuarioActivo.usuario === recibir.usuario){

                continue;
            }    

                 console.log("👤 EMISOR:", recibir);


            const itemNotificacion = document.createElement("div");

            itemNotificacion.className = "notificacion-item";    


            const notificacion =
                document.createElement("p");

            const imgPerfilNoti =
                document.createElement("img");


                //NOTIFICACION FOLLOW : --------------------------------------------------------------------------------------------------------------------------------


                if(noti.tipo === "follow"){

                notificacion.textContent =
                recibir.usuario +
                " ha comenzado a seguirte";


            imgPerfilNoti.src =
                `http://localhost:3000/imgPerfil/${recibir.FotoPerfil}`;

            imgPerfilNoti.alt =
                recibir.usuario;


                //NOTIFICACION LIKE :----------------------------------------------------------------------------------------------------------------------------------


            }else if(noti.tipo === "like"){

                const pedirTema = await fetch(`${API}/${noti.audioID}`);
                const RecibirTema  = await pedirTema.json();

                 console.log("🎵 AUDIO:", RecibirTema);

                notificacion.textContent = "A" + " " + recibir.usuario + " " + "le ha gustado tu maqueta :" + " " + RecibirTema.titulo;

                imgPerfilNoti.src =
                `http://localhost:3000/imgPerfil/${recibir.FotoPerfil}`;

                imgPerfilNoti.alt =
                recibir.usuario;


                //NOTIFICACION COMENTARIO : ---------------------------------------------------------------------------------------------------------------------------


            }else if (noti.tipo === "comentario"){

                const PedirComment = await fetch(`${API}/${noti.audioID}`);

                const RecibirComment = await PedirComment.json();

                notificacion.textContent = recibir.usuario + " " + "ha comentado en tu maqueta : " + " " + RecibirComment.titulo;


                imgPerfilNoti.src =
                `http://localhost:3000/imgPerfil/${recibir.FotoPerfil}`;

                imgPerfilNoti.alt =
                recibir.usuario;

            }


       itemNotificacion.appendChild(imgPerfilNoti);
       itemNotificacion.appendChild(notificacion);

       CajaNotificaciones.appendChild(itemNotificacion);

        };


        // =====================================
        // MOSTRAR PANEL
        // =====================================

        document.body.appendChild(
            CajaNotificaciones
        );

        setTimeout(() => {
    CajaNotificaciones.classList.add("mostrar");
}, 100);

    }else{

        panel.remove();



    }

}


// =====================================
// CREAR TARJETA DE PROYECTO
// =====================================

function CrearTarjetaTemas(
    mostrar,
    contenedor
) {


    const div2 =
        document.createElement("div");

    div2.className =
        "proyecto-card";


        const BtnEliminarTema = document.createElement("button");

        BtnEliminarTema.type = "button";

        BtnEliminarTema.innerHTML = `<i class="fa-solid fa-trash"></i>`;

        BtnEliminarTema.className = "BtnEliminar";

    const info =
        document.createElement("div");

    info.className =
        "proyecto-info";


    const titulo =
        document.createElement("h3");

    titulo.textContent =
        mostrar.titulo;


    const detalles =
        document.createElement("div");

    detalles.className =
        "proyecto-detalles";


    const genero =
        document.createElement("span");

    genero.innerHTML =
        `<i class="fa-solid fa-hashtag"></i> ${mostrar.genero}`;


    const tonalidad =
        document.createElement("span");

    tonalidad.innerHTML =
        `<i class="fa-solid fa-music"></i> ${mostrar.tonalidad}`;


    const bpm =
        document.createElement("span");

    bpm.innerHTML =
        `<i class="fa-solid fa-wave-square"></i> ${mostrar.bpm} BPM`;


    const likes =
        document.createElement("span");

    likes.innerHTML =
        `<i class="fa-solid fa-heart"></i> ${mostrar.likes}`;


    detalles.appendChild(
        genero
    );

    detalles.appendChild(
        tonalidad
    );

    detalles.appendChild(
        bpm
    );

    detalles.appendChild(
        likes
    );

    detalles.appendChild(
        BtnEliminarTema
    );


    info.appendChild(
        titulo
    );

    info.appendChild(
        detalles
    );


    const reproductor =
        CrearReproductor(
            mostrar
        );


    div2.appendChild(
        info
    );

    div2.appendChild(
        reproductor
    );

    contenedor.appendChild(
        div2
    );

    BtnEliminarTema.addEventListener("click", () => {
 Swal.fire({
    title: "¿Estas seguro?",
    text: "Esta acción no se puede deshacer.",
    icon: "warning",
     background: "#12121a",
    color: "#f5f5f7",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
    }).then((result) => {

        if(result.isConfirmed){
            EliminarTema(mostrar.id);
        }

    });

    })

}


// =====================================
// CREAR PERFIL
// =====================================

function CrearTarjeta(
    data,
    project
) {

    const div =
        document.createElement("div");

    div.className =
        "profile-card";


    // =====================================
    // CABECERA
    // =====================================

    const rol = document.createElement("p");

    rol.textContent = data.rol;

    rol.className = "rol-target";

    const perfilContainer =
        document.createElement("div");

    perfilContainer.className =
        "perfil-container";


    const imgContainer =
        document.createElement("div");

    imgContainer.className =
        "perfil-img-container";


    const img =
        document.createElement("img");

    img.src =
        `http://localhost:3000/imgPerfil/${data.FotoPerfil}`;

    img.alt =
        data.usuario;

    img.className =
        "perfil-img";


    const onlineIndicator =
        document.createElement("span");

    onlineIndicator.className =
        "online-indicator";


    imgContainer.appendChild(
        img
    );

    imgContainer.appendChild(
        onlineIndicator
    );


    // =====================================
    // INFORMACIÓN PRINCIPAL
    // =====================================

    const perfilInfo =
        document.createElement("div");

    perfilInfo.className =
        "perfil-info";


    const VerNotificaciones = document.createElement("button");
    
    VerNotificaciones.innerHTML = `<i class="fa-solid fa-bell"></i>`;

    VerNotificaciones.type = "button";

    VerNotificaciones.className = "BtnNotificaciones";


    const indicadorNotificaciones = document.createElement("span");

indicadorNotificaciones.className = "notificaciones-sin-leer";

VerNotificaciones.appendChild(indicadorNotificaciones);


    const username =
        document.createElement("h1");

    username.textContent =
        data.usuario;


    const ubicacion =
        document.createElement("p");

    ubicacion.className =
        "profile-location";

    ubicacion.textContent =
        "📍 " + data.ubicacion;


    const descripcion =
        document.createElement("p");

    descripcion.className =
        "profile-description";

    descripcion.textContent =
        data.descripcion;


    perfilInfo.appendChild(
        username
    );

    perfilInfo.appendChild(
        ubicacion
    );

    perfilInfo.appendChild(
        descripcion
    );

    perfilInfo.appendChild(
        rol
    );


    perfilContainer.appendChild(
        imgContainer
    );

    perfilContainer.appendChild(
        perfilInfo
    );

    perfilInfo.appendChild(
        VerNotificaciones
    );


    VerNotificaciones.addEventListener("click", async () => {

        await CargarNotificaciones(UsuarioActivo.id, indicadorNotificaciones);


        const resultado = await fetch(`${API_NOTI}/leer/${UsuarioActivo.id}`, {

            method: "PUT"

        });

        const dating = await resultado.json();

        console.log(dating);


    });


    // =====================================
    // ESTADÍSTICAS
    // =====================================

    const stats =
        document.createElement("div");

    stats.className =
        "profile-stats";


    function CrearEstadistica(
        numero,
        texto
    ) {

        const caja =
            document.createElement("div");

        caja.className =
            "stat";


        const valor =
            document.createElement("strong");

        valor.textContent =
            numero;


        const nombre =
            document.createElement("span");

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


    stats.appendChild(
        CrearEstadistica(
            data.seguidores.length,
            "Seguidores"
        )
    );


    stats.appendChild(
        CrearEstadistica(
            data.seguidos.length,
            "Siguiendo"
        )
    );


    stats.appendChild(
        CrearEstadistica(
            project.length,
            "Proyectos"
        )
    );


    // =====================================
    // BOTÓN EDITAR
    // =====================================

    const EditarPerfil =
        document.createElement("button");

    EditarPerfil.className =
        "btn-editar-perfil";

    EditarPerfil.type =
        "button";

    EditarPerfil.textContent =
        "Editar perfil";


    // =====================================
    // INFORMACIÓN
    // =====================================

    const infoSection =
        document.createElement("div");

    infoSection.className =
        "profile-info-section";


    const infoTitulo =
        document.createElement("h2");

    infoTitulo.textContent =
        "Información";


    const email =
        document.createElement("p");

    email.innerHTML =
        `<span>✉</span> ${data.email}`;


    infoSection.appendChild(
        infoTitulo
    );

    infoSection.appendChild(
        email
    );


    // =====================================
    // PROYECTOS
    // =====================================

    const proyectos =
        document.createElement("section");

    proyectos.className =
        "profile-projects";

    proyectos.id =
        "mis-proyectos";


    const proyectosTitulo =
        document.createElement("h2");

    proyectosTitulo.textContent =
        "Mis Proyectos";


    const proyectosLista =
        document.createElement("div");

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


    // =====================================
    // CONSTRUIR PERFIL
    // =====================================

    div.appendChild(
        perfilContainer
    );

    div.appendChild(
        stats
    );

    div.appendChild(
        EditarPerfil
    );

    div.appendChild(
        infoSection
    );

    div.appendChild(
        proyectos
    );


    lista.appendChild(
        div
    );


    // =====================================
    // MOSTRAR PROYECTOS
    // =====================================

    const contenedor =
        document.getElementById(
            "proyectos-lista"
        );


    if (
        !Array.isArray(project) ||
        project.length === 0
    ) {

        const mensaje =
            document.createElement("p");

        mensaje.className =
            "proyectos-vacio";

        mensaje.textContent =
            "Aquí aparecerán tus proyectos y colaboraciones.";


        contenedor.appendChild(
            mensaje
        );

    } else {

        project.forEach(
            mostrar => {

                CrearTarjetaTemas(
                    mostrar,
                    contenedor
                );

            }
        );

    }


    // =====================================
    // ABRIR MODAL
    // =====================================

    EditarPerfil.addEventListener(
        "click",
        () => {

            // Evitar duplicados

            if (
                document.querySelector(
                    ".editar-overlay"
                )
            ) {

                return;

            }


            // =====================================
            // OVERLAY
            // =====================================

            const overlay =
                document.createElement("div");

            overlay.className =
                "editar-overlay";


            // =====================================
            // MODAL
            // =====================================

            const modal =
                document.createElement("div");

            modal.className =
                "editar-container";


            // =====================================
            // CABECERA
            // =====================================

            const cabecera =
                document.createElement("div");

            cabecera.className =
                "editar-header";


            const tituloModal =
                document.createElement("h2");

            tituloModal.textContent =
                "Editar perfil";


            // =====================================
            // BOTÓN X
            // =====================================

            const cerrar =
                document.createElement("button");

            cerrar.className =
                "cerrar-editar";

            cerrar.type =
                "button";

            cerrar.setAttribute(
                "aria-label",
                "Cerrar"
            );

            cerrar.innerHTML =
                "&times;";


            cabecera.appendChild(
                tituloModal
            );

            cabecera.appendChild(
                cerrar
            );


            // =====================================
            // CAMPO USUARIO
            // =====================================

            const CampoUsuario =
                document.createElement("input");

            CampoUsuario.type =
                "text";

            CampoUsuario.placeholder =
                "Nombre de usuario";

            CampoUsuario.value =
                data.usuario;


            // =====================================
            // CAMPO UBICACIÓN
            // =====================================

            const CampoUbicacion =
                document.createElement("input");

            CampoUbicacion.type =
                "text";

            CampoUbicacion.placeholder =
                "Ubicación";

            CampoUbicacion.value =
                data.ubicacion;


            // =====================================
            // CAMPO DESCRIPCIÓN
            // =====================================

            const CampoDescripcion =
                document.createElement("textarea");

            CampoDescripcion.placeholder =
                "Descripción";

            CampoDescripcion.value =
                data.descripcion;


            // =====================================
            // BOTÓN GUARDAR
            // =====================================

            const BtnModificar =
                document.createElement("button");

            BtnModificar.className =
                "btn-guardar-perfil";

            BtnModificar.type =
                "button";

            BtnModificar.textContent =
                "Guardar cambios";


            // =====================================
            // CONSTRUIR MODAL
            // =====================================

            modal.appendChild(
                cabecera
            );

            modal.appendChild(
                CampoUsuario
            );

            modal.appendChild(
                CampoUbicacion
            );

            modal.appendChild(
                CampoDescripcion
            );

            modal.appendChild(
                BtnModificar
            );


            overlay.appendChild(
                modal
            );

            document.body.appendChild(
                overlay
            );


            // =====================================
            // BLOQUEAR SCROLL
            // =====================================

            document.body.style.overflow =
                "hidden";


            // =====================================
            // ANIMACIÓN
            // =====================================

            requestAnimationFrame(
                () => {

                    overlay.classList.add(
                        "editar-overlay-visible"
                    );

                }
            );


            // =====================================
            // CERRAR MODAL
            // =====================================

            function CerrarModal() {

                overlay.classList.remove(
                    "editar-overlay-visible"
                );

                document.body.style.overflow =
                    "";


                document.removeEventListener(
                    "keydown",
                    EscCerrar
                );


                setTimeout(
                    () => {

                        if (
                            overlay.parentNode
                        ) {

                            overlay.remove();

                        }

                    },
                    200
                );

            }


            // =====================================
            // BOTÓN X
            // =====================================

            cerrar.addEventListener(
                "click",
                CerrarModal
            );


            // =====================================
            // CLIC FUERA
            // =====================================

            overlay.addEventListener(
                "click",
                (e) => {

                    if (
                        e.target === overlay
                    ) {

                        CerrarModal();

                    }

                }
            );


            // =====================================
            // ESC
            // =====================================

            function EscCerrar(e) {

                if (
                    e.key === "Escape"
                ) {

                    CerrarModal();

                }

            }


            document.addEventListener(
                "keydown",
                EscCerrar
            );


            // =====================================
            // GUARDAR CAMBIOS
            // =====================================

            BtnModificar.addEventListener(
                "click",
                async () => {

                    const usern =
                        CampoUsuario.value
                            .trim()
                            .toLowerCase();


                    const ubi =
                        CampoUbicacion.value
                            .trim();


                    const descrip =
                        CampoDescripcion.value
                            .trim();


                    // =====================================
                    // VALIDACIÓN
                    // =====================================

                    if (
                        usern === "" ||
                        ubi === "" ||
                        descrip === ""
                    ) {

                        return;

                    }


                    const PerfilEditado = {

                        usern:
                            usern,

                        ubi:
                            ubi,

                        descrip:
                            descrip

                    };


                    // =====================================
                    // ESTADO GUARDANDO
                    // =====================================

                    BtnModificar.disabled =
                        true;

                    BtnModificar.textContent =
                        "Guardando...";


                    try {

                        await Editar(
                            data.id,
                            PerfilEditado
                        );


                        // =====================================
                        // ACTUALIZAR USUARIO ACTIVO
                        // =====================================

                        if (
                            UsuarioActivo
                        ) {

                            UsuarioActivo.usuario =
                                usern;

                            localStorage.setItem(
                                "UsuarioActivo",
                                JSON.stringify(
                                    UsuarioActivo
                                )
                            );

                        }


                        // =====================================
                        // CERRAR MODAL
                        // =====================================

                        CerrarModal();


                    } catch (error) {

                        console.error(
                            "Error al guardar el perfil:",
                            error
                        );


                        BtnModificar.disabled =
                            false;

                        BtnModificar.textContent =
                            "Guardar cambios";


                        alert(
                            "No se han podido guardar los cambios."
                        );

                    }

                }
            );


            // =====================================
            // FOCUS
            // =====================================

            CampoUsuario.focus();

        }
    );

}