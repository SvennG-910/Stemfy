const API_URL = "https://stemfy-production.up.railway.app";
const TablaRanking = document.getElementById("tabla_ranking");
const API_RANKING = `${API_URL}/get_ranking`;

document.addEventListener("DOMContentLoaded", get_ranking);

async function get_ranking() {
    try {
        const request = await fetch(API_RANKING, {
            method: "GET",
            credentials: "include",
        });

        const response = await request.json();

        if (!request.ok) {
            throw new Error(response.mensaje || "No se pudo cargar el ranking.");
        }

        TablaRanking.innerHTML = "";

        if (!response.ranking || response.ranking.length === 0) {
            TablaRanking.innerHTML = '<tr class="empty-row"><td>Todavia no hay puntuaciones.</td></tr>';
            return;
        }

        response.ranking.forEach((mostrar, index) => {
            MostrarRanking(mostrar, response.mi_usuario_id, index + 1);
        });
    } catch (error) {
        TablaRanking.innerHTML = "";
        const row = document.createElement("tr");
        row.className = "empty-row";
        const cell = document.createElement("td");
        cell.textContent = error.message;
        row.appendChild(cell);
        TablaRanking.appendChild(row);
        return;
    }
}


function MostrarRanking(mostrar, mi_usuario_id, posicion) {
    const row = document.createElement("tr");
    row.className = "ranking-row";

    if (posicion <= 3) {
        row.classList.add(`podium-${posicion}`);
    }

    if (mostrar.id === mi_usuario_id) {
        row.classList.add("current-user");
    }

    const positionCell = document.createElement("td");
    positionCell.className = "position-cell";

    if (posicion <= 3) {
        const crown = document.createElement("i");
        crown.className = "fa-solid fa-crown crown";
        crown.setAttribute("aria-label", `Corona de ${posicion === 1 ? "oro" : posicion === 2 ? "plata" : "bronce"}`);
        positionCell.appendChild(crown);
    }

    const positionNumber = document.createElement("span");
    positionNumber.className = "position-number";
    positionNumber.textContent = posicion;
    positionCell.appendChild(positionNumber);

    const nameCell = document.createElement("td");
    nameCell.className = "name-cell";

    const name = document.createElement("span");
    name.className = "rank-name";
    name.textContent = mostrar.id === mi_usuario_id ? "Tu puntuación" : mostrar.nombre;
    nameCell.appendChild(name);

    if (mostrar.id === mi_usuario_id) {
        const badge = document.createElement("span");
        badge.className = "you-badge";
        badge.textContent = "Tú";
        nameCell.appendChild(badge);
    }

    const scoreCell = document.createElement("td");
    scoreCell.className = "score-cell";
    const score = document.createElement("strong");
    score.textContent = Number(mostrar.puntuacion_total).toLocaleString("es");
    const unit = document.createElement("span");
    unit.textContent = " stp.";
    scoreCell.append(score, unit);

    row.append(positionCell, nameCell, scoreCell);
    TablaRanking.appendChild(row);
}
