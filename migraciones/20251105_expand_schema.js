// migraciones/20251105_expand_schema.js
export async function up(knex) {
  // ==============================
  // TABLA: inspecciones
  // ==============================
  await knex.schema.createTable('inspecciones', (t) => {
    t.increments('id_inspeccion').primary();
    t.integer('id_licencia').unsigned().notNullable()
      .references('id_licencia').inTable('licencias').onDelete('CASCADE');
    t.integer('id_inspector').unsigned().notNullable()
      .references('id_usuario').inTable('usuarios').onDelete('RESTRICT');
    t.date('fecha_inspeccion').notNullable();
    t.string('estado', 30).defaultTo('Pendiente'); // Pendiente, Aprobada, Observada
    t.text('observaciones');
    t.timestamp('fecha_registro').defaultTo(knex.fn.now());
  });

  // ==============================
  // TABLA: documentos
  // ==============================
  await knex.schema.createTable('documentos', (t) => {
    t.increments('id_documento').primary();
    t.integer('id_licencia').unsigned()
      .references('id_licencia').inTable('licencias').onDelete('CASCADE');
    t.integer('id_inspeccion').unsigned()
      .references('id_inspeccion').inTable('inspecciones').onDelete('CASCADE');
    t.string('nombre_archivo', 200).notNullable();
    t.string('tipo_archivo', 50).notNullable(); // PDF, Imagen, etc.
    t.string('ruta_archivo', 300).notNullable();
    t.timestamp('fecha_subida').defaultTo(knex.fn.now());
  });

  // ==============================
  // TABLA: notificaciones
  // ==============================
  await knex.schema.createTable('notificaciones', (t) => {
    t.increments('id_notificacion').primary();
    t.integer('id_usuario').unsigned()
      .references('id_usuario').inTable('usuarios').onDelete('CASCADE');
    t.string('titulo', 120).notNullable();
    t.text('mensaje').notNullable();
    t.boolean('leido').defaultTo(false);
    t.timestamp('fecha_envio').defaultTo(knex.fn.now());
  });

  // ==============================
  // TABLA: historial_estados
  // ==============================
  await knex.schema.createTable('historial_estados', (t) => {
    t.increments('id_historial').primary();
    t.integer('id_licencia').unsigned()
      .references('id_licencia').inTable('licencias').onDelete('CASCADE');
    t.string('estado_anterior', 30);
    t.string('estado_nuevo', 30).notNullable();
    t.integer('id_usuario').unsigned()
      .references('id_usuario').inTable('usuarios').onDelete('SET NULL');
    t.timestamp('fecha_cambio').defaultTo(knex.fn.now());
    t.text('motivo_cambio');
  });

  // ==============================
  // TABLA: predicciones_ml
  // ==============================
  await knex.schema.createTable('predicciones_ml', (t) => {
    t.increments('id_prediccion').primary();
    t.integer('id_licencia').unsigned()
      .references('id_licencia').inTable('licencias').onDelete('CASCADE');
    t.string('modelo_usado', 100).notNullable();
    t.decimal('probabilidad_riesgo', 5, 2).notNullable();
    t.string('clasificacion', 50).notNullable(); // “Bajo”, “Medio”, “Alto”
    t.jsonb('parametros_entrada').notNullable();
    t.timestamp('fecha_prediccion').defaultTo(knex.fn.now());
  });

  // ==============================
  // TABLA: contribuciones
  // ==============================
  await knex.schema.createTable('contribuciones', (t) => {
    t.increments('id_contribucion').primary();
    t.integer('id_usuario').unsigned()
      .references('id_usuario').inTable('usuarios').onDelete('CASCADE');
    t.string('titulo', 150).notNullable();
    t.text('descripcion').notNullable();
    t.string('categoria', 80).notNullable(); // sugerencia, queja, mejora
    t.timestamp('fecha_envio').defaultTo(knex.fn.now());
    t.boolean('atendido').defaultTo(false);
  });

  // ==============================
  // TABLA: system_logs
  // ==============================
  await knex.schema.createTable('system_logs', (t) => {
    t.increments('id_log').primary();
    t.integer('id_usuario').unsigned()
      .references('id_usuario').inTable('usuarios').onDelete('SET NULL');
    t.string('accion', 150).notNullable();
    t.text('descripcion');
    t.string('ip_origen', 45);
    t.timestamp('fecha_log').defaultTo(knex.fn.now());
  });
}

export async function down(knex) {
  await knex.schema
    .dropTableIfExists('system_logs')
    .dropTableIfExists('contribuciones')
    .dropTableIfExists('predicciones_ml')
    .dropTableIfExists('historial_estados')
    .dropTableIfExists('notificaciones')
    .dropTableIfExists('documentos')
    .dropTableIfExists('inspecciones');
}
