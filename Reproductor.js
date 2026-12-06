// =====================================
// FORMATEAR TIEMPO
// =====================================

function FormatearTiempo(segundos) {

    if (!Number.isFinite(segundos)) {

        return "0:00";

    }

    const minutos =
        Math.floor(segundos / 60);

    const segundosRestantes =
        Math.floor(segundos % 60)
            .toString()
            .padStart(2, "0");

    return `${minutos}:${segundosRestantes}`;

}


// =====================================
// CREAR REPRODUCTOR
// =====================================

function CrearReproductor(mostrar) {

    // =====================================
    // MOTOR DE AUDIO
    // =====================================

    const audio =
        document.createElement("audio");

    audio.src = `https://stemfy-production.up.railway.app/audios/${mostrar.audio}`;

    audio.preload = "metadata";


    // =====================================
    // CONTENEDOR PRINCIPAL
    // =====================================

    const reproductor =
        document.createElement("div");

    reproductor.className =
        "custom-player";


    // =====================================
    // BOTÓN PLAY
    // =====================================

    const btnPlay =
        document.createElement("button");

    btnPlay.className =
        "player-play";

    btnPlay.innerHTML =
        `<i class="fa-solid fa-play"></i>`;


    // =====================================
    // TIEMPO ACTUAL
    // =====================================

    const tiempoActual =
        document.createElement("span");

    tiempoActual.className =
        "player-time";

    tiempoActual.textContent =
        "0:00";


    // =====================================
    // BARRA DE PROGRESO
    // =====================================

    const progreso =
        document.createElement("input");

    progreso.type = "range";

    progreso.className =
        "player-progress";

    progreso.min = 0;

    progreso.max = 100;

    progreso.value = 0;

    progreso.step = 0.1;


    // =====================================
    // DURACIÓN
    // =====================================

    const duracion =
        document.createElement("span");

    duracion.className =
        "player-time";

    duracion.textContent =
        "0:00";


    // =====================================
    // CAJA DEL VOLUMEN
    // =====================================

    const volumenCaja =
        document.createElement("div");

    volumenCaja.className =
        "player-volume-box";


    // =====================================
    // ICONO VOLUMEN
    // =====================================

    const iconoVolumen =
        document.createElement("i");

    iconoVolumen.className =
        "fa-solid fa-volume-high player-volume-icon";


    // =====================================
    // CONTROL VOLUMEN
    // =====================================

    const volumen =
        document.createElement("input");

    volumen.type = "range";

    volumen.className =
        "player-volume-range";

    volumen.min = 0;

    volumen.max = 1;

    volumen.step = 0.01;

    volumen.value = 1;

    volumenCaja.appendChild(iconoVolumen);
    volumenCaja.appendChild(volumen);


    // =====================================
    // ESTRUCTURA
    // =====================================

    reproductor.appendChild(audio);
    reproductor.appendChild(btnPlay);
    reproductor.appendChild(tiempoActual);
    reproductor.appendChild(progreso);
    reproductor.appendChild(duracion);

    const volumeRow = document.createElement("div");
    volumeRow.className = "player-volume-row";
    volumeRow.appendChild(volumenCaja);

    reproductor.appendChild(volumeRow);


    // =====================================
    // PLAY / PAUSA
    // =====================================

    btnPlay.addEventListener("click", () => {

        if (audio.paused) {

            audio.play();

        } else {

            audio.pause();

        }

    });


    // =====================================
    // CUANDO EMPIEZA A REPRODUCIR
    // =====================================

    audio.addEventListener("play", () => {

        btnPlay.innerHTML =
            `<i class="fa-solid fa-pause"></i>`;

        reproductor.classList.add("playing");

    });


    // =====================================
    // CUANDO SE PAUSA
    // =====================================

    audio.addEventListener("pause", () => {

        btnPlay.innerHTML =
            `<i class="fa-solid fa-play"></i>`;

        reproductor.classList.remove("playing");

    });


    // =====================================
    // DURACIÓN DEL AUDIO
    // =====================================

    audio.addEventListener("loadedmetadata", () => {

        duracion.textContent =
            FormatearTiempo(audio.duration);

    });


    // =====================================
    // ACTUALIZAR PROGRESO
    // =====================================

    audio.addEventListener("timeupdate", () => {

        tiempoActual.textContent =
            FormatearTiempo(audio.currentTime);

        if (Number.isFinite(audio.duration)) {

            progreso.value =
                (audio.currentTime / audio.duration) * 100;

        }

    });


    // =====================================
    // MOVERSE POR EL AUDIO
    // =====================================

    progreso.addEventListener("input", () => {

        if (!Number.isFinite(audio.duration)) {

            return;

        }

        audio.currentTime =
            (progreso.value / 100) * audio.duration;

    });


    // =====================================
    // VOLUMEN
    // =====================================

    volumen.addEventListener("input", () => {

        audio.volume = volumen.value;
        audio.muted = false;

        if (audio.volume == 0) {

            iconoVolumen.className =
                "fa-solid fa-volume-xmark player-volume-icon";

        } else if (audio.volume < 0.5) {

            iconoVolumen.className =
                "fa-solid fa-volume-low player-volume-icon";

        } else {

            iconoVolumen.className =
                "fa-solid fa-volume-high player-volume-icon";

        }

    });


    // =====================================
    // SILENCIAR AL HACER CLICK EN ICONO
    // =====================================

    iconoVolumen.addEventListener("click", () => {

        audio.muted = !audio.muted;

        if (audio.muted) {

            volumen.value = 0;

            iconoVolumen.className =
                "fa-solid fa-volume-xmark player-volume-icon";

        } else {

            volumen.value = audio.volume;

            if (audio.volume < 0.5) {

                iconoVolumen.className =
                    "fa-solid fa-volume-low player-volume-icon";

            } else {

                iconoVolumen.className =
                    "fa-solid fa-volume-high player-volume-icon";

            }

        }

    });


    // =====================================
    // CUANDO TERMINA
    // =====================================

    audio.addEventListener("ended", () => {

        progreso.value = 0;

        tiempoActual.textContent =
            "0:00";

        btnPlay.innerHTML =
            `<i class="fa-solid fa-play"></i>`;

        reproductor.classList.remove("playing");

    });

    return reproductor;

}

window.CrearReproductor = CrearReproductor;
window.FormatearTiempo = FormatearTiempo;
