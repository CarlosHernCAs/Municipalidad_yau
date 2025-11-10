// src/semillas/02_usuarios.js
import bcrypt from 'bcrypt';

export async function seed(knex) {
  // Obtener los IDs de los roles
  const roles = await knex('roles').select('id_rol', 'nombre');
  const rolesMap = {};
  roles.forEach(rol => {
    rolesMap[rol.nombre] = rol.id_rol;
  });

  // Hash de contraseñas (todas serán "123456" para pruebas)
  const passwordHash = await bcrypt.hash('123456', 10);

  // Lista de usuarios a crear
  const usuarios = [
    {
      nombre: 'Admin Municipal',
      correo: 'admin@municipalidad.gob.pe',
      contrasena: passwordHash,
      id_rol: rolesMap['Administrador'],
      activo: true
    },
    {
      nombre: 'Juan Inspector',
      correo: 'inspector@municipalidad.gob.pe',
      contrasena: passwordHash,
      id_rol: rolesMap['Inspector'],
      activo: true
    },
    {
      nombre: 'María Ciudadana',
      correo: 'maria@email.com',
      contrasena: passwordHash,
      id_rol: rolesMap['Ciudadano'],
      activo: true
    },
    {
      nombre: 'Pedro Comerciante',
      correo: 'pedro@email.com',
      contrasena: passwordHash,
      id_rol: rolesMap['Ciudadano'],
      activo: true
    }
  ];

  // Insertar usuarios solo si no existen
  let insertados = 0;
  for (const usuario of usuarios) {
    const existe = await knex('usuarios').where({ correo: usuario.correo }).first();
    if (!existe) {
      await knex('usuarios').insert(usuario);
      insertados++;
    }
  }

  if (insertados > 0) {
    console.log(`✅ ${insertados} usuario(s) de prueba insertado(s) correctamente`);
    console.log('📧 Credenciales de acceso:');
    console.log('   Admin: admin@municipalidad.gob.pe / 123456');
    console.log('   Inspector: inspector@municipalidad.gob.pe / 123456');
    console.log('   Ciudadano 1: maria@email.com / 123456');
    console.log('   Ciudadano 2: pedro@email.com / 123456');
  } else {
    console.log('ℹ️  Los usuarios ya existen en la base de datos');
  }
}