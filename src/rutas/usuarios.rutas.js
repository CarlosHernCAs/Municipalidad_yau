// src/rutas/usuarios.rutas.js
import { Router } from 'express';
import {
  registrarUsuario,
  iniciarSesion,
  obtenerUsuario,
  listarUsuarios,
  actualizarUsuario,
  desactivarUsuario,
  reactivarUsuario,
  obtenerPerfilActual
} from '../controladores/usuarios.controlador.js';
import { validarCuerpo } from '../middlewares/validador.js';
import { esquemaRegistro, esquemaLogin } from '../validadores/usuarios.validador.js';
import autenticacion from '../middlewares/autenticacion.js';

const rutas = Router();

// Registro de usuario
rutas.post('/registro', validarCuerpo(esquemaRegistro), registrarUsuario);

// Inicio de sesión
rutas.post('/login', validarCuerpo(esquemaLogin), iniciarSesion);

// Obtener perfil del usuario autenticado
rutas.get('/me', autenticacion(), obtenerPerfilActual);

// Listar todos los usuarios (solo admin)
rutas.get('/', autenticacion(['Administrador']), listarUsuarios);

// Obtener usuario por ID (solo admin)
rutas.get('/:id', autenticacion(['Administrador']), obtenerUsuario);

// Actualizar usuario (solo admin)
rutas.put('/:id', autenticacion(['Administrador']), actualizarUsuario);

// Desactivar usuario (solo admin)
rutas.post('/:id/desactivar', autenticacion(['Administrador']), desactivarUsuario);

// Reactivar usuario (solo admin)
rutas.post('/:id/reactivar', autenticacion(['Administrador']), reactivarUsuario);

export default rutas;
