// src/rutas/usuarios.rutas.js
import { Router } from 'express';
import { registrarUsuario, iniciarSesion, obtenerUsuario } from '../controladores/usuarios.controlador.js';
import { validarCuerpo } from '../middlewares/validador.js';
import { esquemaRegistro, esquemaLogin } from '../validadores/usuarios.validador.js';
import autenticacion from '../middlewares/autenticacion.js';

const rutas = Router();

// Registro de usuario
rutas.post('/registro', validarCuerpo(esquemaRegistro), registrarUsuario);

// Inicio de sesión
rutas.post('/login', validarCuerpo(esquemaLogin), iniciarSesion);

// Obtener usuario por ID (solo administrador)
rutas.get('/:id', autenticacion(['Administrador']), obtenerUsuario);

export default rutas;
