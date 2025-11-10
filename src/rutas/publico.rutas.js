// src/rutas/publico.rutas.js
import { Router } from 'express';
import { crearContribucion } from '../controladores/contribuciones.controlador.js';
import { obtenerTramitePorCodigo } from '../controladores/tramites.controlador.js';
import validar from '../middlewares/validador.js';
import { esquemaContribucion } from '../validadores/contribuciones.validador.js';

const rutasPublicas = Router();

// Endpoints públicos (sin autenticación)
rutasPublicas.post('/contribuciones', validar(esquemaContribucion), crearContribucion);
rutasPublicas.get('/tramites/:codigo', obtenerTramitePorCodigo);

export default rutasPublicas;
