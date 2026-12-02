-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 02-12-2026 a las 17:25:38
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `stemfy_v1`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `colaboraciones`
--

CREATE TABLE `colaboraciones` (
  `id` int(11) NOT NULL,
  `publicacion_id` int(11) NOT NULL,
  `productor_id` int(11) NOT NULL,
  `fecha_inicio` datetime DEFAULT current_timestamp(),
  `fecha_limite` datetime NOT NULL,
  `estado` varchar(30) DEFAULT 'en_proceso',
  `receptor_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `colaboraciones`
--

INSERT INTO `colaboraciones` (`id`, `publicacion_id`, `productor_id`, `fecha_inicio`, `fecha_limite`, `estado`, `receptor_id`) VALUES
(161, 20, 21, '2026-12-02 17:23:16', '2026-12-09 17:23:16', 'en_proceso', 23);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `likes`
--

CREATE TABLE `likes` (
  `id` int(11) NOT NULL,
  `publicacion_id` int(11) NOT NULL,
  `emisor_id` int(11) NOT NULL,
  `receptor_id` int(11) NOT NULL,
  `fecha_like` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `likes`
--

INSERT INTO `likes` (`id`, `publicacion_id`, `emisor_id`, `receptor_id`, `fecha_like`) VALUES
(14, 19, 21, 23, '2026-12-01 18:48:57');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones`
--

CREATE TABLE `notificaciones` (
  `id` int(11) NOT NULL,
  `emisor_id` int(11) NOT NULL,
  `receptor_id` int(11) NOT NULL,
  `publicacion_id` int(11) NOT NULL,
  `fecha` datetime DEFAULT current_timestamp(),
  `leida` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `notificaciones`
--

INSERT INTO `notificaciones` (`id`, `emisor_id`, `receptor_id`, `publicacion_id`, `fecha`, `leida`) VALUES
(5, 21, 23, 19, '2026-12-01 18:48:57', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `publicaciones`
--

CREATE TABLE `publicaciones` (
  `id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `genero` varchar(50) NOT NULL,
  `bpm` int(11) NOT NULL,
  `tonalidad` varchar(20) NOT NULL,
  `audio` varchar(255) NOT NULL,
  `stems` varchar(255) NOT NULL,
  `fecha_publicacion` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `publicaciones`
--

INSERT INTO `publicaciones` (`id`, `usuario_id`, `titulo`, `genero`, `bpm`, `tonalidad`, `audio`, `stems`, `fecha_publicacion`) VALUES
(6, 23, 'cahate', 'Rap', 90, 'A Minor', '1793734279435.mp3', '1793734279493.rar', '2026-11-03 20:31:19'),
(10, 21, 'una noche', 'Reggaeton', 85, 'A Minor', '1795508749894.mp3', '1795508749948.rar', '2026-11-24 09:25:49'),
(11, 21, 'ñpuoyui', 'Trap', 100, 'C Major', '1795707961489.wav', '1795707961519.html', '2026-11-26 16:46:01'),
(14, 21, 'mas flow', 'Detroit', 160, 'A Minor', '1795708071851.wav', '1795708071871.html', '2026-11-26 16:47:51'),
(15, 23, 'eltrapp', 'Detroit', 100, 'E Minor', '1795984889905.wav', '1795984889988.html', '2026-11-29 21:41:29'),
(16, 23, 'kikilove', 'HipHop', 88, 'B♭ Minor', '1795984935697.wav', '1795984935727.html', '2026-11-29 21:42:15'),
(17, 23, 'how it was', 'Trap', 130, 'B Minor', '1795984963711.wav', '1795984963731.html', '2026-11-29 21:42:43'),
(18, 23, 'do you want me', 'Jersey', 90, 'C♯ Minor', '1795985105505.wav', '1795985105540.html', '2026-11-29 21:45:05'),
(19, 23, 'pa que suelte', 'Dembow', 100, 'A Minor', '1795985132137.wav', '1795985132166.html', '2026-11-29 21:45:32'),
(20, 23, 'floor on the door', 'Trap', 160, 'D♭ Major', '1795985153651.wav', '1795985153671.html', '2026-11-29 21:45:53');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `stems_enviados`
--

CREATE TABLE `stems_enviados` (
  `id` int(11) NOT NULL,
  `emisor_id` int(11) NOT NULL,
  `receptor_id` int(11) NOT NULL,
  `publicacion_id` int(11) NOT NULL,
  `stems` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `token_verification_hash` varchar(255) DEFAULT NULL,
  `token_expiration` datetime DEFAULT NULL,
  `email_verificado` tinyint(1) DEFAULT 0,
  `puntuacion` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `email`, `password`, `descripcion`, `foto`, `token_verification_hash`, `token_expiration`, `email_verificado`, `puntuacion`) VALUES
(21, 'svenng', 'raulsuspulla@gmail.com', '$2b$10$gUibz9fSuvX1ZNl3sfH/W.IgaDYmoZd9zCGKrkqIEOuE0fGRp4iqy', 'productor emergente con ganas de mejorar con cada produccion y ir ascendiendo', '1793648737433.png', NULL, NULL, 1, 5),
(23, 'guille_aibar', 'raulcardenasmatinez@gmail.com', '$2b$10$CnUavh5KIRPF9URwCbhU1uvBS88AlU3MuNNfqWuFvX7an2JOrnQr.', 'soy un artista emergente con ganas de aprender y mejorar', '1793649228740.png', NULL, NULL, 1, NULL);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `colaboraciones`
--
ALTER TABLE `colaboraciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `publicacion_id` (`publicacion_id`),
  ADD KEY `productor_id` (`productor_id`);

--
-- Indices de la tabla `likes`
--
ALTER TABLE `likes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `emisor_id` (`emisor_id`,`publicacion_id`),
  ADD KEY `receptor_id` (`receptor_id`),
  ADD KEY `publicacion_id` (`publicacion_id`);

--
-- Indices de la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `emisor_id` (`emisor_id`),
  ADD KEY `receptor_id` (`receptor_id`),
  ADD KEY `publicacion_id` (`publicacion_id`);

--
-- Indices de la tabla `publicaciones`
--
ALTER TABLE `publicaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`);

--
-- Indices de la tabla `stems_enviados`
--
ALTER TABLE `stems_enviados`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `colaboraciones`
--
ALTER TABLE `colaboraciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=162;

--
-- AUTO_INCREMENT de la tabla `likes`
--
ALTER TABLE `likes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT de la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `publicaciones`
--
ALTER TABLE `publicaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `stems_enviados`
--
ALTER TABLE `stems_enviados`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `colaboraciones`
--
ALTER TABLE `colaboraciones`
  ADD CONSTRAINT `colaboraciones_ibfk_1` FOREIGN KEY (`publicacion_id`) REFERENCES `publicaciones` (`id`),
  ADD CONSTRAINT `colaboraciones_ibfk_2` FOREIGN KEY (`productor_id`) REFERENCES `usuarios` (`id`);

--
-- Filtros para la tabla `likes`
--
ALTER TABLE `likes`
  ADD CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`emisor_id`) REFERENCES `usuarios` (`id`),
  ADD CONSTRAINT `likes_ibfk_2` FOREIGN KEY (`receptor_id`) REFERENCES `usuarios` (`id`),
  ADD CONSTRAINT `likes_ibfk_3` FOREIGN KEY (`publicacion_id`) REFERENCES `publicaciones` (`id`);

--
-- Filtros para la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  ADD CONSTRAINT `notificaciones_ibfk_1` FOREIGN KEY (`emisor_id`) REFERENCES `usuarios` (`id`),
  ADD CONSTRAINT `notificaciones_ibfk_2` FOREIGN KEY (`receptor_id`) REFERENCES `usuarios` (`id`),
  ADD CONSTRAINT `notificaciones_ibfk_3` FOREIGN KEY (`publicacion_id`) REFERENCES `publicaciones` (`id`);

--
-- Filtros para la tabla `publicaciones`
--
ALTER TABLE `publicaciones`
  ADD CONSTRAINT `publicaciones_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
