        // =====================================
        // VARIABLES
        // =====================================

        const API_URL = "https://stemfy-production.up.railway.app";

        const TextoUsuario =
            document.getElementById("username"),

            API_REGISTRAR =
            `${API_URL}/registro`,

            file =
            document.getElementById("file"),

            correo =
            document.getElementById("correo"),

            contrasena =
            document.getElementById("contrasena"),

            btn =
            document.getElementById("btn"),

            mensaje =
            document.getElementById("mensaje"),

            fotoNombre =
            document.getElementById("fotoNombre");


        // =====================================
        // EVENTOS
        // =====================================

        btn.addEventListener(
            "click",
            RegistrarUsuario
        );


        file.addEventListener(
            "change",
            MostrarNombreFoto
        );


        // =====================================
        // MOSTRAR NOMBRE DE FOTO
        // =====================================

        function MostrarNombreFoto() {

            if (file.files[0]) {

                fotoNombre.textContent =
                    "✓ " + file.files[0].name;

            } else {

                fotoNombre.textContent =
                    "";

            }

        }


        // =====================================
        // MOSTRAR ERROR
        // =====================================

        function MostrarError(
            texto,
            campo = null
        ) {

            mensaje.textContent =
                texto;

            mensaje.style.color =
                "#f87171";

            mensaje.classList.add(
                "visible"
            );


            if (campo) {

                campo.classList.add(
                    "error"
                );

            }

        }


        // =====================================
        // LIMPIAR ESTADO
        // =====================================

        function LimpiarEstado() {

            mensaje.textContent = "";

            mensaje.classList.remove(
                "visible"
            );


            document
                .querySelectorAll(".campo")
                .forEach(campo => {

                    campo.classList.remove(
                        "error",
                        "correcto"
                    );

                });

        }


        // =====================================
        // REGISTRAR USUARIO
        // =====================================

        async function RegistrarUsuario() {

            const usuario =
                TextoUsuario.value
                    .trim()
                    .toLowerCase();


            const email =
                correo.value
                    .trim()
                    .toLowerCase();


            const pass =
                contrasena.value.trim();


            const foto =
                file.files[0]; 


            // =====================================
            // LIMPIAR ERRORES
            // =====================================

            LimpiarEstado();


            const campoUsuario =
                TextoUsuario.closest(
                    ".campo"
                );


            const campoCorreo =
                correo.closest(
                    ".campo"
                );


            const campoContrasena =
                contrasena.closest(
                    ".campo"
                );


            const campoFoto =
                file.closest(
                    ".campo"
                );


            // =====================================
            // VALIDAR USUARIO
            // =====================================

            if (usuario === "") {

                MostrarError(
                    "Escribe un nombre de usuario.",
                    campoUsuario
                );

                TextoUsuario.focus();

                return;

            }


            // =====================================
            // VALIDAR CORREO
            // =====================================

            if (
                email === "" ||
                !email.includes("@") ||
                !email.includes(".com")
            ) {

                MostrarError(
                    "Introduce una dirección de correo válida.",
                    campoCorreo
                );

                correo.focus();

                return;

            }


            // =====================================
            // VALIDAR CONTRASEÑA
            // =====================================

            if (pass === "") {

                MostrarError(
                    "Introduce una contraseña.",
                    campoContrasena
                );

                contrasena.focus();

                return;

            }

            // =====================================
            // VALIDAR TIPO DE ARCHIVO
            // =====================================

            if (
               foto && !foto.type.startsWith(
                    "image/"
                )
            ) {

                MostrarError(
                    "El archivo seleccionado no es una imagen.",
                    campoFoto
                );

                return;

            }


            // =====================================
            // CAMPOS CORRECTOS
            // =====================================

            campoUsuario.classList.add(
                "correcto"
            );

            campoCorreo.classList.add(
                "correcto"
            );

            campoContrasena.classList.add(
                "correcto"
            );

            campoFoto.classList.add(
                "correcto"
            );


            // =====================================
            // FORM DATA
            // =====================================

            const datos =
                new FormData();


            datos.append(
                "usuario",
                usuario
            );


            datos.append(
                "email",
                email
            );


            datos.append(
                "pass",
                pass
            );

            if(foto){

            datos.append(
                "FotoPerfil",
                foto
            );

            }


            // =====================================
            // BOTÓN CARGANDO
            // =====================================

            btn.disabled =
                true;


            btn.innerHTML =
                `<i class="fa-solid fa-spinner fa-spin"></i>
                 Creando cuenta...`;


            try {

                // =====================================
                // PETICIÓN
                // =====================================

                const resultado =
                    await fetch(
                        API_REGISTRAR,
                        {

                            method: "POST",

                            body: datos

                        }
                    );


                const data =
                    await resultado.json();


                // =====================================
                // ERROR DEL SERVIDOR
                // =====================================

                if (!resultado.ok) {

                    alert(data.mensaje);


                    btn.disabled =
                        false;


                    btn.innerHTML =
                        `<i class="fa-solid fa-user-plus"></i>
                         Crear cuenta`;


                    return;

                }


                // =====================================
                // REGISTRO CORRECTO
                // =====================================

                mensaje.textContent =
                    "¡Cuenta creada correctamente!";

                mensaje.style.color =
                    "#4ade80";

                mensaje.classList.add(
                    "visible"
                );


                btn.innerHTML =
                    `<i class="fa-solid fa-check"></i>
                     Cuenta creada`;


                // =====================================
                // IR A VERIFICAR CORREO
                // =====================================

                window.location.href = "./verify.html";


            } catch (error) {

                console.error(
                    error
                );


                MostrarError(
                    "No se ha podido conectar con el servidor."
                );


                btn.disabled =
                    false;


                btn.innerHTML =
                    `<i class="fa-solid fa-user-plus"></i>
                     Crear cuenta`;

            }

        }