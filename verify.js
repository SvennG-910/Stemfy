//VARIABLES GLOBALES : 

const correo = document.getElementById("correo");
const code = document.getElementById("codigo");
const btn = document.getElementById("btn");

// API --------
 const API_VERIFICAR = "http://127.0.0.1:3000/verificar";

// EVENTO : ----------------------------------------------

btn.addEventListener("click", validar);


// PETICION : ---------------------------------

async function validar (){
    const email = correo.value.trim().toLowerCase();
    const codigo = code.value.trim();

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