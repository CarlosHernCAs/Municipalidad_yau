// src/rutas/tramites.rutas.js
import express from 'express';
import autenticacion from '../middlewares/autenticacion.js';
import { validarCuerpo } from '../middlewares/validador.js';
import { esquemaTramite, esquemaTransicionar, esquemaAsignarResponsable, esquemaSolicitudTramite } from '../validadores/tramites.validador.js';
import { uploadSingle } from '../middlewares/multer.js';
import {
  crearTramiteController,
  listarMisTramitesController,
  listarTodosTramitesController,
  obtenerTramiteController,
  transicionarTramiteController,
  asignarResponsableController,
  subirDocumentoController,
  registrarSolicitudController
} from '../controladores/tramites.controlador.js';

const r = express.Router();

// Crear trámite (solo Ciudadano)
r.post('/', autenticacion(['Ciudadano']), validarCuerpo(esquemaTramite), crearTramiteController);

// Listar mis trámites (cualquier usuario autenticado)
r.get('/mis-tramites', autenticacion(), listarMisTramitesController);

// Listar todos los trámites (admin/inspectores)
r.get('/', autenticacion(['Administrador', 'Inspector']), listarTodosTramitesController);

// Obtener detalle de un trámite (cualquier usuario autenticado)
r.get('/:id', autenticacion(), obtenerTramiteController);

// Transicionar trámite (Inspector/Administrador)
r.post('/:id/transicionar', autenticacion(['Inspector', 'Administrador']), validarCuerpo(esquemaTransicionar), transicionarTramiteController);

// Asignar responsable (Inspector/Administrador)
r.post('/:id/asignar', autenticacion(['Inspector', 'Administrador']), validarCuerpo(esquemaAsignarResponsable), asignarResponsableController);

// Subir documento a un trámite (cualquier usuario autenticado)
r.post('/:id/documentos', autenticacion(), uploadSingle, subirDocumentoController);

// Registrar solicitud de trámite (Ciudadano)
r.post('/solicitud', autenticacion(['Ciudadano']), validarCuerpo(esquemaSolicitudTramite), registrarSolicitudController);

export default r;

