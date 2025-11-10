import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { documentacionScalar } from './configuracion/scalar.js';
import rutas from './rutas/index.rutas.js';
import manejadorErrores from './middlewares/manejadorErrores.js';
import { attachLogger } from './configuracion/registro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// Middlewares de seguridad y configuración básica
// Configurar Helmet para permitir que Scalar funcione
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'", "https://cdn.jsdelivr.net"],
      connectSrc: ["'self'"]
    }
  },
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // límite de 100 requests por ventana
}));

// Logger
app.use(attachLogger);

// Parser JSON
app.use(express.json());

// Servir openapi.json ANTES de middlewares que bloqueen (auth/error)
app.get('/openapi.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.sendFile(path.join(__dirname, '../openapi.json'));
});

// Rutas de API
app.use('/api', rutas);

// Ruta para la documentación con Scalar
app.use('/docs', documentacionScalar);

// Middleware de errores (debe ir al final)
app.use(manejadorErrores);

export default app;
