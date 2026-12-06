const API_URL = "https://stemfy-production.up.railway.app";
const TablaRanking = document.getElementById("tabla_ranking");
const API_RANKING = `${API_URL}/get_ranking`;

document.addEventListener("DOMContentLoaded", get_ranking);

async function get_ranking() {
    const request = await fetch(API_RANKING, {
        method: "GET",
        credentials: "include",
    });

    const response = await request.json();

    if (!request.ok) {
        alert(response.mensaje);
        return;
    }

    response.ranking.forEach(mostrar => {
        MostrarRanking(mostrar, response.mi_usuario_id);
    });
}


function MostrarRanking(mostrar, mi_usuario_id) {
    const row = document.createElement("tr");

    const nombre = mostrar.id === mi_usuario_id
        ? "Tu puntuación"
        : mostrar.nombre;

    row.innerHTML = `
        <td class="nombre">${nombre}:</td>
        <td>${mostrar.puntuacion_total} stp.</td>
    `;

    TablaRanking.appendChild(row);
}
