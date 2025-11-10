// src/rutas/estadisticas.rutas.js
import { Router } from 'express';
import {
  obtenerDashboard,
  obtenerEstadisticasTramites,
  obtenerEstadisticasContribuciones,
  obtenerEstadisticasLicencias
} from '../controladores/estadisticas.controlador.js';
import autenticacion from '../middlewares/autenticacion.js';

const rutas = Router();

rutas.get('/dashboard', autenticacion(['Administrador', 'Inspector']), obtenerDashboard);
rutas.get('/tramites', autenticacion(['Administrador', 'Inspector']), obtenerEstadisticasTramites);
rutas.get('/contribuciones', autenticacion(['Administrador']), obtenerEstadisticasContribuciones);
rutas.get('/licencias', autenticacion(['Administrador', 'Inspector']), obtenerEstadisticasLicencias);

export default rutas;
