import bd from '../configuracion/baseDatos.js';
import registro from '../configuracion/registro.js';
import { transicionarTramite } from './tramites.servicio.js';

export async function crearInspeccion(datos, idUsuarioCreador = null) {
  // validaciones de negocio simples
  const licencia = await bd('licencias').where({ id_licencia: datos.id_licencia }).first();
  if (!licencia) throw { estado: 400, mensaje: 'Licencia no encontrada' };

  const nuevo = await bd.transaction(async (trx) => {
    if (idUsuarioCreador) {
      const userId = parseInt(idUsuarioCreador, 10);
      await trx.raw(`SET LOCAL app.user_id = '${userId}'`);
    }
    const [ins] = await trx('inspecciones')
      .insert({
        id_licencia: datos.id_licencia,
        id_inspector: datos.id_inspector,
        fecha_inspeccion: datos.fecha_inspeccion,
        observaciones: datos.observaciones || null
      })
      .returning('*');
    return ins;
  });

  registro.info({ msg: 'Inspección creada', id: nuevo.id_inspeccion });
  
  // Si la licencia tiene un trámite asociado, transicionar a "En Inspección"
  if (licencia.id_tramite) {
    try {
      await transicionarTramite(
        licencia.id_tramite,
        'asignar',
        'En Inspección',
        `Inspección programada para ${datos.fecha_inspeccion}`,
        idUsuarioCreador || datos.id_inspector
      );
    } catch (error) {
      registro.warn({ msg: 'Error al transicionar trámite al crear inspección', error: error.message });
    }
  }

  return nuevo;
}

export async function listarInspecciones(limit = 50, offset = 0) {
  return bd('inspecciones')
    .select('id_inspeccion','id_licencia','id_inspector','fecha_inspeccion','estado','observaciones','fecha_registro')
    .orderBy('fecha_inspeccion','desc')
    .limit(Number(limit) || 50)
    .offset(Number(offset) || 0);
}

export async function obtenerInspeccionPorId(id) {
  return bd('inspecciones').where({ id_inspeccion: id }).first();
}

export async function actualizarInspeccion(id, cambios, idUsuario = null) {
  const inspeccionAnterior = await bd('inspecciones').where({ id_inspeccion: id }).first();
  if (!inspeccionAnterior) throw { estado: 404, mensaje: 'Inspección no encontrada' };

  const actualizada = await bd.transaction(async (trx) => {
    if (idUsuario) {
      const userId = parseInt(idUsuario, 10);
      await trx.raw(`SET LOCAL app.user_id = '${userId}'`);
    }
    const [resultado] = await trx('inspecciones')
      .where({ id_inspeccion: id })
      .update({ ...cambios })
      .returning('*');
    return resultado;
  });

  // Si se aprobó la inspección, transicionar el trámite asociado
  if (cambios.estado === 'Aprobada' && inspeccionAnterior.estado !== 'Aprobada') {
    const licencia = await bd('licencias').where({ id_licencia: inspeccionAnterior.id_licencia }).first();
    if (licencia && licencia.id_tramite) {
      try {
        await transicionarTramite(
          licencia.id_tramite,
          'aprobar',
          'Inspección Aprobada',
          `Inspección ${id} aprobada exitosamente`,
          idUsuario || inspeccionAnterior.id_inspector
        );
      } catch (error) {
        registro.warn({ msg: 'Error al transicionar trámite al aprobar inspección', error: error.message });
      }
    }
  }

  return actualizada;
}