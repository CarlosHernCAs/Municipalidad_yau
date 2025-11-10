// src/servicios/usuarios.servicio.js
import bd from '../configuracion/baseDatos.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import registro from '../configuracion/registro.js';

const SALTOS = 10;

// Crear usuario
export async function crearUsuario(datos) {
  const existente = await bd('usuarios').where({ correo: datos.correo }).first();
  if (existente) throw { estado: 400, mensaje: 'El correo ya está registrado' };

  const hash = await bcrypt.hash(datos.contrasena, SALTOS);

  const usuario = await bd.transaction(async (trx) => {
    const [nuevo] = await trx('usuarios')
      .insert({
        nombre_completo: datos.nombre,
        correo: datos.correo,
        contrasena: hash,
        id_rol: await obtenerIdRol(datos.rol_nombre)
      })
      .returning(['id_usuario', 'nombre_completo', 'correo', 'id_rol']);
    return nuevo;
  });

  registro.info({ msg: 'Usuario registrado', id: usuario.id_usuario });
  return usuario;
}

// Iniciar sesión
export async function iniciarSesion({ correo, contrasena }) {
  const usuario = await bd('usuarios')
    .join('roles', 'usuarios.id_rol', 'roles.id_rol')
    .select('usuarios.*', 'roles.nombre_rol as rol_nombre')
    .where({ correo })
    .first();

  if (!usuario) throw { estado: 401, mensaje: 'Credenciales inválidas' };

  const valida = await bcrypt.compare(contrasena, usuario.contrasena);
  if (!valida) throw { estado: 401, mensaje: 'Credenciales inválidas' };
  // Nota: La columna 'activo' no existe en la tabla usuarios actual
  // if (usuario.activo !== undefined && !usuario.activo) throw { estado: 403, mensaje: 'Usuario desactivado' };

  const token = jwt.sign(
    {
      id_usuario: usuario.id_usuario,
      rol_nombre: usuario.rol_nombre,
      correo: usuario.correo
    },
    process.env.JWT_SECRETO,
    { expiresIn: '12h' }
  );

  registro.info({ msg: 'Usuario inició sesión', id: usuario.id_usuario });
  return { token, usuario: limpiarUsuario(usuario) };
}

// Listar usuarios
export async function listarUsuarios(limit = 50, offset = 0) {
  return bd('usuarios')
    .join('roles', 'usuarios.id_rol', 'roles.id_rol')
    .select(
      'usuarios.id_usuario',
      'usuarios.nombre_completo',
      'usuarios.correo',
      'roles.nombre_rol as rol',
      'usuarios.fecha_registro'
    )
    .orderBy('usuarios.id_usuario')
    .limit(Number(limit))
    .offset(Number(offset));
}

// Obtener usuario por ID
export async function obtenerUsuarioPorId(id) {
  const usuario = await bd('usuarios')
    .join('roles', 'usuarios.id_rol', 'roles.id_rol')
    .select(
      'usuarios.id_usuario',
      'usuarios.nombre_completo',
      'usuarios.correo',
      'roles.nombre_rol as rol_nombre'
    )
    .where('usuarios.id_usuario', id)
    .first();

  return usuario || null;
}

// Actualizar usuario
export async function actualizarUsuario(id, cambios) {
  const usuario = await bd('usuarios').where({ id_usuario: id }).first();
  if (!usuario) throw { estado: 404, mensaje: 'Usuario no encontrado' };

  const actualizados = { ...cambios };
  if (cambios.contrasena) {
    actualizados.contrasena = await bcrypt.hash(cambios.contrasena, SALTOS);
  }

  const resultado = await bd.transaction(async (trx) => {
    const userId = parseInt(id, 10);
    await trx.raw(`SET LOCAL app.user_id = '${userId}'`);
    const [fila] = await trx('usuarios')
      .where({ id_usuario: id })
      .update(actualizados)
      .returning(['id_usuario', 'nombre_completo', 'correo']);
    return fila;
  });

  registro.info({ msg: 'Usuario actualizado', id });
  return resultado;
}

// Activar o desactivar usuario
export async function cambiarEstadoUsuario(id, activo = true) {
  const usuario = await bd.transaction(async (trx) => {
    const userId = parseInt(id, 10);
    await trx.raw(`SET LOCAL app.user_id = '${userId}'`);
    const [fila] = await trx('usuarios')
      .where({ id_usuario: id })
      .update({ activo })
      .returning(['id_usuario', 'nombre_completo', 'correo', 'activo']);
    return fila;
  });

  if (!usuario) throw { estado: 404, mensaje: 'Usuario no encontrado' };
  registro.info({ msg: `Usuario ${activo ? 'reactivado' : 'desactivado'}`, id });
  return usuario;
}

// Utilidad: obtener ID de rol
async function obtenerIdRol(nombreRol) {
  const rol = await bd('roles').where({ nombre_rol: nombreRol }).first();
  if (!rol) throw { estado: 400, mensaje: 'Rol no válido' };
  return rol.id_rol;
}

// Utilidad: limpiar objeto usuario
function limpiarUsuario(usuario) {
  const limpio = { ...usuario };
  delete limpio.contrasena;
  return limpio;
}
