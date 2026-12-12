
// =====================================
// VARIABLES GLOBALES
// =====================================
const bienvenida = document.getElementById("intro-copy");
const btnStems = document.getElementById("upload-link");
const BuscarUser = document.getElementById("SearchUser");
const lista = document.getElementById("lista");
const select = document.getElementById("genero");
const btn = document.getElementById("btn");
const lista_usuarios = document.getElementById("lista_usuarios");
const LogOut = document.getElementById("LogOut");
const ver_notis = document.getElementById("ver_notis");
const contenedor_notificaciones = document.getElementById("contenedor_notificaciones");
const panel_notificaciones = document.getElementById("panel_notificaciones");
const lista_notificaciones = document.getElementById("lista_notificaciones");
const cerrar_notis = document.getElementById("cerrar_notis");
const num_notis = document.getElementById("num_notis");
const search_controls = document.querySelector(".search-controls");

const API_URL = window.location.hostname === "localhost" || 
window.location.hostname === "127.0.0.1" 
? "http://127.0.0.1:3000"
: "https://stemfy-production.up.railway.app";

const API_CUANTAS_PUBLICACIONES_HAS_SUBIDO = `${API_URL}/limite_publicaciones`;
const API_PUBLICACIONES = `${API_URL}/publicaciones`;
const API_COLABORACIONES = `${API_URL}/colaboraciones`;
const API_SESSION = `${API_URL}/session`;
const API_BUSCAR_USER = `${API_URL}/buscar_usuario`;
const API_FILTRAR_GENERO = `${API_URL}/filtrar_genero`;
const API_LOG_OUT = `${API_URL}/LogOut`;
const API_LIKE = `${API_URL}/like`;
const API_NOTIFICACIONES = `${API_URL}/notificaciones`;
const API_LEIDA = `${API_URL}/leida`;


let UsuarioActivo;

let colaboraciones;

let limite_publicaciciones;

// =====================================
// EVENTOS
// =====================================

window.addEventListener("DOMContentLoaded", async () => {

    const request = await fetch(API_SESSION, {
        method: "GET",
        credentials: "include"
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    UsuarioActivo = response.usuarioID;

    const PedirColabs = await fetch(API_COLABORACIONES, {
        method: "GET",
        credentials: "include"
    });

    const RecibirColabs = await PedirColabs.json();

    if(!PedirColabs.ok){
        alert(RecibirColabs.mensaje);
        return;
    }

    colaboraciones = RecibirColabs;

    console.log(colaboraciones);

    CargarTodo();

});

document.addEventListener("DOMContentLoaded", ComprobarLimitePublicaciones);
document.addEventListener("DOMContentLoaded", ComprobarNotificaciones);

async function ComprobarLimitePublicaciones(){
    const request = await fetch(API_CUANTAS_PUBLICACIONES_HAS_SUBIDO, {
        method: "GET",
        credentials: "include"
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    };

    console.log(response, "Publicaciones subidas por mi");

   limite_publicaciciones = response[0].total_publicaciones;
}

async function ComprobarNotificaciones() {
    const request = await fetch(API_NOTIFICACIONES, {
        method: "GET",
        credentials: "include"
    });

    const response = await request.json();

    if (!request.ok) {
        alert(response.mensaje);
        return null;
    }

    const pendientes = response.notificaciones.filter(n => !n.leida);

    const total = Number(response.num_notificaciones) || 0;
    num_notis.textContent = total > 99 ? "99+" : String(total);
    num_notis.hidden = total === 0;

    return pendientes;
}


ver_notis.addEventListener("click", async () => {
    if (!panel_notificaciones.hidden) {
        CerrarPanelNotificaciones();
        return;
    }

    const pendientes = await ComprobarNotificaciones();

    if (pendientes === null) return;

    lista_notificaciones.replaceChildren();

    if (pendientes.length === 0) {
        const vacio = document.createElement("p");
        vacio.classList.add("notification-empty");
        vacio.textContent = "No tienes notificaciones nuevas.";
        lista_notificaciones.appendChild(vacio);
    } else {
        pendientes.forEach(n => {
            const notificacion = document.createElement("article");
            notificacion.classList.add("notification-item");

            const avatar = document.createElement("span");
            avatar.classList.add("notification-item-avatar");

            const imgPerfil = document.createElement("img");
            imgPerfil.classList.add("notification-avatar-image");
            imgPerfil.alt = `Foto de perfil de ${n.emisor_nombre}`;

            const avatarFallback = document.createElement("i");
            avatarFallback.classList.add("fa-solid", "fa-user");
            avatarFallback.setAttribute("aria-hidden", "true");
            avatar.appendChild(avatarFallback);

            if (n.emisor_foto) {
                imgPerfil.addEventListener("load", () => avatarFallback.remove(), { once: true });
                imgPerfil.addEventListener("error", () => imgPerfil.remove(), { once: true });
                imgPerfil.src = `${API_URL}/imgPerfil/${encodeURIComponent(n.emisor_foto)}`;
                avatar.appendChild(imgPerfil);
            }

            const likeBadge = document.createElement("span");
            likeBadge.classList.add("notification-like-badge");
            likeBadge.innerHTML = '<i class="fa-solid fa-heart" aria-hidden="true"></i>';
            avatar.appendChild(likeBadge);

            const contenido = document.createElement("p");
            contenido.classList.add("notification-item-message");
            const emisor = document.createElement("strong");
            emisor.textContent = n.emisor_nombre;
            const publicacion = document.createElement("strong");
            publicacion.textContent = n.publicacion_titulo;
            contenido.append("A", " ", emisor, " le ha gustado tu tema ", publicacion);

            const nuevo = document.createElement("span");
            nuevo.classList.add("notification-unread-dot");
            nuevo.setAttribute("aria-label", "Nueva");

            notificacion.append(avatar, contenido, nuevo);
            lista_notificaciones.appendChild(notificacion);
        });
    }

    AbrirPanelNotificaciones();

    if (pendientes.length === 0) return;

    const leida = await fetch(API_LEIDA, {
        method: "PATCH",
        credentials: "include"
    });

    const respuesta = await leida.json();

    if (!leida.ok) {
        alert(respuesta.mensaje);
        return;
    }

    num_notis.hidden = true;
    num_notis.textContent = "0";
    lista_notificaciones.querySelectorAll(".notification-unread-dot").forEach(indicador => {
        indicador.remove();
    });

});

cerrar_notis.addEventListener("click", CerrarPanelNotificaciones);

document.addEventListener("click", event => {
    if (!contenedor_notificaciones.contains(event.target)) {
        CerrarPanelNotificaciones();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        CerrarPanelNotificaciones();
    }
});

function AbrirPanelNotificaciones() {
    panel_notificaciones.hidden = false;
    ver_notis.setAttribute("aria-expanded", "true");
}

function CerrarPanelNotificaciones() {
    panel_notificaciones.hidden = true;
    ver_notis.setAttribute("aria-expanded", "false");
}


function MostrarPlanes(){
            document.querySelector(".ventana_planes")?.remove();

            const ventana_planes = document.createElement("div");
            ventana_planes.classList.add("ventana_planes");
            ventana_planes.setAttribute("role", "dialog");
            ventana_planes.setAttribute("aria-modal", "true");
            ventana_planes.setAttribute("aria-label", "Planes de STEMFY");

            ventana_planes.innerHTML = `
                <div class="planes-modal">
                    <button class="planes-cerrar" type="button" aria-label="Cerrar planes">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                    <div class="planes-cabecera">
                        <span class="planes-etiqueta"><i class="fa-solid fa-bolt"></i> Impulsa tu musica</span>
                        <h2>Elige tu plan</h2>
                        <p>Publica tus stems y haz crecer tu comunidad.</p>
                    </div>
                    <div class="planes-grid">
                        <article class="tarjeta-plan plan_basico">
                            <div class="plan-icono"><i class="fa-solid fa-seedling"></i></div>
                            <h3>Emergente</h3>
                            <p class="plan-descripcion">Ideal para comenzar</p>
                            <div class="plan-precio"><strong>4,99 EUR</strong><span>/mes</span></div>
                            <ul>
                                <li><i class="fa-solid fa-check"></i> 2 publicaciones al mes</li>
                                <li><i class="fa-solid fa-check"></i> Perfil de artista</li>
                                <li><i class="fa-solid fa-check"></i> Descargas comunitarias</li>
                            </ul>
                            <button type="button" class="plan-boton">Elegir Emergente</button>
                        </article>

                        <article class="tarjeta-plan plan_avanzado plan-destacado">
                            <span class="plan-popular">Mas popular</span>
                            <div class="plan-icono"><i class="fa-solid fa-rocket"></i></div>
                            <h3>Avanzado</h3>
                            <p class="plan-descripcion">Para crecer a diario</p>
                            <div class="plan-precio"><strong>7,99 EUR</strong><span>/mes</span></div>
                            <ul>
                                <li><i class="fa-solid fa-check"></i> 3 canciones al mes</li>
                                <li><i class="fa-solid fa-check"></i> Perfil destacado</li>
                                <li><i class="fa-solid fa-check"></i> Analiticas basicas</li>
                            </ul>
                            <button type="button" class="plan-boton">Elegir Avanzado</button>
                        </article>

                        <article class="tarjeta-plan plan_pro">
                            <div class="plan-icono"><i class="fa-solid fa-crown"></i></div>
                            <h3>Pro</h3>
                            <p class="plan-descripcion">Sin limites para crear</p>
                            <div class="plan-precio"><strong>12,99 EUR</strong><span>/mes</span></div>
                            <ul>
                                <li><i class="fa-solid fa-check"></i> 10 subidas al mes</li>
                                <li><i class="fa-solid fa-check"></i> Posicion destacada</li>
                                <li><i class="fa-solid fa-check"></i> Analiticas completas</li>
                            </ul>
                            <button type="button" class="plan-boton">Elegir Pro</button>
                        </article>
                    </div>
                </div>
            `;

            document.body.appendChild(ventana_planes);
            document.body.classList.add("planes-abierto");

            let cerrarConEscape;

            const cerrar = () => {
                ventana_planes.remove();
                document.body.classList.remove("planes-abierto");
                if (cerrarConEscape) document.removeEventListener("keydown", cerrarConEscape);
            };

            ventana_planes.querySelector(".planes-cerrar").addEventListener("click", cerrar);
            ventana_planes.addEventListener("click", (evento) => {
                if (evento.target === ventana_planes) cerrar();
            });

            cerrarConEscape = (evento) => {
                if (evento.key === "Escape") {
                    cerrar();
                    document.removeEventListener("keydown", cerrarConEscape);
                }
            };
            document.addEventListener("keydown", cerrarConEscape);
}


BuscarUser.addEventListener("input", BuscarUsuario);
select.addEventListener("change", FiltrarGenero);

// =====================================
// SIDEBAR
// =====================================
LogOut.addEventListener("click", log_out);

// =====================================
// CARGAR PUBLICACIONES
// =====================================
async function CargarTodo() {

    // LIMITE DE PUBLICACIONES POR MES : -------------------------------------

           if(limite_publicaciciones === 2){
        btnStems.disabled = true;
        btnStems.classList.add("btn_block");
        btnStems.setAttribute("aria-label", "STEMS bloqueado. Mejora tu plan");
        btnStems.setAttribute("title", "Mejora tu plan");
    }

    btnStems.addEventListener("click", (e) => {
        if(limite_publicaciciones <= 1){
            return;
        }else{
            e.preventDefault();

            MostrarPlanes();
        }
    })

    // ----------------------------------------------------------------------
  
    const request = await fetch(API_PUBLICACIONES, {
        credentials: "include"
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    console.log(response);

   
    response.forEach(mostrar=> {

        if(mostrar.usuario_id === UsuarioActivo){
            return;
        }

        CrearTarjeta(mostrar);

    })

}

async function log_out(){
    const request = await fetch(API_LOG_OUT,{
        method: "POST",
        credentials: "include"
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    console.log(response);

    const loader = document.createElement("div");
loader.classList.add("loader_logout");

for(let i = 0; i < 5; i++){
    const punto = document.createElement("span");
    punto.classList.add("punto");
    loader.appendChild(punto);
}

document.body.appendChild(loader);

    setTimeout(() => {
        window.location.href = "./LogIn.html"
    }, 2000);
}

// =====================================
// BUSCAR USUARIO
// =====================================
async function BuscarUsuario() {

    lista_usuarios.innerHTML = "";

        if(BuscarUser.value == ""){
    lista_usuarios.innerHTML = "";
}

    const busqueda = BuscarUser.value.trim().toLowerCase();

    if(busqueda == "")return;

    const request = await fetch(`${API_BUSCAR_USER}/${busqueda}`,{
        method: "GET",
        credentials: "include"
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }
    console.log(response);

    response.forEach(mostrar=> {

    const contenedor = document.createElement("div");

    const contenido = document.createElement("p");

    const foto = document.createElement("img");

    foto.classList.add("foto_busqueda");

    contenido.textContent = mostrar.nombre;

    foto.src = `${API_URL}/imgPerfil/${mostrar.foto}`;

    contenedor.appendChild(foto);
    contenedor.appendChild(contenido);

    lista_usuarios.appendChild(contenedor);

    contenido.addEventListener("click", () => {
        window.open(`Perfiles.html?id=${mostrar.id}`, "_blank");
    })

    })

}

// =====================================
// FILTRAR POR GÉNERO
// =====================================
async function FiltrarGenero() {
    lista.innerHTML = "";
    const genero = select.value;

    const request = await fetch(`${API_FILTRAR_GENERO}/${encodeURIComponent(genero)}`, {
        method: "GET",
        credentials: "include"
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    console.log(response, "FILTRADO");

const Filtrar_UsuarioActivo = response.filter(filtra=> Number(filtra.usuario_id) !== Number(UsuarioActivo));


    const NoHayPublicaciones = document.createElement("h3");
    const DivNoResultados = document.createElement("div");

    if (Filtrar_UsuarioActivo.length === 0) {

        NoHayPublicaciones.textContent = `Todavía no hay publicaciones de ${genero}`;
        DivNoResultados.classList.add("NoHayPublicaciones");
        DivNoResultados.appendChild(NoHayPublicaciones);
        lista.appendChild(DivNoResultados);

        return;
    }

    Filtrar_UsuarioActivo.forEach(mostrar => {
        CrearTarjetaFiltrado(mostrar);
    });
}


async function DescargarStems (mostrar, tarjeta) {

    //CONFIRMAR ANTES DE INICIAR COLABORACION : --------------------------------------

    const tarjeta_confirmar = document.createElement("div");
    tarjeta_confirmar.classList.add("tarjeta_confirmar");
    const pregunta = document.createElement("p");
    pregunta.textContent = "¿Deseas descargar los stems de este proyecto?";
    const mensaje = document.createElement("p");
    mensaje.textContent = "Al hacerlo comenzaras una colaboración y tendras la oportunidad de subir tu versión de la canción en colaboraciones";
    const salto_linea = document.createElement("br");
    const btn_aceptar = document.createElement("button");
    btn_aceptar.textContent = "Aceptar";
    const btn_cancelar = document.createElement("button");
    btn_cancelar.textContent = "Cancelar";

    const caja_botones = document.createElement("div");

    caja_botones.classList.add("caja_botones");

    btn_cancelar.classList.add("btn_cancelar");
    btn_aceptar.classList.add("btn_aceptar");

    tarjeta_confirmar.appendChild(pregunta, salto_linea);
    tarjeta_confirmar.appendChild(mensaje);
    caja_botones.appendChild(btn_aceptar);
    caja_botones.appendChild(btn_cancelar);
    tarjeta_confirmar.appendChild(caja_botones);

    document.body.appendChild(tarjeta_confirmar);

    //SI EL USUARIO CANCELA : --------------------------------------

    btn_cancelar.addEventListener("click", () => {
        tarjeta_confirmar.remove();
        return;
    });

// SI EL USUARIO ACEPTA : --------------------------------------

    btn_aceptar.addEventListener("click", async () => {
        tarjeta_confirmar.remove();

            const request = await fetch(API_COLABORACIONES, {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify({publicacion_id: mostrar.id, receptor_id: mostrar.usuario_id})
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    console.log(response);

    colaboraciones.push({
        id: response.result,
        publicacion_id: mostrar.id
    });

    const enlaceDescarga = document.createElement("a");

enlaceDescarga.href = `${API_URL}/stems/${mostrar.stems}`;
enlaceDescarga.download = mostrar.stems;

document.body.appendChild(enlaceDescarga);

enlaceDescarga.click();

enlaceDescarga.remove();


const container = tarjeta.querySelector(".contenedor_descargar");


container.remove();
        
    });


}



//FUNCION LIKE : --------------------------------------

async function DarLike(publicacion_id, usuario_id) {
    const request = await fetch(API_LIKE, {
        method: "POST",
        headers:{
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify({publicacion_id, usuario_id})
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }
    console.log(response);
}



// FUNCIONES DOM : ----------------------------------------------------

function CrearTarjeta(mostrar){

    const tarjeta = document.createElement("article");

    tarjeta.classList.add("tarjeta");

    const titulo = document.createElement("h4");
    const genero = document.createElement("p");
    const bpm = document.createElement("p");
    const tonalidad = document.createElement("p");
    const usuario = document.createElement("p");
    const btn_like = document.createElement("button");

    titulo.textContent = mostrar.titulo;
    genero.textContent = "#" + mostrar.genero;
    bpm.textContent = mostrar.bpm + " " + "bpm";
    tonalidad.textContent = mostrar.tonalidad;
    usuario.textContent = "Subido por: " + mostrar.usuario;
    btn_like.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-thumb-up"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 11v8a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1h3a4 4 0 0 0 4 -4v-1a2 2 0 0 1 4 0v5h3a2 2 0 0 1 2 2l-1 5a2 3 0 0 1 -2 2h-7a3 3 0 0 1 -3 -3" /></svg>`;
    btn_like.classList.add("btn_like");

    //CONTENEDOR INFORMACION : --------------------------

    const informacion = document.createElement("div");
    informacion.classList.add("tarjeta-info");

    const contenedor_descargar = document.createElement("div");

    contenedor_descargar.classList.add("contenedor_descargar");

        const descargar = document.createElement("a");

        descargar.classList.add("descargas");



            descargar.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-download">
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
	<path d="M7 11l5 5l5 -5" />
	<path d="M12 4l0 12" />
</svg>`;



    descargar.classList.add("descargar");

    descargar.addEventListener("click", () => {
        DescargarStems(mostrar, tarjeta);
    })

    informacion.appendChild(titulo);
    informacion.appendChild(genero);
    informacion.appendChild(bpm);
    informacion.appendChild(tonalidad);
    informacion.appendChild(usuario);
    contenedor_descargar.appendChild(btn_like);
    contenedor_descargar.appendChild(descargar);

    btn_like.addEventListener("click", () => {
        DarLike(mostrar.id, mostrar.usuario_id);
        btn_like.classList.toggle("liked");
    })


 const permiso = UsuarioActivo === mostrar.usuario_id;
 const entregaRealizada = Number(mostrar.entregado_por_mi) === 1;

    if(permiso || entregaRealizada){
        descargar.remove();
    }

    if(permiso){
        usuario.textContent = "Tu proyecto";
        tarjeta.classList.add("dueño-tarjeta");
    }

        const colaboracion = colaboraciones.find(colaboracion=> {
        return colaboracion.publicacion_id === mostrar.id;
    })

    //REPRODUCTOR : --------------------------------------

    const reproductor = CrearReproductor(mostrar);

    tarjeta.appendChild(informacion);
    tarjeta.appendChild(reproductor);
    tarjeta.appendChild(contenedor_descargar);

        if(colaboracion){
        descargar.remove();
    }

    lista.appendChild(tarjeta);

}

function CrearTarjetaFiltrado(mostrar){

    const tarjeta = document.createElement("article");

    tarjeta.classList.add("tarjeta");

    const titulo = document.createElement("h4");
    const genero = document.createElement("p");
    const bpm = document.createElement("p");
    const tonalidad = document.createElement("p");
    const usuario = document.createElement("p");

    titulo.textContent = mostrar.titulo;
    genero.textContent = "#" + mostrar.genero;
    bpm.textContent = mostrar.bpm + " " + "bpm";
    tonalidad.textContent = mostrar.tonalidad;
    usuario.textContent = "Subido por: " + mostrar.nombre;

    //CONTENEDOR INFORMACION : --------------------------

    const informacion = document.createElement("div");
    informacion.classList.add("tarjeta-info");

    const contenedor_descargar = document.createElement("div");

    contenedor_descargar.classList.add("contenedor_descargar");

        const descargar = document.createElement("a");

        descargar.classList.add("descargas");



            descargar.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-download">
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
	<path d="M7 11l5 5l5 -5" />
	<path d="M12 4l0 12" />
</svg>`;



    descargar.classList.add("descargar");

    descargar.addEventListener("click", () => {
        DescargarStems(mostrar, tarjeta);
    })

    informacion.appendChild(titulo);
    informacion.appendChild(genero);
    informacion.appendChild(bpm);
    informacion.appendChild(tonalidad);
    informacion.appendChild(usuario);
    contenedor_descargar.appendChild(descargar);


 const permiso = UsuarioActivo === mostrar.usuario_id;
 const entregaRealizada = Number(mostrar.entregado_por_mi) === 1;

    if(permiso || entregaRealizada){
        descargar.remove();
    }

    if(permiso){
        usuario.textContent = "Tu proyecto";
        tarjeta.classList.add("dueño-tarjeta");
    }

        const colaboracion = colaboraciones.find(colaboracion=> {
        return colaboracion.publicacion_id === mostrar.id;
    })

    //REPRODUCTOR : --------------------------------------

    const reproductor = CrearReproductor(mostrar);

    tarjeta.appendChild(informacion);
    tarjeta.appendChild(reproductor);
    tarjeta.appendChild(contenedor_descargar);

        if(colaboracion){
        descargar.remove();
    }

    lista.appendChild(tarjeta);

}
