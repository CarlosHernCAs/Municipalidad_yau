// src/controladores/estadisticas.controlador.js
import * as servicio from '../servicios/estadisticas.servicio.js';
import { respuestaExitosa } from '../utilidades/respuestas.js';

export async function obtenerDashboard(req, res, siguiente) {
  try {
    const estadisticas = await servicio.obtenerResumenDashboard();
    respuestaExitosa(res, estadisticas);
  } catch (error) {
    siguiente(error);
  }
}

export async function obtenerEstadisticasTramites(req, res, siguiente) {
  try {
    const estadisticas = await servicio.estadisticasTramites();
    respuestaExitosa(res, estadisticas);
  } catch (error) {
    siguiente(error);
  }
}

export async function obtenerEstadisticasContribuciones(req, res, siguiente) {
  try {
    const estadisticas = await servicio.estadisticasContribuciones();
    respuestaExitosa(res, estadisticas);
  } catch (error) {
    siguiente(error);
  }
}

export async function obtenerEstadisticasLicencias(req, res, siguiente) {
  try {
    const estadisticas = await servicio.estadisticasLicencias();
    respuestaExitosa(res, estadisticas);
  } catch (error) {
    siguiente(error);
  }
}
