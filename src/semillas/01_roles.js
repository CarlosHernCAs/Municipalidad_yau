// src/semillas/01_roles.js
export async function seed(knex) {
  // Verificar si ya existen roles
  const rolesExistentes = await knex('roles').count('* as count').first();

  if (parseInt(rolesExistentes.count) === 0) {
    // Insertar roles del sistema solo si no existen
    await knex('roles').insert([
      { nombre: 'Administrador' },
      { nombre: 'Inspector' },
      { nombre: 'Ciudadano' }
    ]);
    console.log('✅ Roles insertados correctamente');
  } else {
    console.log('ℹ️  Roles ya existen en la base de datos');
  }
}