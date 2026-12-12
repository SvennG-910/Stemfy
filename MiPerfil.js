const API_URL = window.location.hostname === "localhost" ||
window.location.hostname === "127.0.0.1"
? "http://127.0.0.1:3000"
:"https://stemfy-production.up.railway.app";
const API_BASE = `${API_URL}`;
const API_EDITAR_DESC = `${API_URL}/editar_descripcion`;
const API_ELIMINAR_PUBLI = `${API_URL}/eliminar_publicacion`;
const lista = document.getElementById("lista");

document.addEventListener("DOMContentLoaded", cargarPerfil);

async function solicitarJson(ruta) {
    const respuesta = await fetch(`${API_BASE}${ruta}`, {
        credentials: "include"
    });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se han podido cargar los datos.");
    }

    return datos;
}

async function cargarPerfil() {
   lista.innerHTML = "";
    try {
        const [usuario, publicaciones] = await Promise.all([
            solicitarJson("/MiPerfil"),
            solicitarJson("/mis-publicaciones")
        ]);

        if (!Array.isArray(publicaciones)) {
            throw new Error("La respuesta de publicaciones no es válida.");
        }

        mostrarPerfil(usuario, publicaciones);
    } catch (error) {
        mostrarError(error.message);
    }
}

async function SetChanges(descripcion){
   const request = await fetch(API_EDITAR_DESC,{
      method: "PATCH",
      headers:{
         "Content-Type" : "application/json"
      },
      credentials: "include",
      body: JSON.stringify({descripcion: descripcion})
   });

   const response = await request.json();

   if(!request.ok){
      alert(response.mensaje);
      return;
   }

   console.log(response);

   cargarPerfil();
}

function mostrarPerfil(usuario, publicaciones) {
    lista.replaceChildren();

    const encabezado = document.createElement("header");
    encabezado.className = "topbar";
    encabezado.innerHTML = `
        <a class="brand" href="looperman.html" aria-label="STEMFY, explorar">
            <img src="./logo/logostemfy.png" class="logo_en_miperfil">
            <span>STEMFY</span>
        </a>
        <nav class="topbar-nav" aria-label="Navegación principal">
            <a href="looperman.html"><i class="fa-solid fa-compass" aria-hidden="true"></i> Explorar</a>
            <a class="nav-current" href="MiPerfil.html" aria-current="page"><i class="fa-regular fa-user" aria-hidden="true"></i> Mi perfil</a>
        </nav>`;
    lista.appendChild(encabezado);

    const dashboard = document.createElement("div");
    dashboard.className = "profile-dashboard";

    const card = document.createElement("section");
    card.className = "profile-card";
    card.setAttribute("aria-label", "Información de tu perfil");

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    if (usuario.foto) {
        const imagen = document.createElement("img");
        imagen.src = `${API_BASE}/imgPerfil/${encodeURIComponent(usuario.foto)}`;
        imagen.alt = `Foto de perfil de ${usuario.nombre || "usuario"}`;
        imagen.onerror = () => {
            imagen.remove();
            avatar.textContent = iniciales(usuario.nombre);
        };
        avatar.appendChild(imagen);
    } else {
        avatar.textContent = iniciales(usuario.nombre);
    }

    const info = document.createElement("div");
    info.className = "profile-info";
    const name = document.createElement("h2");
    name.textContent = usuario.nombre || "Usuario STEMFY";
    const email = document.createElement("p");
    email.className = "profile-email";
    email.innerHTML = '<i class="fa-regular fa-envelope" aria-hidden="true"></i>';
    email.append(document.createTextNode(` ${usuario.email || "Correo no disponible"}`));
    const descriptionRow = document.createElement("div");
    descriptionRow.className = "description-row";
    const description = document.createElement("p");
    const about = document.createElement("section");
    about.className = "profile-about";
    about.setAttribute("aria-label", "Sobre mí");
    const aboutTitle = document.createElement("h3");
    aboutTitle.className = "profile-about-title";
    aboutTitle.textContent = "Sobre mí";
    description.className = "profile-description";
    description.textContent = usuario.descripcion || "subeme el sonido";
    descriptionRow.append(description);
    about.append(aboutTitle, descriptionRow);

    const divider = document.createElement("div");
    divider.className = "profile-divider";
    divider.setAttribute("aria-hidden", "true");

    const activity = document.createElement("div");
    activity.className = "profile-activity";
    const activityLabel = document.createElement("p");
    activityLabel.className = "profile-activity-label";
    activityLabel.textContent = "Actividad en STEMFY";
    const activityValue = document.createElement("p");
    activityValue.className = "profile-activity-value";
    const projectCount = document.createElement("strong");
    projectCount.textContent = String(publicaciones.length);
    const projectLabel = document.createElement("span");
    projectLabel.textContent = publicaciones.length === 1 ? "proyecto publicado" : "proyectos publicados";
    activityValue.append(projectCount, projectLabel);
    activity.append(activityLabel, activityValue);

    const BtnAñadirDescripcion = document.createElement("button");
    BtnAñadirDescripcion.type = "button";
    BtnAñadirDescripcion.setAttribute("aria-label", "Modificar descripcion");
    BtnAñadirDescripcion.setAttribute("data-tooltip", "Modificar descripcion");
    BtnAñadirDescripcion.className = "btn_edit";
    BtnAñadirDescripcion.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-pencil"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" /><path d="M13.5 6.5l4 4" /></svg>`;
    info.append(name, email);
    card.append(avatar, info, divider, about, activity, BtnAñadirDescripcion);
    dashboard.appendChild(card);

    BtnAñadirDescripcion.addEventListener("click", () => {
      const input_descripcion = document.createElement("input");
      const btn_editar = document.createElement("button");
      input_descripcion.value = usuario.descripcion || "";
      btn_editar.textContent = "Guardar cambios";

      descriptionRow.replaceChildren(input_descripcion, btn_editar);

      btn_editar.addEventListener("click", () => {
         const descripcion = input_descripcion.value.trim().toLowerCase();

         if(descripcion == ""){
            descriptionRow.replaceChildren(description);
            return;
         };

         SetChanges(descripcion);
      })

    })

    const publicationsPanel = document.createElement("section");
    publicationsPanel.className = "publications-panel";
    const sectionHeader = document.createElement("div");
    sectionHeader.className = "section-heading";
    const sectionTitle = document.createElement("h2");
    sectionTitle.textContent = "Publicaciones";
    const count = document.createElement("span");
    count.className = "count-badge";
    count.textContent = `${publicaciones.length} ${publicaciones.length === 1 ? "proyecto" : "proyectos"}`;
    sectionHeader.append(sectionTitle, count);
    publicationsPanel.appendChild(sectionHeader);

    if (publicaciones.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = `
            <span class="empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h6.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-12.5a2 2 0 0 1-2-2Z"/><path d="M7.5 5.5v-1h5l1.5 1.5"/></svg></span>
            <h3>Aún no hay publicaciones</h3>
            <p>Cuando compartas tu primera maqueta, aparecerá aquí.</p>`;
        publicationsPanel.appendChild(empty);
        dashboard.appendChild(publicationsPanel);
        lista.appendChild(dashboard);
        return;
    }

    const grid = document.createElement("div");
    grid.className = "publication-grid";
    publicaciones.forEach(publicacion => grid.appendChild(crearTarjeta(publicacion)));
    publicationsPanel.appendChild(grid);
    dashboard.appendChild(publicationsPanel);
    lista.appendChild(dashboard);
}

async function EliminarPublicacion(id){

    const request = await fetch(`${API_ELIMINAR_PUBLI}/${encodeURIComponent(id)}`,{

        method: "DELETE",
        credentials:"include"

    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    console.log(response);
    cargarPerfil();


}

function crearTarjeta(publicacion) {
    const card = document.createElement("article");
    card.className = "publication-card";

    const eliminar_publi = document.createElement("button");

    eliminar_publi.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>`;

    const heading = document.createElement("div");
    heading.className = "publication-heading";
    const icon = document.createElement("span");
    icon.className = "publication-icon";
    icon.innerHTML = '<i class="fa-solid fa-music" aria-hidden="true"></i>';
    const title = document.createElement("h3");
    title.textContent = publicacion.titulo || "Proyecto sin título";
    heading.append(icon, title, eliminar_publi);

    const details = document.createElement("div");
    details.className = "publication-meta";
    [
        ["fa-layer-group", publicacion.genero || "Sin género"],
        ["fa-gauge-high", publicacion.bpm ? `${publicacion.bpm} BPM` : "BPM —"],
        ["fa-music", publicacion.tonalidad || "Tonalidad —"]
    ].forEach(([iconClass, text]) => {
        const tag = document.createElement("span");
        tag.innerHTML = `<i class="fa-solid ${iconClass}" aria-hidden="true"></i>`;
        tag.append(document.createTextNode(` ${text}`));
        details.appendChild(tag);
    });

    card.append(heading, details);

    if (publicacion.audio) {
        const player = document.createElement("audio");
        player.className = "audio-player";
        player.controls = true;
        player.preload = "none";
        player.src = `${API_BASE}/audios/${encodeURIComponent(publicacion.audio)}`;
        player.setAttribute("aria-label", `Reproducir ${publicacion.titulo || "publicación"}`);
        card.appendChild(player);
    }

    const date = formatearFecha(publicacion.fecha_publicacion);
    if (date) {
        const dateLabel = document.createElement("p");
        dateLabel.className = "publication-date";
        dateLabel.innerHTML = '<i class="fa-regular fa-calendar" aria-hidden="true"></i>';
        dateLabel.append(document.createTextNode(` ${date}`));
        card.appendChild(dateLabel);
    }

    eliminar_publi.addEventListener("click", () => {
        EliminarPublicacion(publicacion.id);
    })

    return card;
}

function iniciales(nombre) {
    const palabras = (nombre || "STEMFY").trim().split(/\s+/).filter(Boolean);
    return palabras.slice(0, 2).map(palabra => palabra[0].toUpperCase()).join("");
}

function formatearFecha(fecha) {
    if (!fecha) return "";
    const valor = new Date(fecha);
    if (Number.isNaN(valor.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(valor);
}

function mostrarError(mensaje) {
    lista.replaceChildren();

    const error = document.createElement("section");
    error.className = "error-state";
    const icon = document.createElement("span");
    icon.className = "error-icon";
    icon.innerHTML = '<i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>';
    const title = document.createElement("h1");
    title.textContent = "No se pudo cargar tu perfil";
    const detail = document.createElement("p");
    detail.textContent = mensaje;
    const actions = document.createElement("div");
    actions.className = "error-actions";
    const retry = document.createElement("button");
    retry.className = "primary-button";
    retry.type = "button";
    retry.textContent = "Intentar de nuevo";
    retry.addEventListener("click", cargarPerfil);
    const login = document.createElement("a");
    login.href = "LogIn.html";
    login.textContent = "Iniciar sesión";
    actions.append(retry, login);
    error.append(icon, title, detail, actions);
    lista.appendChild(error);
}
