//VARIABLES GLOBALES : 
const API_URL = "https://stemfy-production.up.railway.app";
const correo = document.getElementById("correo");
const code = document.querySelectorAll(".codigo");

// API --------
 const API_VERIFICAR = `${API_URL}/verificar`;

// EVENTO : ----------------------------------------------

let verificando = false;

code.forEach((codigo, index) => {
    codigo.addEventListener("input", async () => {
        codigo.value = codigo.value.replace(/\D/g, "").slice(0, 1);

        if(codigo.value !== "" && index < code.length - 1){
            code[index + 1].focus();
        }

        const input_completo = Array.from(code).every(input=> input !== "");

        if(input_completo && correo.value !== "" && !verificando){
            verificando = true;
            await validar();
            verificando = false;
        }
    })

    codigo.addEventListener("keydown", (e) => {
        if(e.key === "Backspace" && codigo.value === "" && index > 0){
            code[index - 1].focus();
        }
    })
})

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

async function validar (){
    const email = correo.value.trim().toLowerCase();
    const codigo = code.value;

    if(email == "" || codigo == ""){

        return;

    }else if(!email.includes("@") ||!email.includes(".com")){
        alert("Direccion de correo invalida");
        return;
    }

    const datos = {
        email,
        codigo
    };

    const request = await fetch(API_VERIFICAR, {
        method: "POST",
        headers:{
            "Content-Type" : "application/json"
        },
        body: JSON.stringify({datos: datos})
    });

    const response = await request.json();

    if(!request.ok){
        alert(response.mensaje);
        return;
    }

    console.log(response);

    window.location.href = "./LogIn.html";

}