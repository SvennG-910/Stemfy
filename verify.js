//VARIABLES GLOBALES : 
const API_URL = "https://stemfy-production.up.railway.app";
const correo = document.getElementById("correo");
const code = document.querySelectorAll(".codigo");

// API --------
 const API_VERIFICAR = `${API_URL}/verificar`;

// EVENTO : ----------------------------------------------

let verificando = false;

async function verificarAutomaticamente() {
    if (verificando) return;

    verificando = true;

    try {
        await validar();
    } finally {
        verificando = false;
    }
}

code.forEach((codigo, index) => {

    codigo.addEventListener("input", () => {

        codigo.value = codigo.value.replace(/\D/g, "").slice(0, 1);

        if (codigo.value !== "" && index < code.length - 1) {
            code[index + 1].focus();
        }

        const input_completo = Array.from(code).every(input => input.value !== "");

            if (input_completo && correo.value.trim() !== "") {
            verificarAutomaticamente();
          }
     
    });

    codigo.addEventListener("keydown", (e) => {

        if (e.key === "Backspace" && codigo.value === "" && index > 0) {
            code[index - 1].focus();
        }

    });

});

//MIO : .......................

code.forEach((codigo, index) => {
    codigo.addEventListener("input", () => {
        codigo.value = codigo.value.replace(/\D/g, "").slice(0, 1);

        if(codigo.value !== "" && index < code.length - 1){
            code[index + 1].focus();
        }

        const input_completo = Array.from(code).every(input=> input.value !== "");

        if(input_completo && correo.value.trim() !== ""){
            verificarAutomaticamente();
        }
    });

      codigo.addEventListener("keydown", (e) => {
            if(e.key === "Backspace" && codigo.value === "" && index > 0){

                code[index - 1].focus();

            }
        })
})

//...............

correo.addEventListener("input", () => {

    const input_completo = Array.from(code).every(input => input.value !== "");

    if (input_completo) {
        verificarAutomaticamente();
    }

});

correo.addEventListener("focus", () => {
    correo.placeholder = "";
    correo.closest(".correo-field").classList.add("is-active");
});

correo.addEventListener("blur", () => {
    const campoCorreo = correo.closest(".correo-field");
    const tieneValor = correo.value.trim() !== "";

    campoCorreo.classList.toggle("is-active", tieneValor);
    correo.placeholder = tieneValor ? "" : "Introduce tu correo...";
})

// PETICION : ---------------------------------

async function validar() {

    const email = correo.value.trim().toLowerCase();

    const codigo = Array.from(code).map(input => input.value).join("");

    if (email === "" || codigo.length !== 6) {
        return;
    }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Dirección de correo inválida");
    return;
}

    const datos = {
        email,
        codigo
    };

    try {

        const request = await fetch(API_VERIFICAR, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ datos })
        });

        const response = await request.json();

        if (!request.ok) {
            alert(response.mensaje);
            return;
        }

        console.log(response);

        window.location.href = "./LogIn.html";

    } catch (error) {
        console.error("Error al verificar:", error);
        alert("No se pudo conectar con el servidor.");
    }
}