// src/controladores/usuarios.controlador.js
import * as servicio from '../servicios/usuarios.servicio.js';
import { respuestaExitosa } from '../utilidades/respuestas.js';

// Crear nuevo usuario
export async function registrarUsuario(req, res, siguiente) {
  try {
    const datos = req.datosValidados;
    const nuevoUsuario = await servicio.crearUsuario(datos);
    respuestaExitosa(res, nuevoUsuario, 201);
  } catch (error) {
    siguiente(error);
  }
}

// Iniciar sesión
export async function iniciarSesion(req, res, siguiente) {
  try {
    const datos = req.datosValidados;
    const resultado = await servicio.iniciarSesion(datos);
    respuestaExitosa(res, resultado);
  } catch (error) {
    siguiente(error);
  }
}

// Listar usuarios (solo admin)
export async function listarUsuarios(req, res, siguiente) {
  try {
    const { limite = 50, desplazamiento = 0 } = req.query;
    const usuarios = await servicio.listarUsuarios(limite, desplazamiento);
    respuestaExitosa(res, usuarios);
  } catch (error) {
    siguiente(error);
  }
}
// Obtener usuario por ID
export async function obtenerUsuario(req, res, siguiente) {
  try {
    const id = Number(req.params.id);
    if (!id) throw { estado: 400, mensaje: 'Id inválido' };

    const usuario = await servicio.obtenerUsuarioPorId(id);
    if (!usuario) return res.status(404).json({ exito: false, mensaje: 'Usuario no encontrado' });

    respuestaExitosa(res, usuario);
  } catch (error) {
    siguiente(error);
  }
}

// Actualizar datos de usuario
export async function actualizarUsuario(req, res, siguiente) {
  try {
    const id = Number(req.params.id);
    if (!id) throw { estado: 400, mensaje: 'Id inválido' };

    const cambios = req.datosValidados;
    const actualizado = await servicio.actualizarUsuario(id, cambios);
    respuestaExitosa(res, actualizado);
  } catch (error) {
    siguiente(error);
  }
}

// Desactivar usuario
export async function desactivarUsuario(req, res, siguiente) {
  try {
    const id = Number(req.params.id);
    if (!id) throw { estado: 400, mensaje: 'Id inválido' };

    const usuario = await servicio.cambiarEstadoUsuario(id, false);
    respuestaExitosa(res, usuario);
  } catch (error) {
    siguiente(error);
  }
}

// Reactivar usuario
export async function reactivarUsuario(req, res, siguiente) {
  try {
    const id = Number(req.params.id);
    if (!id) throw { estado: 400, mensaje: 'Id inválido' };

    const usuario = await servicio.cambiarEstadoUsuario(id, true);
    respuestaExitosa(res, usuario);
  } catch (error) {
    siguiente(error);
  }
}

// Obtener perfil del usuario actual
export async function obtenerPerfilActual(req, res, siguiente) {
  try {
    const idUsuario = req.usuario.id_usuario;
    const usuario = await servicio.obtenerUsuarioPorId(idUsuario);
    if (!usuario) return res.status(404).json({ exito: false, mensaje: 'Usuario no encontrado' });
    respuestaExitosa(res, usuario);
  } catch (error) {
    siguiente(error);
  }
}
