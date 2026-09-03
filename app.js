// CONFIGURACION : -------------------------

const express = require("express");

const cors = require("cors");

const path = require("path");

const multer = require("multer");

const app = express();

app.use(cors());

app.use(express.json());

app.use("/audios", express.static("audios"));

app.use("/imgPerfil", express.static("imgPerfil"));


// ALMACENAMIENTO DE DATOS : ------------------------------------------------------------------------------------------------------------------------------

let looperman = [];
let usuarios = [];
let notificaciones = [];


// MIDELWARE : -------------------------------------------------------------------------------------------------------------------------------------------


const storageAudio = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, "audios");

    },

    filename: (req, file, cb) => {

        const nombre = Date.now() + path.extname(file.originalname);

        cb(null, nombre);


    }


});

const storagePefil = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, "imgPerfil");

    },

    filename: (req, file, cb) => {

        const nombre = Date.now() + path.extname(file.originalname);

        cb(null, nombre);

    }

    
});

const uploadPerfil = multer({storage: storagePefil});

const upload = multer({ storage: storageAudio });



// RUTAS POST : ----------------------------------------------------------------------------------------------------------------------------------------


app.post(
    "/looperman",

    (req, res, next) => {

        console.log("🚀 PETICIÓN RECIBIDA");

        next();

    },

    upload.fields([
        { name: "audio", maxCount: 1 },
        { name: "stems", maxCount: 1 }
    ]),

    (req, res) => {

        console.log("✅ MULTER TERMINÓ");

        console.log("BODY:", req.body);
        console.log("FILES:", req.files);

        const NuevoAudio = {

            id: Date.now(),
            titulo: req.body.titulo,
            genero: req.body.genero,
            tonalidad: req.body.tonalidad,
            bpm: req.body.bpm,
            UserID: Number(req.body.UserID),
            usuario: req.body.usuario,

            audio: req.files.audio[0].filename,

            likes: 0,
            UsuariosLikes: [],
            comentarios: [],

            stems: req.files.stems
                ? req.files.stems[0].filename
                : null

        };

        looperman.push(NuevoAudio);

        res.json(NuevoAudio);

    }
);


app.post(
    "/usuarios", 
    
    uploadPerfil.single("FotoPerfil"),

    (req, res) => {

    const NuevoUsuario = {

        id: Date.now(),
        usuario: req.body.usuario,
        email: req.body.email,
        pass: req.body.pass,
        rol: req.body.rol,
        FotoPerfil: req.file.filename,
        descripcion: "Añadir una descripcion...",
        ubicacion: "Por donde te mueves",
        seguidos:[],
        seguidores:[]
    };

    const existe = usuarios.find(rep=> rep.email === NuevoUsuario.email);

    if(existe){

        return res.status(409).json({mensaje: NuevoUsuario.email + " " + "ya esta registrado"})

    }else{

        usuarios.push(NuevoUsuario);

        res.json(NuevoUsuario);


    }

});


// RUTAS DELETE : -------------------------------------------------------------------------------------------------------------------------------------------------------

app.delete("/looperman/:id", (req, res) => {

    const id = Number(req.params.id);

    const buscameID = looperman.find(busca=> busca.id === id);

    if(!buscameID){

        return res.status(404).json({mensaje: "No se encuentra el tema que quieres eliminar"});

    }

   looperman = looperman.filter(dele=> dele.id !== buscameID.id);



    res.json(looperman);


});


// RUTAS PUT : -----------------------------------------------------------------------------------------------------------------------------

app.put("/looperman/:id", (req, res) => {

    const id = Number(req.params.id);

    const buscarID = looperman.find(enc => enc.id === id);

    if (!buscarID) {
        return res.status(404).json({
            mensaje: "Publicacion no disponible"
        });
    }

    const user = req.body.UsuarioActivo;

    const dentro = buscarID.UsuariosLikes.some(
        rep => rep === user
    );

    if (dentro) {

        const quitar = buscarID.UsuariosLikes.filter(
            borra => borra !== user
        );

        buscarID.UsuariosLikes = quitar;
        buscarID.likes--;

        res.json(buscarID);

    } else {

        const notificacion = {
            id: Date.now(),
            emisor: user,
            receptor: buscarID.UserID,
            tipo: "like",
            leida: false,
            fecha: new Date(),
            audioID: buscarID.id
        };

        console.log("🔥 NOTIFICACIÓN LIKE CREADA:");
        console.log(notificacion);

        notificaciones.push(notificacion);

        buscarID.UsuariosLikes.push(user);
        buscarID.likes++;

        res.json(buscarID);
    }
});



app.put("/looperman/comentario/:id", (req, res) => {

    const id = Number(req.params.id);

    const BuscarID = looperman.find(bus=> bus.id === id);

    if(!BuscarID){
        return res.status(404).json({mensaje: "Error no se encuentra el ID"});
    }

    const user = req.body.UsuarioActivo;

    const UserName = req.body.UsuarioNombre;

    const commentary = req.body.comentario;

const NuevoComentario = {

    usuario: UserName,
    comentario: commentary
};

const NotificacionComment = {

            id: Date.now(),
            emisor: user,
            receptor: BuscarID.UserID,
            tipo: "comentario",
            leida: false,
            fecha: new Date(),
            audioID: BuscarID.id

}


    notificaciones.push(NotificacionComment);

    BuscarID.comentarios.push(NuevoComentario);

    res.json(BuscarID);


});


app.put("/usuarios/EditarPerfil/:id", (req, res) => {

    const id = Number(req.params.id);

    const BuscaMyID = usuarios.find(bus=> bus.id === id);

    const editado = req.body.PerfilEditado;

const NombreEnUso = usuarios.some(usuario=> usuario.usuario === editado.usern && usuario.id !== id);

if(NombreEnUso){

    return res.status(409).json({mensaje: "Este nombre de usuario ya está en uso"});

}


    BuscaMyID.usuario = editado.usern;
    BuscaMyID.ubicacion = editado.ubi;
    BuscaMyID.descripcion = editado.descrip;

    res.json(BuscaMyID);

});


app.put("/usuarios/seguir/:id", (req, res) => {

    const id = Number(req.params.id);

    const BuscaLaID = usuarios.find(enc=> enc.id === id);

    if(!BuscaLaID){
        return res.status(404).json({mensaje: "No se puede seguir a este usuario porque no esta disponible"});
    }

    const UserID = req.body.UsuarioActivo;

    const UsuarioActivo = usuarios.find(busc=> busc.id === UserID);
    


    const dentro = UsuarioActivo.seguidos.some(rep=> rep === BuscaLaID.id);

    if(dentro){

        BuscaLaID.seguidores = BuscaLaID.seguidores.filter(quedate=> quedate !== UserID);
        UsuarioActivo.seguidos = UsuarioActivo.seguidos.filter(del=> del !== BuscaLaID.id);

    }else{

        const Noti = {
            id: Date.now(),
            emisor: UsuarioActivo.id,
            receptor: BuscaLaID.id,
            tipo: "follow",
            leida: false,
            fecha: new Date()
        };

        BuscaLaID.seguidores.push(UserID);
        UsuarioActivo.seguidos.push(BuscaLaID.id);
        notificaciones.push(Noti);

    }

    console.log(notificaciones);

            res.json({
            UsuarioSeguido: BuscaLaID,
            UsuarioActivo: UsuarioActivo,
        });


})



// RUTAS GET : ----------------------------------------------------------------------------------------------------------------------------


app.get("/notificaciones/:id", (req, res) => {

    const id = Number(req.params.id);

    const MisNotificaciones = notificaciones.filter(noti=> noti.receptor === id);

    res.json(MisNotificaciones);



});



app.get("/looperman/genero/:genero", (req, res) => {

    const genero = req.params.genero;

    const filtrar = looperman.filter(fil=> fil.genero === genero);

    res.json(filtrar);


});




app.get("/usuarios/usuario/:usuario", (req, res) => {

    const usuario = req.params.usuario;

    const BuscarUsuario = usuarios.find(bus=> bus.usuario.toLowerCase() === usuario.toLowerCase());

        if (!BuscarUsuario) {
        return res.status(404).json({
            mensaje: "El usuario que buscas no existe"
        });
    }

    res.json(BuscarUsuario);

});



app.get("/usuarios/perfiles/:id", (req, res) => {

    const id = Number(req.params.id);

    const BuscaID = usuarios.find(bus=> bus.id === id);

    if(!BuscaID){

        return res.status(404).json({mensaje: "Perfil no disponible"});

    }


    res.json(BuscaID);


});


app.get("/usuarios/MiPerfil/:id", (req, res) => {

    const id = Number(req.params.id);

    const BuscacionID = usuarios.find(busq=> busq.id === id);

    if(!BuscacionID){

        return res.status(404).json({mensaje: "No es posible cargar tu perfil ahora mismo"});

    }

    res.json(BuscacionID);

});

app.get("/looperman/MisTemas/:id", (req, res) => {

    const id = Number(req.params.id);

    const BusID = looperman.filter(bus=> bus.UserID === id);

    if(!BusID){

        return res.status(404).json({mensaje: "Error al cargar tus temas"});

    }

    res.json(BusID);

});



app.get("/looperman/:id", (req, res) => {

    const id = Number(req.params.id);

    const BuscameID = looperman.find(bus=> bus.id === id);

    if(!BuscameID){
        return res.status(404).json({mensaje: "No es posible cargar las notificaciones"});
    }

    res.json(BuscameID);

})





app.get("/looperman", (req, res) => {

    res.json(looperman);


});


app.get("/usuarios", (req, res) => {

    res.json(usuarios);
})


// PUERTO : ---------------------------------------------------------------------------------------------------------------------------------


app.listen(3000, '0.0.0.0', () => {
    console.log("Server Running... Port/3000");
});