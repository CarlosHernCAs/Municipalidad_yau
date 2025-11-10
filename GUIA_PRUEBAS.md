# 🧪 Guía de Pruebas del Backend

## Scripts de Prueba Disponibles

### 1. Prueba de Login
Prueba rápida del sistema de autenticación con los 3 roles:

```bash
npm run test:login
```

**Qué prueba:**
- Login de Administrador
- Login de Inspector
- Login de Ciudadano

---

### 2. Prueba Completa del Backend
Script exhaustivo que prueba todos los endpoints principales:

```bash
npm run test:completo
```

**Qué prueba:**

#### 🔐 Autenticación
- ✅ Login con 3 roles diferentes
- ✅ Registro de nuevo usuario

#### 📋 Licencias
- ✅ Crear licencia (Ciudadano)
- ✅ Listar licencias (Inspector)
- ✅ Obtener licencia por ID
- ✅ Actualizar licencia (Inspector)

#### 📄 Trámites
- ✅ Crear trámite (Ciudadano)
- ✅ Listar mis trámites
- ✅ Listar todos los trámites (Inspector)
- ✅ Obtener trámite por ID
- ✅ Asignar responsable (Inspector)

#### 🔍 Inspecciones
- ✅ Crear inspección (Inspector)
- ✅ Listar inspecciones
- ✅ Actualizar inspección

#### 💡 Contribuciones
- ✅ Crear contribución (Ciudadano)
- ✅ Listar contribuciones (Admin)

#### 🔒 Pruebas de Permisos
- ✅ Ciudadano intentando listar todas las licencias (debe fallar)
- ✅ Ciudadano intentando crear inspección (debe fallar)
- ✅ Inspector intentando listar contribuciones (debe fallar)

---

## Requisitos Previos

1. **Servidor corriendo:**
   ```bash
   npm run dev
   ```

2. **Base de datos configurada** con usuarios de prueba:
   - admin@municipalidad.gob.pe / 123456
   - inspector@municipalidad.gob.pe / 123456
   - maria@email.com / 123456

---

## Interpretación de Resultados

### Símbolos
- ✅ Verde: Prueba exitosa
- ❌ Rojo: Prueba fallida
- ⚠️ Amarillo: Advertencia o resultado inesperado

### Ejemplo de Salida Exitosa

```
================================================================================
📦 PRUEBAS DE AUTENTICACIÓN
================================================================================
✅ Login Administrador: OK
    Usuario: Admin Municipal
✅ Login Inspector: OK
    Usuario: Juan Inspector
✅ Login Ciudadano: OK
    Usuario: María Ciudadana
✅ Registro de nuevo usuario: OK
    ID: 5

================================================================================
📦 PRUEBAS DE LICENCIAS
================================================================================
✅ Crear licencia (Ciudadano): OK
    ID: 1 | Código: LIC-20251109-0001
✅ Listar licencias (Inspector): OK
    Total: 1 licencias
✅ Obtener licencia por ID: OK
    Tipo: Restaurante | Estado: En revisión
✅ Actualizar licencia (Inspector): OK
    Nuevo estado: Aprobada
```

---

## Resumen Final

Al terminar, el script mostrará:

```
📊 ESTADÍSTICAS:
   Tokens obtenidos: 3/3
   Licencias creadas: ✅
   Trámites creados: ✅
   Inspecciones creadas: ✅

🔑 TOKENS DE SESIÓN:
   Administrador: eyJhbGciOiJIUzI1NiIsInR5cCI6...
   Inspector: eyJhbGciOiJIUzI1NiIsInR5cCI6...
   Ciudadano: eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

---

## Solución de Problemas

### Error: ECONNREFUSED
```
❌ ERROR CRÍTICO: connect ECONNREFUSED 127.0.0.1:4000
⚠️  El servidor no está corriendo. Ejecuta: npm run dev
```

**Solución:** Inicia el servidor en otra terminal:
```bash
npm run dev
```

---

### Error 401: Unauthorized
```
❌ Login Administrador: FALLÓ
    Error: Credenciales inválidas
```

**Solución:** Verifica que la base de datos tenga los usuarios de prueba. Ejecuta:
```bash
node revisar-y-reparar.js
```

---

### Error 403: Forbidden
Esto es **esperado** en las pruebas de permisos. Indica que el sistema de control de acceso funciona correctamente.

---

## Personalización

Puedes editar [test-completo.js](test-completo.js) para:

- Cambiar el `BASE_URL` si tu servidor corre en otro puerto
- Agregar más pruebas específicas
- Modificar los datos de prueba
- Ajustar los tiempos de espera

Ejemplo:
```javascript
const BASE_URL = 'http://localhost:3000/api'; // Cambiar puerto
```

---

## Próximos Pasos

Después de ejecutar las pruebas, puedes:

1. **Ver los datos creados** en la base de datos
2. **Usar los tokens** para probar endpoints manualmente con Postman/Thunder Client
3. **Agregar más pruebas** según tus necesidades

---

## Scripts Auxiliares

Otros scripts útiles disponibles:

```bash
# Revisar estado de la base de datos
node revisar-y-reparar.js

# Generar hash de contraseña
node generar-hash.js
```

---

¡Listo! Ahora puedes probar todo el backend con un solo comando. 🚀
