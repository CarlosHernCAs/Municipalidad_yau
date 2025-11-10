// src/rutas/index.rutas.js
import { Router } from 'express';
import rutasPublicas from './publico.rutas.js';
import rutasUsuarios from './usuarios.rutas.js';
import rutasLicencias from './licencias.rutas.js';
import rutasInspecciones from './inspecciones.rutas.js';
import rutasDocumentos from './documentos.rutas.js';
import rutasNotificaciones from './notificaciones.rutas.js';
import rutasHistorial from './historial.rutas.js';
import rutasPredicciones from './predicciones.rutas.js';
import rutasContribuciones from './contribuciones.rutas.js';
import rutasTramites from './tramites.rutas.js';
import rutasEstadisticas from './estadisticas.rutas.js';

const enrutador = Router();

enrutador.use('/publico', rutasPublicas);
enrutador.use('/usuarios', rutasUsuarios);
enrutador.use('/licencias', rutasLicencias);
enrutador.use('/inspecciones', rutasInspecciones);
enrutador.use('/documentos', rutasDocumentos);
enrutador.use('/notificaciones', rutasNotificaciones);
enrutador.use('/historial', rutasHistorial);
enrutador.use('/predicciones', rutasPredicciones);
enrutador.use('/contribuciones', rutasContribuciones);
enrutador.use('/tramites', rutasTramites);
enrutador.use('/estadisticas', rutasEstadisticas);

export default enrutador;


