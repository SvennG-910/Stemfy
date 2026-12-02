[readme_md_stemfy.md](https://github.com/user-attachments/files/35753719/readme_md_stemfy.md)
 Stemfy — Plataforma Full-Stack de Colaboración Musical

> Conectando a artistas emergentes con productores musicales mediante un sistema gamificado de colaboraciones, plazos reales y rankings competitivos.

![Estado](https://img.shields.io/badge/Estado-En%20desarrollo%20%2F%20Migraci%C3%B3n%20a%20Producci%C3%B3n-blue)
![Node.js](https://img.shields.io/badge/Backend-Node.js-green)
![MySQL](https://img.shields.io/badge/Database-MySQL-orange)
![Redis](https://img.shields.io/badge/Cache%20%26%20Sessions-Redis-red)
![TailwindCSS](https://img.shields.io/badge/Frontend-Tailwind%20CSS-38B2AC)

---

 El Problema que Resuelve

En la industria musical independiente, muchos **artistas emergentes** tienen talento y maquetas vocales o instrumentales, pero carecen del presupuesto necesario para contratar productores profesionales. Por otro lado, los **productores musicales** buscan material real (voces y *stems*) para practicar, construir su portafolio y ganar visibilidad.

**Stemfy** soluciona este problema creando un ecosistema *win-win*:
* **El artista** consigue producciones terminadas de forma gratuita para impulsar su carrera.
* **El productor** accede a *stems* reales, gana experiencia, sube en un ranking competitivo y opta a recompensas periódicas (librerías de sonido, *drumkits*, *bundles* de plugins, etc.).

---

⚙️ Flujo de Funcionamiento (Core Business Logic)

1. **Publicación de Maquetas y Stems:** El artista sube su demo junto con las pistas separadas (*stems*).
2. **Exploración y Descarga:** Los productores escuchan las propuestas disponibles y descargan los *stems* de los temas que les interesan.
3. **Creación de Colaboración (Plazo de 8 días):** Al aceptar el reto, se abre una colaboración activa con un límite máximo de **8 días** para entregar el resultado, fomentando el compromiso y evitando proyectos abandonados.
4. **Entrega y Puntuación Base:** El productor sube la versión producida dentro del plazo y recibe puntos iniciales en la plataforma.
5. **Sistema de Valoración Obligatoria:** El artista puede escuchar la mezcla final, pero **el sistema bloquea la descarga definitiva hasta que el artista evalúa tanto el resultado como al productor**.
6. **Ranking y Recompensas:** En función de la valoración recibida, el productor suma puntos adicionales que determinan su posición en el ranking general, con premios periódicos para los mejores clasificados.

---

 🛠️ Stack Tecnológico

### Frontend
* **Actual:** HTML5, CSS3, Tailwind CSS, JavaScript (ES6+).
* **En migración:** React y React Native (para experiencia web SPA y aplicación móvil multiplataforma).

### Backend y Arquitectura
* **Entorno y API:** Node.js con arquitectura **API REST** para la comunicación cliente-servidor.
* **Base de Datos Relacional:** **MySQL** (gestión de usuarios, relaciones tipo red social, pistas, estados de colaboración y valoraciones).
* **Almacenamiento en Memoria y Caché:** **Redis** para la gestión rápida y segura de sesiones de usuario.
* **Seguridad y Autenticación:** Registro de usuarios, cifrado de credenciales y control de acceso mediante **JSON Web Tokens (JWT)**.

Seguridad y Testing
* Auditoría de endpoints, validación de permisos y pruebas de interceptación de peticiones HTTP/HTTPS realizadas con **Burp Suite** para prevenir accesos no autorizados (IDOR) y asegurar los flujos de descarga.

---

 Características Principales

* 🔐 **Autenticación y Sesiones:** Registro, inicio de sesión con JWT y control de sesiones activas en Redis.
* 🤝 **Red Social Musical:** Perfiles diferenciados, seguimiento entre usuarios e interacción directa entre artistas y productores.
* ⏱️ **Gestión de Estados y Temporizadores:** Control automatizado de ventanas de entrega de 8 días para cada colaboración.
* 🔒 **Descarga Condicionada:** Lógica de negocio en el backend que impide descargar el archivo maestro hasta registrar la valoración del artista.
* 🏆 **Sistema de Gamificación:** Cálculo dinámico de puntos y clasificación en tiempo real.

---

## 🚀 Instalación y Despliegue Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/SvennG-910/stemfy.git
cd stemfy

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
# Crea un archivo .env en la raíz con tus credenciales:
# PORT=3000
# DB_HOST=localhost
# DB_USER=tu_usuario
# DB_PASSWORD=tu_password
# DB_NAME=stemfy_db
# REDIS_URL=redis://localhost:6379
# JWT_SECRET=tu_clave_secreta

# 4. Iniciar el servidor en modo desarrollo
npm run dev
```

---

🗺️ Roadmap (Próximos Pasos)

- [x] Arquitectura base en Node.js + MySQL + Redis.
- [x] Sistema de autenticación JWT y relaciones entre usuarios.
- [x] Lógica de colaboraciones (plazo de 8 días) y bloqueo de descarga hasta valoración.
- [ ] Migración completa de la interfaz a **React** y desarrollo de app móvil en **React Native**.
- [ ] Despliegue completo en entorno de producción con almacenamiento optimizado para archivos de audio (*stems*).
- [ ] Escalabilidad horizontal y optimización de consultas para alto tráfico.

---

 👨‍💻 Autor

**Raúl Cárdenas Martínez**  
*Desarrollador Web Full-Stack en formación & Estudiante de SMR*  
* GitHub: [@SvennG-910](https://github.com/SvennG-910)  
* Contacto: raulcardenas.xtart@gmail.com
