// src/servicios/estadisticas.servicio.js
import bd from '../configuracion/baseDatos.js';

export async function obtenerResumenDashboard() {
  const totalTramites = await bd('tramites').count('* as total').first();
  const totalLicencias = await bd('licencias').count('* as total').first();
  const totalContribuciones = await bd('contribuciones').count('* as total').first();
  const totalInspecciones = await bd('inspecciones').count('* as total').first();

  const tramitesPorEstado = await bd('tramites')
    .select('estado')
    .count('* as cantidad')
    .groupBy('estado');

  const licenciasPorEstado = await bd('licencias')
    .select('estado')
    .count('* as cantidad')
    .groupBy('estado');

  return {
    totales: {
      tramites: parseInt(totalTramites.total),
      licencias: parseInt(totalLicencias.total),
      contribuciones: parseInt(totalContribuciones.total),
      inspecciones: parseInt(totalInspecciones.total)
    },
    tramitesPorEstado,
    licenciasPorEstado
  };
}

export async function estadisticasTramites() {
  const porTipo = await bd('tramites')
    .select('tipo_tramite')
    .count('* as cantidad')
    .groupBy('tipo_tramite')
    .orderBy('cantidad', 'desc');

  const porEstado = await bd('tramites')
    .select('estado')
    .count('* as cantidad')
    .groupBy('estado');

  const porEtapa = await bd('tramites')
    .select('etapa_actual')
    .count('* as cantidad')
    .groupBy('etapa_actual')
    .orderBy('cantidad', 'desc');

  const porMes = await bd('tramites')
    .select(bd.raw("TO_CHAR(fecha_creacion, 'YYYY-MM') as mes"))
    .count('* as cantidad')
    .groupBy('mes')
    .orderBy('mes', 'desc')
    .limit(12);

  const tiempoPromedio = await bd('tramites')
    .where('estado', 'Aprobado')
    .select(bd.raw('AVG(EXTRACT(EPOCH FROM (fecha_actualizacion - fecha_creacion)) / 86400) as dias_promedio'))
    .first();

  return {
    porTipo,
    porEstado,
    porEtapa,
    porMes,
    tiempoPromedioResolucion: tiempoPromedio.dias_promedio ? parseFloat(tiempoPromedio.dias_promedio).toFixed(2) : null
  };
}

export async function estadisticasContribuciones() {
  const total = await bd('contribuciones').count('* as total').first();

  const porTipo = await bd('contribuciones')
    .select('tipo')
    .count('* as cantidad')
    .groupBy('tipo')
    .orderBy('cantidad', 'desc');

  const porEstado = await bd('contribuciones')
    .select('estado')
    .count('* as cantidad')
    .groupBy('estado');

  const porMes = await bd('contribuciones')
    .select(bd.raw("TO_CHAR(fecha_creacion, 'YYYY-MM') as mes"))
    .count('* as cantidad')
    .groupBy('mes')
    .orderBy('mes', 'desc')
    .limit(12);

  return {
    total: parseInt(total.total),
    porTipo,
    porEstado,
    porMes
  };
}

export async function estadisticasLicencias() {
  const porTipo = await bd('licencias')
    .select('tipo_negocio')
    .count('* as cantidad')
    .groupBy('tipo_negocio')
    .orderBy('cantidad', 'desc');

  const porEstado = await bd('licencias')
    .select('estado')
    .count('* as cantidad')
    .groupBy('estado');

  const porMes = await bd('licencias')
    .select(bd.raw("TO_CHAR(fecha_inicio, 'YYYY-MM') as mes"))
    .count('* as cantidad')
    .groupBy('mes')
    .orderBy('mes', 'desc')
    .limit(12);

  return {
    porTipo,
    porEstado,
    porMes
  };
}
