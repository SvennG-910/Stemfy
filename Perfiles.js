const API_URL = "https://stemfy-production.up.railway.app";
const API_BASE = `${API_URL}`;
const parametros = new URLSearchParams(window.location.search);
const id = Number(parametros.get("id"));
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
    if (!Number.isInteger(id) || id < 1) {
        mostrarError("El enlace del perfil no contiene un identificador válido.");
        return;
    }

    try {
        const [usuarios, publicaciones] = await Promise.all([
            solicitarJson(`/Perfil_User/${id}`),
            solicitarJson(`/publicaciones/${id}`)
        ]);

        if (!Array.isArray(usuarios) || usuarios.length === 0) {
            throw new Error("No se ha encontrado este perfil.");
        }
        if (!Array.isArray(publicaciones)) {
            throw new Error("La respuesta de proyectos no es válida.");
        }

        mostrarPerfil(usuarios[0], publicaciones);
    } catch (error) {
        mostrarError(error.message || "No se ha podido cargar este perfil.");
    }
}

function mostrarPerfil(usuario, publicaciones) {
    lista.replaceChildren();

    const encabezado = document.createElement("header");
    encabezado.className = "topbar";
    encabezado.innerHTML = `
        <a class="brand" href="looperman.html" aria-label="STEMFY, explorar">
            <span class="brand-mark"><i class="fa-solid fa-wave-square" aria-hidden="true"></i></span>
            <span>STEMFY</span>
        </a>
        <nav class="topbar-nav" aria-label="Navegación principal">
            <a href="looperman.html"><i class="fa-solid fa-compass" aria-hidden="true"></i> Explorar</a>
            <a href="MiPerfil.html"><i class="fa-regular fa-user" aria-hidden="true"></i> Mi perfil</a>
        </nav>`;
    lista.appendChild(encabezado);

    const bienvenida = document.createElement("section");
    bienvenida.className = "welcome";
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "PERFIL DE LA COMUNIDAD";
    const title = document.createElement("h1");
    title.textContent = "Un espacio creativo";
    const subtitle = document.createElement("p");
    subtitle.className = "welcome-copy";
    subtitle.textContent = "Conoce a esta persona y escucha los proyectos que ha compartido en STEMFY.";
    bienvenida.append(eyebrow, title, subtitle);
    lista.appendChild(bienvenida);

    const card = document.createElement("section");
    card.className = "profile-card public-profile-card";
    card.setAttribute("aria-label", `Perfil de ${usuario.nombre || "usuario"}`);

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
    const etiqueta = document.createElement("p");
    etiqueta.className = "public-profile-label";
    etiqueta.innerHTML = '<i class="fa-solid fa-sparkles" aria-hidden="true"></i> CREADOR STEMFY';
    const name = document.createElement("h2");
    name.textContent = usuario.nombre || "Usuario STEMFY";
    const description = document.createElement("p");
    description.className = "profile-description";
    description.textContent = usuario.descripcion || "Este creador todavía no ha añadido una descripción.";
    info.append(etiqueta, name, description);
    card.append(avatar, info);
    lista.appendChild(card);

    const sectionHeader = document.createElement("div");
    sectionHeader.className = "section-heading";
    const sectionTitle = document.createElement("div");
    sectionTitle.innerHTML = `
        <p class="eyebrow">SONIDO Y CREATIVIDAD</p>
        <h2><i class="fa-solid fa-music" aria-hidden="true"></i> Proyectos</h2>`;
    const count = document.createElement("span");
    count.className = "count-badge";
    count.textContent = `${publicaciones.length} ${publicaciones.length === 1 ? "proyecto" : "proyectos"}`;
    sectionHeader.append(sectionTitle, count);
    lista.appendChild(sectionHeader);

    if (publicaciones.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state public-empty-state";
        empty.innerHTML = `
            <span class="empty-icon"><i class="fa-solid fa-headphones-simple" aria-hidden="true"></i></span>
            <h3>Aún no hay proyectos</h3>
            <p>Cuando comparta una publicación, aparecerá aquí.</p>`;
        lista.appendChild(empty);
        return;
    }

    const grid = document.createElement("div");
    grid.className = "publication-grid";
    publicaciones.forEach(publicacion => grid.appendChild(crearTarjeta(publicacion)));
    lista.appendChild(grid);
}

function crearTarjeta(publicacion) {
    const card = document.createElement("article");
    card.className = "publication-card public-publication-card";

    const heading = document.createElement("div");
    heading.className = "publication-heading";
    const icon = document.createElement("span");
    icon.className = "publication-icon";
    icon.innerHTML = '<i class="fa-solid fa-music" aria-hidden="true"></i>';
    const title = document.createElement("h3");
    title.textContent = publicacion.titulo || "Proyecto sin título";
    heading.append(icon, title);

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
        player.setAttribute("aria-label", `Reproducir ${publicacion.titulo || "proyecto"}`);
        card.appendChild(player);
    }

    const fecha = formatearFecha(publicacion.fecha_publicacion);
    if (fecha) {
        const dateLabel = document.createElement("p");
        dateLabel.className = "publication-date";
        dateLabel.innerHTML = '<i class="fa-regular fa-calendar" aria-hidden="true"></i>';
        dateLabel.append(document.createTextNode(` ${fecha}`));
        card.appendChild(dateLabel);
    }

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
    title.textContent = "No se pudo cargar el perfil";
    const detail = document.createElement("p");
    detail.textContent = mensaje;
    const actions = document.createElement("div");
    actions.className = "error-actions";
    const retry = document.createElement("button");
    retry.className = "primary-button";
    retry.type = "button";
    retry.textContent = "Intentar de nuevo";
    retry.addEventListener("click", cargarPerfil);
    const explore = document.createElement("a");
    explore.href = "looperman.html";
    explore.textContent = "Volver a explorar";
    actions.append(retry, explore);
    error.append(icon, title, detail, actions);
    lista.appendChild(error);
}
