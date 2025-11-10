// src/configuracion/scalar.js
import { apiReference } from '@scalar/express-api-reference';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Leer el archivo openapi.json directamente
const openapiPath = path.join(__dirname, '../../openapi.json');
const openapiContent = JSON.parse(fs.readFileSync(openapiPath, 'utf-8'));

export const documentacionScalar = apiReference({
  spec: {
    content: openapiContent
  },
  theme: 'purple',
  layout: 'modern',
  meta: {
    title: 'API Municipalidad - Documentación',
    description: 'Documentación completa del backend de la Municipalidad'
  },
  withDefaultFonts: true
});
