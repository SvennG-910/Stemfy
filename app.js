// CONFIGURACION : -------------------------

import express from "express";

import cors from "cors";

import "dotenv/config";

import path from "path";

import fs from "fs";

import multer from "multer";

import mysql from "mysql2";

import bcrypt from "bcrypt";

import session from "express-session";

import { Resend } from "resend";

import crypto from "crypto";

import rateLimit from "express-rate-limit";

import { createClient } from "redis";

import { RedisStore } from "connect-redis";

const app = express();


// CONEXIÓN CON REDIS -------------------------

const redisClient = createClient({
    url: process.env.REDIS_URL
});

redisClient.on("error", (error) => {
    console.error("Error en Redis:", error);
});

await redisClient.connect();

console.log("Conexión establecida con Redis...");


app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://stemfy.vercel.app"
    ],
    credentials: true,
}));

// PROXY RAILWAY : -------------------------------  

app.set("trust proxy", 1);

// CONFIGURACIÓN DE SESIONES -------------------------

app.use(session({

    store: new RedisStore({
        client: redisClient,
        prefix: "stemfy:"
    }),

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 1000 * 60 * 60 * 24 * 7
    }

}));

app.use(express.json());



// ALMACENAMIENTO DE ARCHIVOS

const STORAGE_ROOT = process.env.STORAGE_DIR || process.cwd();

const carpetasArchivos = {
    audios: path.join(STORAGE_ROOT, "audios"),
    imgPerfil: path.join(STORAGE_ROOT, "imgPerfil"),
    stems: path.join(STORAGE_ROOT, "stems"),
    stemsenviados: path.join(STORAGE_ROOT, "stemsenviados")
};

// Crear las carpetas si no existen

Object.values(carpetasArchivos).forEach(carpeta => {
    fs.mkdirSync(carpeta, { recursive: true });
});


app.use("/audios", express.static(carpetasArchivos.audios));

app.use("/imgPerfil", express.static(carpetasArchivos.imgPerfil));

app.use("/stems", express.static(carpetasArchivos.stems));

app.use("/stemsenviados", express.static(carpetasArchivos.stemsenviados));


const conexion = mysql.createPool({

    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true

});

conexion.getConnection((error, connection) => {

    if (error) {

        console.error("Error de conexión MySQL:", error);
        return;

    }

    console.log("Conexion establecida a la base de datos...");

    connection.release();

});

// CONFIG RATE LIMIT : ---------------------------------------------------------------------------------------------
const Edit_Desc_Limit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message:{
        mensaje:"Has realizado demasiados cambios. Inténtalo más tarde."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// LOGIN LIMIT : ----------------------------------------------------------------------------------

const rate_limit_login = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 5,
     message:{
        mensaje:"Has realizado demasiados intentos. Inténtalo más tarde."
    },
    standardHeaders: true,
    legacyHeaders: false
});

//PUBLICAR LIMIT : ----------------------------------------------------------------------------------


// CONFIG RESEND :- ---------------------------------------------------------------------------------------------

const resend = new Resend(process.env.RESEND_API_KEY);

async function enviarCorreo({ to, subject, text }) {
    try {
        const { data, error } = await resend.emails.send({
            from: "STEMFY <onboarding@resend.dev>",
            to: [to],
            subject: subject,
            text: text
        });

        if (error) {
            console.error("Error enviando el correo:", error);
            return null;
        }

        console.log("Correo enviado correctamente:", data.id);
        return data;

    } catch (error) {
        console.error("Error conectando con Resend:", error);
        return null;
    }
}


// MIDELWARE ARCHIVOS : -------------------------------------------------------------------------------------------------------------------------------------------

// MIDDLEWARE ARCHIVOS

const storageAudio = multer.diskStorage({

    destination: (req, file, cb) => {

        if (file.fieldname === "audio") {
            cb(null, carpetasArchivos.audios);

        } else if (file.fieldname === "stems") {
            cb(null, carpetasArchivos.stems);

        } else {
            cb(new Error("Campo de archivo no válido"));
        }

    },

    filename: (req, file, cb) => {

        const nombre = Date.now() + path.extname(file.originalname);

        cb(null, nombre);

    }

});

const storagePefil = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, carpetasArchivos.imgPerfil);
    },

    filename: (req, file, cb) => {

        const nombre = Date.now() + path.extname(file.originalname);

        cb(null, nombre);

    }

});

const storageStems_enviados = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, carpetasArchivos.stemsenviados);
    },

    filename: (req, file, cb) => {

        const nombre = Date.now() + path.extname(file.originalname);

        cb(null, nombre);

    }

});

const uploadPerfil = multer({ storage: storagePefil });

const upload = multer({ storage: storageAudio });

const uploadStems = multer({ storage: storageStems_enviados });



//MIDDLEWARE AUTENTICACION : ----------------------------------------------------------

function autenticado (req, res, next){

    console.log("AUTENTICADO:", req.session.usuarioID);

    if(!req.session.usuarioID){
        return res.status(401).json({mensaje: "Debes iniciar sesion"});
    }

    next();

}



// RUTAS POST : ----------------------------------------------------------------------------------------------------------------------------------------


app.post("/registro", uploadPerfil.single("FotoPerfil"), async (req, res) => {

    const datos = req.body;

    const token = crypto.randomInt(100000, 1000000).toString();
    const token_hash = crypto.createHash("sha256").update(token).digest("hex");
    const expiracion = new Date(Date.now() + 60 * 60 * 1000);

    if(!datos.pass || datos.pass.length < 8){

        return res.status(400).json({mensaje: "La contraseña debe contener al menos 8 caracteres"});
    }

    bcrypt.hash(datos.pass, 10, (error, hash) => {

        if(error){
            return res.status(500).json({mensaje: "Algo ha fallado al encriptar la contraseña, vuelve a intentarlo mas tarde"});
        }

          const foto = req.file ? req.file.filename : null;

        conexion.query(
            "INSERT INTO usuarios (nombre, email, password, foto, token_verification_hash, token_expiration) VALUES (?, ?, ?, ?, ?, ?)",
            [datos.usuario, datos.email, hash, foto, token_hash, expiracion],
           async (error, resultado) => {
                if(error){

                    if(error.code === "ER_DUP_ENTRY"){
                        return res.status(409).json({mensaje: "Esta cuenta ya esta registrada"});
                    }else{

                        return res.status(500).json({mensaje: "Algo ha fallado, vuelve a intentarlo mas tarde"});

                    }
                }
                await enviarCorreo({
                to: datos.email,
                subject: "Verifica tu correo",
                text: `Hola ${datos.usuario}, este es tu codigo de verificacion ${token}`
               });

              return res.json(resultado);
            }
        )

    })

});


app.post("/verificar", (req, res) => {
    const { datos } = req.body;

    const token_hash = crypto.createHash("sha256").update(datos.codigo).digest("hex");

    conexion.query(
        "SELECT id FROM usuarios WHERE email = ? AND token_verification_hash = ? AND token_expiration > NOW() AND email_verificado = 0",
        [datos.email, token_hash],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado, al verificar tu cuenta, porfavor vuelve mas tarde"});
            }
            if(resultado.length === 0){
                return res.status(404).json({mensaje: "El codigo o el correo no coinciden"});
            }

             const UsuarioID = resultado[0].id;

            conexion.query(
                "UPDATE usuarios SET token_verification_hash = NULL, token_expiration = NULL, email_verificado = TRUE WHERE id = ?",
                [UsuarioID],
                (error, resultado) => {
                    if(error){
                        return res.status(500).json({mensaje: "Algo ha fallado al verificar los datos en la db"});
                    }

                    res.json({mensaje: "Cuenta verificada correctamente"});
                }
            )
        }
    )
});


app.post("/login", rate_limit_login, (req, res) => {

    const datos = req.body;


    if (
    typeof datos.email !== "string" ||
    typeof datos.pass !== "string" ||
    !datos.email.trim() ||
    !datos.pass
) {
    return res.status(400).json({
        mensaje: "Datos inválidos"
    });
}

    conexion.query(
        "SELECT id, password FROM usuarios WHERE email = ?",
        [datos.email],

        (error, resultado) => {


            if (error) {
                console.log("ERROR SQL:", error);

                return res.status(500).json({
                    mensaje: "Algo ha fallado, vuelve a intentarlo más tarde"
                });
            }

            if (resultado.length === 0) {
                return res.status(404).json({
                    mensaje: "Usuario no encontrado"
                });
            }

            const hash = resultado[0].password;
            const UserID = resultado[0].id;

            bcrypt.compare(datos.pass, hash, (error, coincide) => {

                if (error) {
                    console.log("ERROR BCRYPT:", error);

                    return res.status(500).json({
                        mensaje: "Algo ha fallado, vuelve a intentarlo más tarde"
                    });
                }

                if (!coincide) {
                    return res.status(401).json({
                        mensaje: "Las credenciales no coinciden"
                    });
                }

                req.session.regenerate((error) => {

    if (error) {
        console.log("ERROR AL REGENERAR SESIÓN:", error);

        return res.status(500).json({
            mensaje: "Error al iniciar la sesión"
        });
    }

    req.session.usuarioID = UserID;

    req.session.save((error) => {

        if (error) {
            console.log("ERROR AL GUARDAR SESIÓN:", error);

            return res.status(500).json({
                mensaje: "Error al guardar la sesión"
            });
        }

        return res.status(200).json({
            mensaje: "Validación completada"
        });

    });

});
            });
        }
    );
});


app.post("/LogOut", autenticado, (req, res) => {
    req.session.destroy((error) => {
        if(error){
             return res.status(500).json({
                mensaje: "Error al cerrar sesión"
            });
        }

        res.clearCookie("connect.sid");
        return res.status(200).json({
            mensaje: "Sesión cerrada correctamente"
        });
    })
});





app.post("/puntuacion", autenticado, (req, res) => {
    const { puntuacion, id_usuario_receptor, publicacion_id } = req.body;
    const emisorID = Number(req.session.usuarioID);
    const receptorID = Number(id_usuario_receptor);
    const publicacionID = Number(publicacion_id);

    if (
        !Number.isInteger(puntuacion) || puntuacion < 1 || puntuacion > 5 ||
        !Number.isInteger(receptorID) || receptorID <= 0 ||
        !Number.isInteger(publicacionID) || publicacionID <= 0
    ) {
        return res.status(400).json({
            mensaje: "La puntuación o los datos de la colaboración no son válidos"
        });
    }

    conexion.query(
        `INSERT INTO valoraciones
        (id_usuario_emisor, id_usuario_receptor, publicacion_id, puntuacion)
        SELECT DISTINCT ?, stems_enviados.emisor_id, stems_enviados.publicacion_id, ?
        FROM stems_enviados
        WHERE stems_enviados.emisor_id = ?
            AND stems_enviados.receptor_id = ?
            AND stems_enviados.publicacion_id = ?`,
        [emisorID, puntuacion, receptorID, emisorID, publicacionID],
        (error, resultado) => {
            if (error) {
                if (error.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        mensaje: "Ya has valorado esta publicación"
                    });
                }

                console.error(error);

                return res.status(500).json({
                    mensaje: "Algo ha fallado, vuelve más tarde"
                });
            }

            if (resultado.affectedRows === 0) {
                return res.status(400).json({
                    mensaje: "No se encontró esa colaboración para valorar"
                });
            }

            res.json({
                mensaje: "Puntuación guardada correctamente"
            });
        }
    );
});

app.get("/descargar_stems/:id", autenticado, (req, res) => {
    const stemsEnviadosID = Number(req.params.id);

    if (!Number.isInteger(stemsEnviadosID) || stemsEnviadosID <= 0) {
        return res.status(400).json({ mensaje: "La colaboración no es válida" });
    }

    conexion.query(
        `SELECT stems_enviados.stems
        FROM stems_enviados
        WHERE stems_enviados.id = ?
            AND stems_enviados.receptor_id = ?
            AND EXISTS (
                SELECT 1
                FROM valoraciones
                WHERE valoraciones.id_usuario_emisor = stems_enviados.receptor_id
                    AND valoraciones.id_usuario_receptor = stems_enviados.emisor_id
                    AND valoraciones.publicacion_id = stems_enviados.publicacion_id
            )`,
        [stemsEnviadosID, req.session.usuarioID],
        (error, resultado) => {
            if (error) {
                console.error(error);
                return res.status(500).json({ mensaje: "No se pudieron descargar los stems" });
            }

            if (resultado.length === 0) {
                return res.status(404).json({ mensaje: "No se encontró la colaboración valorada" });
            }

            const nombreArchivo = path.basename(resultado[0].stems);
            const rutaArchivo = path.join(process.cwd(), "stemsenviados", nombreArchivo);

            res.download(rutaArchivo, nombreArchivo, (errorDescarga) => {
                if (errorDescarga) {
                    console.error(errorDescarga);
                    if (!res.headersSent) {
                        res.status(500).json({ mensaje: "No se pudieron descargar los stems" });
                    }
                    return;
                }

                conexion.query(
                    "DELETE FROM stems_enviados WHERE id = ? AND receptor_id = ?",
                    [stemsEnviadosID, req.session.usuarioID],
                    (errorEliminacion) => {
                        if (errorEliminacion) {
                            console.error(errorEliminacion);
                        }
                    }
                );
            });
        }
    );
});


app.post(
    "/publicaciones",
    autenticado,
    upload.fields([
        {name: "audio", maxCount: 1},
        {name: "stems", maxCount: 1}
    ]),
    (req, res) => {

        const datos = req.body;
        const usuario_id = req.session.usuarioID;

        conexion.query(
            
            "INSERT INTO publicaciones (usuario_id, titulo, genero, bpm, tonalidad, audio, stems) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [usuario_id, datos.titulo, datos.genero, datos.bpm, datos.tonalidad, req.files.audio[0].filename, req.files.stems[0].filename],
            (error, resultado) => {

                if(error){

                    return res.status(500).json({mensaje: "No es posible subir el archivo"});

                }

                res.json(resultado);
            }
        )


    }
);


app.post("/like", autenticado, (req, res) => {
    const { publicacion_id, usuario_id } = req.body;
    if(Number(usuario_id) === Number(req.session.usuarioID)){
    return res.status(400).json({
        mensaje: "No puedes dar like a tu propia publicación"
    });
}

    conexion.query(
        "SELECT id FROM likes WHERE publicacion_id = ? AND emisor_id = ?",
        [publicacion_id, req.session.usuarioID],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado al dar like, vuelve mas tarde"});
            }

            if(!resultado.length){
                conexion.query(
                    "INSERT INTO likes (publicacion_id, emisor_id, receptor_id) VALUES(?, ?, ?)",
                    [publicacion_id, req.session.usuarioID, usuario_id],
                    (error, resultado) => {
                        if(error){
                            return res.status(500).json({mensaje: "Algo ha fallado al dar like, vuelve mas tarde"});
                        }

                        conexion.query(
                            "INSERT INTO notificaciones(emisor_id, receptor_id, publicacion_id) VALUES(?,?,?)",
                            [req.session.usuarioID, usuario_id, publicacion_id],
                            (error) => {
                                if(error){

                                    return res.status(500).json({
                                        mensaje: "Like añadido, pero no se pudo crear la notificación"
                                    });

                                }

                                res.json({ mensaje: "Like añadido" });
                    });

                    }
                )
            } else {
                conexion.query(
                    "DELETE FROM likes WHERE publicacion_id = ? AND emisor_id = ?",
                    [publicacion_id, req.session.usuarioID],
                    (error, resultado) => {
                        if(error){
                            return res.status(500).json({mensaje: "Algo ha fallado al quitar el like, vuelve mas tarde"});
                        }
                        res.json(resultado);
                    }
                )
            }
        }
    )

});


app.post("/colaboraciones", autenticado, async (req, res) => {

    const { publicacion_id, receptor_id } = req.body;
    const productor_id = req.session.usuarioID;

    const fecha_limite = new Date();
    fecha_limite.setDate(fecha_limite.getDate() + 7);

    conexion.query(
        "INSERT INTO colaboraciones (publicacion_id, productor_id, fecha_limite, receptor_id) VALUES (?, ?, ?, ?)",
        [publicacion_id, productor_id, fecha_limite, receptor_id],
       async (error, resultado) => {

            if (error) {
                return res.status(500).json({
                    mensaje: "Algo ha fallado al crear la colaboracion, vuelve a intentarlo mas tarde"
                });
            }

            const colaboracionID = resultado.insertId;

            // Obtener email del receptor y nombre del productor
            conexion.query(
                `SELECT
                    receptor.email AS email_receptor,
                    productor.nombre AS nombre_productor
                FROM colaboraciones
                JOIN usuarios AS receptor
                    ON colaboraciones.receptor_id = receptor.id
                JOIN usuarios AS productor
                    ON colaboraciones.productor_id = productor.id
                WHERE colaboraciones.id = ?`,
                [colaboracionID],
               async (error, resultado) => {

                    if (error) {
                        console.log("Error obteniendo los datos del correo:", error);

                        return res.json({
                            mensaje: "Colaboracion iniciada",
                            result: colaboracionID
                        });
                    }

                    const email_receptor = resultado[0].email_receptor;
                    const nombre_productor = resultado[0].nombre_productor;

                   await enviarCorreo({
                   to: email_receptor,
                   subject: `${nombre_productor} ha comenzado una colaboración contigo`,
                   text: "Revisa tu bandeja de Stemfy para obtener más detalles."
                });

                    res.json({
                        mensaje: "Colaboracion iniciada",
                        result: colaboracionID
                    });
                }
            );
        }
    );
});

app.delete("/colaboraciones/:id", autenticado, (req, res) => {
    const colaboracionID = Number(req.params.id);
    const productorID = req.session.usuarioID;

    conexion.query(
        "DELETE FROM colaboraciones WHERE id = ? AND productor_id = ? AND estado = 'en_proceso'",
        [colaboracionID, productorID],
        (error, resultado) => {
            if (error) {
                return res.status(500).json({
                    mensaje: "No se ha podido cancelar la colaboración."
                });
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensaje: "No se ha encontrado la colaboración activa."
                });
            }

            res.json({ mensaje: "Colaboración cancelada." });
        }
    );
});


app.post("/stems_enviados", autenticado, uploadStems.single("stems"), (req, res) => {
    const { usuario_id, publicacion_id } = req.body;

    conexion.query(
        "INSERT INTO stems_enviados (emisor_id, receptor_id, publicacion_id, stems) VALUES (?, ?, ?, ?)",
        [req.session.usuarioID, usuario_id, publicacion_id, req.file.filename],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado, vuelve más tarde"});
            }

               conexion.query(
                "DELETE FROM colaboraciones WHERE publicacion_id = ?",
                [publicacion_id],
                (error, resultado) => {
                    if(error){
                        return res.status(500).json({mensaje: "Algo fallo al completar la colaboracion"});
                    }

                    res.json(resultado);
                }
            )
        }
    )
});



// RUTAS GET : --------------------------------------------------


app.get("/limite_publicaciones", autenticado, (req, res) => {

    conexion.query(
        "SELECT COUNT(*) AS total_publicaciones FROM publicaciones WHERE usuario_id = ?",
        [req.session.usuarioID],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "No es posible obtener el dato de cuantas canciones tiene el usuario publicadas"});
            }

            res.json(resultado);
        }
    )

});


app.get("/notificaciones", autenticado, (req, res) => {
    conexion.query(
        "SELECT n.id, n.emisor_id, n.receptor_id, n.publicacion_id, n.fecha, n.leida, u.nombre AS emisor_nombre, u.foto AS emisor_foto, p.titulo AS publicacion_titulo FROM notificaciones n JOIN usuarios u ON n.emisor_id = u.id JOIN publicaciones p ON n.publicacion_id = p.id WHERE n.receptor_id = ? ORDER BY n.fecha DESC",
        [req.session.usuarioID],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "No es posible obtener notificaciones"});
            }

            conexion.query(
                "SELECT COUNT(n.id) AS num_notificaciones FROM notificaciones AS n WHERE n.receptor_id = ? AND n.leida = FALSE",
                [req.session.usuarioID],
                (error, countResult) => {
                    if(error){
                        return res.status(500).json({mensaje: "No es posible obtener el número de notificaciones no leídas"});
                    }

                    res.json({ notificaciones: resultado, num_notificaciones: countResult[0].num_notificaciones });
                }
            )
        }
    )
});


app.get("/colaboraciones/:id", (req, res) => {

    const id = Number(req.params.id);

    conexion.query(
        "SELECT fecha_limite FROM colaboraciones WHERE id = ?",
        [id],
        (error, resultado) => {

            if (error) {
                return res.status(500).json({
                    mensaje: "No es posible comprobar la fecha límite."
                });
            }

            if (resultado.length === 0) {
                return res.status(404).json({
                    mensaje: "No se ha encontrado la colaboración."
                });
            }

            res.json(resultado);
        }
    );
});



app.get("/proyectos_en_proceso", autenticado, (req, res) => {

    conexion.query(
        `SELECT
            colaboraciones.id AS colaboracion_id,
            publicaciones.id AS publicacion_id,
            publicaciones.titulo,
            publicaciones.genero,
            publicaciones.bpm,
            publicaciones.tonalidad,
            usuarios.nombre AS nombre_receptor,
            usuarios.id AS receptor_id,
            colaboraciones.fecha_inicio,
            colaboraciones.fecha_limite

        FROM colaboraciones

        JOIN publicaciones
        ON colaboraciones.publicacion_id = publicaciones.id

        JOIN usuarios
        ON colaboraciones.receptor_id = usuarios.id

        WHERE colaboraciones.productor_id = ?
        AND colaboraciones.estado = 'en_proceso'`,

        [req.session.usuarioID],

        (error, resultado) => {

            if (error) {
                return res.status(500).json({
                    mensaje: "Error al cargar los proyectos en proceso"
                });
            }

            res.json(resultado);
        }
    );
});




app.get("/buscar_usuario/:busqueda", autenticado, (req, res) => {
    const busqueda = req.params.busqueda;

    conexion.query(
        "SELECT id, nombre, email, descripcion, foto FROM usuarios WHERE nombre LIKE ?",
        [`%${busqueda}%`],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado al buscar al usuario, intentalo mas tarde"});
            }
            res.json(resultado);
        }
    )
})

app.get("/publicaciones", (req, res) => {

    const usuarioId = req.session.usuarioID || null;

    conexion.query(
        `SELECT
         publicaciones.id,
            publicaciones.usuario_id,
            publicaciones.titulo,
            publicaciones.genero,
            publicaciones.bpm,
            publicaciones.tonalidad,
            publicaciones.audio,
            publicaciones.stems,
            publicaciones.fecha_publicacion,
            usuarios.nombre AS usuario,
            EXISTS (
                SELECT 1
                FROM stems_enviados
                WHERE stems_enviados.publicacion_id = publicaciones.id
                    AND stems_enviados.emisor_id = ?
            ) AS entregado_por_mi
             FROM publicaciones
        INNER JOIN usuarios
            ON publicaciones.usuario_id = usuarios.id
        ORDER BY publicaciones.fecha_publicacion DESC
        `,
        [usuarioId],
        (error, resultado) => {
            if(error){
                console.log("ERROR SQL:", error);
                return res.status(500).json({mensaje: "Algo ha fallado al cargar todas las publicaciones, porfavor recarga la pagina"});
            }

            res.json(resultado);
        }
    )


});





app.get("/session", (req, res,) => {

    res.json({
        usuarioID: req.session.usuarioID
    });

});

app.get("/MiPerfil", autenticado, (req, res) => {

    conexion.query(
        "SELECT nombre, email, descripcion, foto FROM usuarios WHERE id = ?",
        [req.session.usuarioID],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "No es posible cargar tu perfil en este momento"});
            }

            if(resultado.length === 0){
                return res.status(404).json({mensaje: "No se ha encontrado tu perfil"});
            }

            res.json(resultado[0]);
        }
    )

});

app.get("/mis-publicaciones", autenticado, (req, res) => {

    conexion.query(
        `SELECT id, titulo, genero, bpm, tonalidad, audio, fecha_publicacion
         FROM publicaciones
         WHERE usuario_id = ?
         ORDER BY fecha_publicacion DESC`,
        [req.session.usuarioID],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "No es posible cargar tus publicaciones en este momento"});
            }

            res.json(resultado);
        }
    )

});


app.get("/colaboraciones", autenticado, (req, res) => {

    const UserConnected = req.session.usuarioID;

    conexion.query(
        "SELECT * FROM colaboraciones WHERE productor_id = ?",
        [UserConnected],
        (error, resultado) => {

            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado..."});
            }
            res.json(resultado);

        }
    )

});

app.get("/publicaciones/:id", (req, res) => {
    const id = Number(req.params.id);
    conexion.query(
        "SELECT * FROM publicaciones WHERE usuario_id = ?",
        [id],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado al cargar tus proyectos, recarga la pagina o vuelve mas tarde"});
            }

            res.json(resultado);
        }
    )
});

app.get("/colaboraciones/miscolabs/:id", autenticado, (req, res) => {

    const id = Number(req.params.id);

    conexion.query(
        "SELECT * FROM colaboraciones WHERE productor_id = ?",
        [id],
        (error, resultado) => {

            if(error){
                console.log("ERROR SQL:", error);

                return res.status(500).json({
                    mensaje: "No es posible cargar tus colaboraciones"
                });
            }

            console.log("Resultado SQL:", resultado);

            res.json(resultado);
        }
    )
});


app.get("/filtrar_genero/:genero", autenticado, (req, res) => {

    const genero = req.params.genero;

    let sql = `
        SELECT publicaciones.*, usuarios.nombre,
            EXISTS (
                SELECT 1
                FROM stems_enviados
                WHERE stems_enviados.publicacion_id = publicaciones.id
                    AND stems_enviados.emisor_id = ?
            ) AS entregado_por_mi
        FROM publicaciones
        JOIN usuarios ON publicaciones.usuario_id = usuarios.id
    `;

    let parametros = [req.session.usuarioID];

    if (genero !== "Todos") {
        sql += " WHERE publicaciones.genero = ?";
        parametros.push(genero);
    }

    conexion.query(sql, parametros, (error, resultado) => {

        if (error) {
            return res.status(500).json({
                mensaje: "Algo ha fallado al filtrar el género"
            });
        }

        res.json(resultado);
    });
});

app.get("/Perfil_User/:id", autenticado, (req, res) => {
    const id = Number(req.params.id);

    conexion.query(
        "SELECT id, nombre, email, foto, descripcion FROM usuarios WHERE id = ?",
        [id],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado, vuelve a intentarlo mas tarde"});
            }
            res.json(resultado);
        }
    )
});


app.get("/get_colabs", autenticado, (req, res) => {
    conexion.query(
        "SELECT stems_enviados.id AS stems_enviados_id, publicaciones.id AS publicacion_id, publicaciones.titulo, publicaciones.genero, publicaciones.bpm, publicaciones.tonalidad, publicaciones.audio, usuarios.nombre, usuarios.id AS id_usuario_receptor FROM stems_enviados JOIN publicaciones ON stems_enviados.publicacion_id = publicaciones.id JOIN usuarios ON stems_enviados.emisor_id = usuarios.id WHERE stems_enviados.receptor_id = ?",
        [req.session.usuarioID],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado al cargar tus colaboraciones pendientes, vuelve mas tarde"});
            }
            res.json(resultado);
        }
    )
});


app.get("/colab_pendiente", autenticado, (req, res) => {
    conexion.query(
    "SELECT publicaciones.id AS publicacion_id, publicaciones.titulo, publicaciones.genero, publicaciones.bpm, publicaciones.tonalidad, publicaciones.audio, usuarios.nombre, usuarios.id AS productor_id, colaboraciones.receptor_id FROM colaboraciones JOIN publicaciones ON colaboraciones.publicacion_id = publicaciones.id JOIN usuarios ON colaboraciones.productor_id = usuarios.id WHERE colaboraciones.receptor_id = ?",
    [req.session.usuarioID],
    (error, resultado) => {
        if(error){
            return res.status(500).json({mensaje: "Algo ha fallado, vuelve mas tarde"});
        }

        res.json(resultado);
    }
    )
})


app.get("/get_ranking", autenticado, (req, res) => {
    conexion.query(
        `SELECT
            u.id,
            u.nombre,
            COALESCE(SUM(v.puntuacion), 0) AS puntuacion_total
        FROM usuarios AS u
        LEFT JOIN valoraciones AS v
            ON u.id = v.id_usuario_emisor
        GROUP BY u.id, u.nombre
        ORDER BY puntuacion_total DESC`,
        (error, resultado) => {
            if (error) {
                return res.status(500).json({
                    mensaje: "Algo ha fallado al cargar el ranking"
                });
            }

            res.json({
                mi_usuario_id: req.session.usuarioID,
                ranking: resultado
            });
        }
    );
});

//RUTAS PUT / PATCH : ---------------------------------------------------------

app.patch("/editar_descripcion", Edit_Desc_Limit, autenticado, (req, res) => {
    const { descripcion } = req.body;

    conexion.query(
        "UPDATE usuarios SET descripcion = ? WHERE id = ?",
        [descripcion, req.session.usuarioID],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo a fallado al guardar los cambios, vuelve a intentarlo mas tarde"});
            }
            res.json(resultado);
        }
    )
});

app.patch("/leida", autenticado, (req, res) => {
    conexion.query(
        "UPDATE notificaciones SET leida = TRUE WHERE receptor_id = ?",
        [req.session.usuarioID],
        (error, resultado) => {
            if(error){
                return res.status(500).json({mensaje: "Algo ha fallado al marcar como leida la notificacion"});
            }

            res.json(resultado);
        }
    )
})


//RUTAS DELETE : ----------------------------------------------------

app.delete("/eliminar_publicacion/:id", autenticado, (req, res) => {

    const id = Number(req.params.id);
    const usuarioID = Number(req.session.usuarioID);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: "ID inválido"
        });
    }

    conexion.query(
        "DELETE FROM publicaciones WHERE id = ? AND usuario_id = ?",
        [id, usuarioID],
        (error, resultado) => {

            if (error) {
                return res.status(500).json({
                    mensaje: "Error al eliminar la publicación"
                });
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensaje: "Publicación inexistente o no tienes permisos"
                });
            }

            res.json({
                mensaje: "Publicación eliminada correctamente"
            });

        }
    );

});

app.get("/", (req, res) => {
    res.send("STEMFY API funcionando correctamente");
});

// PUERTO : ---------------------------------------------------------------------------------------------------------------------------------
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server Running... Port/${PORT}`);
});
