
import bd from '../configuracion/baseDatos.js';
import { generarCodigoTramite } from '../utilidades/generadorCodigo.js';
import { crearLoggerUsuario } from '../configuracion/registro.js';

export async function crearTramite(datos, idUsuario) {
  const logger = crearLoggerUsuario(idUsuario);
  return bd.transaction(async (trx) => {
    const userId = parseInt(idUsuario, 10);
    await trx.raw(`SET LOCAL app.user_id = '${userId}'`);

    const codigo = generarCodigoTramite();
    const [tramite] = await trx('tramites')
      .insert({
        codigo,
        id_usuario: idUsuario,
        tipo_tramite: datos.tipo_tramite,
        estado: datos.estado || 'Pendiente',
        etapa_actual: datos.etapa_actual || 'Recepción',
        detalles_adicionales: datos.detalles_adicionales || null,
        correo_contacto: datos.correo_contacto || null
      })
      .returning('*');

    // si vienen datos de solicitud, crear registro en tramites_solicitud
    if (datos.nombre_completo && datos.dni && datos.detalle_solicitud) {
      await trx('tramites_solicitud').insert({
        id_tramite: tramite.id_tramite,
        nombre_completo: datos.nombre_completo,
        dni: datos.dni,
        natural_de: datos.natural_de || null,
        direccion: datos.direccion || null,
        telefono: datos.telefono || null,
        detalle_solicitud: datos.detalle_solicitud,
        adjuntos: JSON.stringify(datos.adjuntos || [])
      });
    }

    // notificación inicial
    await trx('notificaciones').insert({
      id_usuario: idUsuario,
      titulo: `Trámite ${codigo} registrado`,
      mensaje: `Tu solicitud de ${datos.tipo_tramite} fue registrada con código ${codigo}`
    });

    logger.info({ msg: 'Trámite creado', id_tramite: tramite.id_tramite, codigo });
    return tramite;
  });
}

export async function obtenerTramite(idTramite) {
  const tramite = await bd('tramites').where({ id_tramite: idTramite }).first();
  if (!tramite) return null;

  const solicitud = await bd('tramites_solicitud').where({ id_tramite: idTramite }).first();
  const historial = await bd('tramites_historial').where({ id_tramite: idTramite }).orderBy('fecha_registro', 'desc');
  const documentos = await bd('tramites_documentos').where({ id_tramite: idTramite }).orderBy('fecha_subida', 'desc');

  return { tramite, solicitud, historial, documentos };
}

export async function obtenerTramitePorCodigo(codigo) {
  const tramite = await bd('tramites').where({ codigo }).first();
  if (!tramite) return null;

  const historial = await bd('tramites_historial')
    .where({ id_tramite: tramite.id_tramite })
    .orderBy('fecha_registro', 'desc');

  return {
    codigo: tramite.codigo,
    tipo_tramite: tramite.tipo_tramite,
    estado: tramite.estado,
    etapa_actual: tramite.etapa_actual,
    fecha_creacion: tramite.fecha_creacion,
    fecha_actualizacion: tramite.fecha_actualizacion,
    historial
  };
}

export async function listarTramitesPorUsuario(idUsuario, { limite = 50, desplazamiento = 0, estado, tipo_tramite, etapa_actual } = {}) {
  let query = bd('tramites').where({ id_usuario: idUsuario });
  if (estado) query = query.where('estado', estado);
  if (tipo_tramite) query = query.where('tipo_tramite', tipo_tramite);
  if (etapa_actual) query = query.where('etapa_actual', etapa_actual);
  const datos = await query.orderBy('fecha_creacion', 'desc').limit(Number(limite)).offset(Number(desplazamiento));
  return datos;
}

export async function listarTodosTramites({
  limite = 50,
  desplazamiento = 0,
  estado,
  tipo_tramite,
  etapa_actual,
  codigo,
  fecha_inicio,
  fecha_fin,
  id_usuario
} = {}) {
  let query = bd('tramites').select('*');

  if (estado) query = query.where('estado', estado);
  if (tipo_tramite) query = query.where('tipo_tramite', tipo_tramite);
  if (etapa_actual) query = query.where('etapa_actual', etapa_actual);
  if (codigo) query = query.where('codigo', 'like', `%${codigo}%`);
  if (id_usuario) query = query.where('id_usuario', id_usuario);

  if (fecha_inicio) {
    query = query.where('fecha_creacion', '>=', fecha_inicio);
  }
  if (fecha_fin) {
    query = query.where('fecha_creacion', '<=', fecha_fin);
  }

  const datos = await query.orderBy('fecha_creacion', 'desc').limit(Number(limite)).offset(Number(desplazamiento));
  return datos;
}

export async function transicionarTramite(idTramite, accion, destino, comentario, idUsuario) {
  const logger = crearLoggerUsuario(idUsuario);
  return bd.transaction(async (trx) => {
    const userId = parseInt(idUsuario, 10);
    await trx.raw(`SET LOCAL app.user_id = '${userId}'`);

    const tramite = await trx('tramites').where({ id_tramite: idTramite }).first();
    if (!tramite) throw { estado: 404, mensaje: 'Trámite no existe' };

    const etapaOrigen = tramite.etapa_actual;
    const etapaDestino = destino || etapaOrigen;
    const nuevoEstado = accion === 'anular' ? 'Anulado' : accion === 'aprobar' ? 'Aprobado' : tramite.estado;

    const [actualizado] = await trx('tramites')
      .where({ id_tramite: idTramite })
      .update({
        estado: nuevoEstado,
        etapa_actual: etapaDestino,
        responsable_id: idUsuario,
        fecha_actualizacion: trx.raw('NOW()')
      })
      .returning(['id_tramite', 'codigo', 'estado', 'etapa_actual']);

    await trx('tramites_historial').insert({
      id_tramite: idTramite,
      id_usuario: idUsuario,
      etapa_origen: etapaOrigen,
      etapa_destino: etapaDestino,
      accion,
      comentario
    });

    await trx('notificaciones').insert({
      id_usuario: tramite.id_usuario,
      titulo: `Trámite ${tramite.codigo}: ${accion}`,
      mensaje: comentario || `El trámite pasó de ${etapaOrigen} a ${etapaDestino}`
    });

    logger.info({ msg: 'Trámite transicionado', id_tramite: idTramite, accion });
    return actualizado;
  });
}

export async function asignarResponsable(idTramite, idResponsable, idUsuario) {
  return bd.transaction(async (trx) => {
    const userId = parseInt(idUsuario, 10);
    await trx.raw(`SET LOCAL app.user_id = '${userId}'`);
    const [actualizado] = await trx('tramites')
      .where({ id_tramite: idTramite })
      .update({ responsable_id: idResponsable, fecha_actualizacion: trx.raw('NOW()') })
      .returning(['id_tramite', 'responsable_id']);
    if (!actualizado) throw { estado: 404, mensaje: 'Trámite no encontrado' };

    await trx('tramites_historial').insert({
      id_tramite: idTramite,
      id_usuario: idUsuario,
      etapa_origen: null,
      etapa_destino: null,
      accion: 'asignar',
      comentario: `Asignado a usuario ${idResponsable}`
    });

    await trx('notificaciones').insert({
      id_usuario: idResponsable,
      titulo: 'Nuevo trámite asignado',
      mensaje: `Se te ha asignado el trámite ${actualizado.id_tramite}`
    });

    return actualizado;
  });
}

export async function subirDocumento(idTramite, fileMeta, idUsuario) {
  const [doc] = await bd('tramites_documentos').insert({
    id_tramite: idTramite,
    nombre_archivo: fileMeta.originalname,
    tipo_archivo: fileMeta.mimetype,
    ruta_archivo: fileMeta.path,
    id_subido_por: idUsuario
  }).returning('*');

  return doc;
}
