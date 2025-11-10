// src/servicios/licencias.servicio.js
import bd from '../configuracion/baseDatos.js';
import { crearLoggerUsuario } from '../configuracion/registro.js';
import { enviarCorreoLicencia } from '../utilidades/correos.js';
import { generarCodigoLicencia, generarCodigoTramite } from '../utilidades/generadorCodigo.js';

export async function crearLicencia(datos, idUsuario) {
  const logger = crearLoggerUsuario(idUsuario);
  const codigo = generarCodigoLicencia();
  const codigoTramite = generarCodigoTramite();

  const licenciaCreada = await bd.transaction(async (trx) => {
    const userId = parseInt(idUsuario, 10);
    await trx.raw(`SET LOCAL app.user_id = '${userId}'`);
    
    // Crear trámite asociado
    const [tramite] = await trx('tramites')
      .insert({
        codigo: codigoTramite,
        id_usuario: idUsuario,
        tipo_tramite: 'Licencia de Funcionamiento',
        datos: JSON.stringify({
          tipo_negocio: datos.tipo_negocio,
          area_m2: datos.area_m2,
          distrito: datos.distrito,
          zona: datos.zona
        }),
        correo_contacto: datos.correo_contacto || null,
        estado: 'Pendiente',
        etapa_actual: 'Inicio',
        fecha_creacion: trx.raw('NOW()')
      })
      .returning(['id_tramite', 'codigo']);

    // Crear licencia vinculada al trámite
    const [licencia] = await trx('licencias')
      .insert({
        codigo,
        id_usuario: idUsuario,
        tipo_negocio: datos.tipo_negocio,
        area_m2: datos.area_m2,
        distrito: datos.distrito,
        zona: datos.zona,
        complejidad: datos.complejidad,
        estado: 'En revisión',
        id_tramite: tramite.id_tramite
      })
      .returning(['id_licencia', 'codigo', 'tipo_negocio', 'estado', 'fecha_inicio', 'id_tramite']);

    // Crear notificación inicial
    await trx('notificaciones').insert({
      id_usuario: idUsuario,
      titulo: `Licencia ${codigo} creada`,
      mensaje: `Su licencia ${codigo} ha sido creada exitosamente y está en estado: Pendiente`
    });

    return licencia;
  });

  logger.info(`Licencia creada con código ${codigo}, trámite ${codigoTramite}`);
  if (datos.correo_contacto) {
    await enviarCorreoLicencia(datos.correo_contacto, codigo);
  }
  return licenciaCreada;
}

export async function listarLicencias(limite = 50, desplazamiento = 0) {
  return bd('licencias')
    .join('usuarios', 'licencias.id_usuario', 'usuarios.id_usuario')
    .select(
      'licencias.id_licencia',
      'licencias.codigo',
      'licencias.tipo_negocio',
      'licencias.estado',
      'usuarios.nombre_completo as solicitante',
      'licencias.fecha_inicio'
    )
    .orderBy('licencias.id_licencia', 'desc')
    .limit(Number(limite))
    .offset(Number(desplazamiento));
}

export async function obtenerLicencia(id) {
  return bd('licencias').where({ id_licencia: id }).first();
}

export async function actualizarLicencia(id, cambios, idUsuario) {
  const logger = crearLoggerUsuario(idUsuario);
  const licencia = await bd.transaction(async (trx) => {
    const userId = parseInt(idUsuario, 10);
    await trx.raw(`SET LOCAL app.user_id = '${userId}'`);
    const [actualizada] = await trx('licencias')
      .where({ id_licencia: id })
      .update(cambios)
      .returning(['id_licencia', 'codigo', 'tipo_negocio', 'estado', 'fecha_fin']);
    return actualizada;
  });

  if (!licencia) throw { estado: 404, mensaje: 'Licencia no encontrada' };
  logger.info(`Licencia ${id} actualizada`);
  return licencia;
}
