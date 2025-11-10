// src/validadores/tramites.validador.js
import Joi from 'joi';

export const esquemaTramite = Joi.object({
  tipo_tramite: Joi.string().required(),
  detalles_adicionales: Joi.object().optional(),
  correo_contacto: Joi.string().email().allow('', null)
});

export const esquemaSolicitudTramite = Joi.object({
  tipo_tramite: Joi.string().required(),
  nombre_completo: Joi.string().required(),
  dni: Joi.string().required(),
  natural_de: Joi.string().allow('', null),
  direccion: Joi.string().allow('', null),
  telefono: Joi.string().allow('', null),
  detalle_solicitud: Joi.string().required(),
  correo_contacto: Joi.string().email().allow('', null),
  adjuntos: Joi.array().items(Joi.string()).optional()
});

export const esquemaTransicionar = Joi.object({
  accion: Joi.string().valid('avanzar','retroceder','anular','aprobar').required(),
  destino: Joi.string().allow('', null),
  comentario: Joi.string().allow('', null)
});

export const esquemaAsignarResponsable = Joi.object({
  id_responsable: Joi.number().integer().required()
});
