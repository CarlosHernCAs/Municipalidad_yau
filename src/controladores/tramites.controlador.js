// src/controladores/tramites.controlador.js
import * as servicio from '../servicios/tramites.servicio.js';
import { respuestaExitosa } from '../utilidades/respuestas.js';

export async function crearTramiteController(req, res, next) {
  try {
    const datos = req.datosValidados || req.body;
    const idUsuario = req.usuario.id_usuario;
    const tramite = await servicio.crearTramite(datos, idUsuario);
    respuestaExitosa(res, tramite, 201);
  } catch (err) { next(err); }
}

export async function registrarSolicitudController(req, res, next) {
  try {
    const datos = req.datosValidados || req.body;
    const idUsuario = req.usuario.id_usuario;
    const tramite = await servicio.crearTramite(datos, idUsuario);
    respuestaExitosa(res, tramite, 201);
  } catch (err) { next(err); }
}

export async function obtenerTramiteController(req, res, next) {
  try {
    const id = Number(req.params.id);
    const resultado = await servicio.obtenerTramite(id);
    if (!resultado) return res.status(404).json({ exito: false, mensaje: 'Trámite no encontrado' });
    respuestaExitosa(res, resultado);
  } catch (err) { next(err); }
}

export async function listarMisTramitesController(req, res, next) {
  try {
    const idUsuario = req.usuario.id_usuario;
    const { limite, desplazamiento, offset, estado, tipo_tramite, etapa_actual } = req.query;
    const datos = await servicio.listarTramitesPorUsuario(idUsuario, { 
      limite, 
      desplazamiento: desplazamiento || offset, 
      estado, 
      tipo_tramite, 
      etapa_actual 
    });
    respuestaExitosa(res, datos);
  } catch (err) { next(err); }
}

export async function listarTodosTramitesController(req, res, next) {
  try {
    const {
      limite,
      desplazamiento,
      offset,
      estado,
      tipo_tramite,
      etapa_actual,
      codigo,
      fecha_inicio,
      fecha_fin,
      id_usuario
    } = req.query;

    const datos = await servicio.listarTodosTramites({
      limite,
      desplazamiento: desplazamiento || offset,
      estado,
      tipo_tramite,
      etapa_actual,
      codigo,
      fecha_inicio,
      fecha_fin,
      id_usuario
    });

    respuestaExitosa(res, datos);
  } catch (err) { next(err); }
}

export async function transicionarTramiteController(req, res, next) {
  try {
    const idTramite = Number(req.params.id);
    const { accion, destino, comentario } = req.datosValidados || req.body;
    const idUsuario = req.usuario.id_usuario;
    const resultado = await servicio.transicionarTramite(idTramite, accion, destino, comentario, idUsuario);
    respuestaExitosa(res, resultado);
  } catch (err) { next(err); }
}

export async function asignarResponsableController(req, res, next) {
  try {
    const idTramite = Number(req.params.id);
    const { id_responsable } = req.datosValidados || req.body;
    const idUsuario = req.usuario.id_usuario;
    const resultado = await servicio.asignarResponsable(idTramite, id_responsable, idUsuario);
    respuestaExitosa(res, resultado);
  } catch (err) { next(err); }
}

export async function subirDocumentoController(req, res, next) {
  try {
    const idTramite = Number(req.params.id);
    const file = req.file;
    if (!file) return res.status(400).json({ exito: false, mensaje: 'Archivo faltante' });
    const idUsuario = req.usuario.id_usuario;
    const doc = await servicio.subirDocumento(idTramite, file, idUsuario);
    respuestaExitosa(res, doc, 201);
  } catch (err) { next(err); }
}

export async function obtenerTramitePorCodigo(req, res, next) {
  try {
    const codigo = req.params.codigo;
    const resultado = await servicio.obtenerTramitePorCodigo(codigo);
    if (!resultado) return res.status(404).json({ exito: false, mensaje: 'Trámite no encontrado' });
    respuestaExitosa(res, resultado);
  } catch (err) { next(err); }
}
