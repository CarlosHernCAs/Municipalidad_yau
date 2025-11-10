// src/servidor.js
import app from './aplicacion.js';
import { entorno } from './configuracion/entorno.js';

// Arranque del servidor
app.listen(entorno.puerto, () => {
  console.log(`✅ Servidor ejecutándose en puerto ${entorno.puerto}`);
});
