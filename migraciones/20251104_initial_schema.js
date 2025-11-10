export async function up(knex) {
  await knex.schema
    .createTable('roles', (t) => {
      t.increments('id_rol').primary();
      t.enu('nombre_rol', ['Administrador','Inspector','Ciudadano']).notNullable().unique();
    })
    .createTable('usuarios', (t) => {
      t.increments('id_usuario').primary();
      t.string('nombre_completo',120).notNullable();
      t.string('dni',8).unique();
      t.string('correo',100).notNullable().unique();
      t.string('contrasena',255).notNullable();
      t.string('telefono',20);
      t.string('direccion',200);
      t.integer('id_rol').unsigned().notNullable().references('id_rol').inTable('roles').onDelete('RESTRICT');
      t.timestamp('fecha_registro').defaultTo(knex.fn.now());
    })
    .createTable('licencias', (t) => {
      t.increments('id_licencia').primary();
      t.string('codigo_tramite',40).notNullable().unique();
      t.string('tipo_negocio',100).notNullable();
      t.decimal('area_m2',10,2).notNullable();
      t.string('distrito',80);
      t.string('zona',50);
      t.smallint('complejidad').notNullable();
      t.string('estado',50).notNullable().defaultTo('En revisión');
      t.enu('prioridad', ['Alta','Media','Baja']).defaultTo('Media');
      t.boolean('documentacion_completa').defaultTo(false);
      t.decimal('tiempo_estimado',6,2);
      t.date('fecha_inicio').defaultTo(knex.fn.now());
      t.date('fecha_fin');
      t.integer('id_usuario').unsigned().notNullable().references('id_usuario').inTable('usuarios').onDelete('RESTRICT');
    })
    .createTable('documentos', (t) => {
      t.increments('id_documento').primary();
      t.string('nombre_doc',150).notNullable();
      t.string('url_archivo',300);
      t.string('tipo',80);
      t.timestamp('fecha_subida').defaultTo(knex.fn.now());
      t.integer('id_licencia').unsigned().notNullable().references('id_licencia').inTable('licencias').onDelete('CASCADE');
    })
    .createTable('inspecciones', (t) => {
      t.increments('id_inspeccion').primary();
      t.date('fecha_programada').notNullable();
      t.date('fecha_realizacion');
      t.enu('resultado', ['Aprobado','Observado','Rechazado']).defaultTo('Observado');
      t.text('observaciones');
      t.integer('id_inspector').unsigned().references('id_usuario').inTable('usuarios').onDelete('SET NULL');
      t.integer('id_licencia').unsigned().notNullable().references('id_licencia').inTable('licencias').onDelete('CASCADE');
    })
    .createTable('notificaciones', (t) => {
      t.increments('id_notificacion').primary();
      t.integer('id_licencia').unsigned().notNullable().references('id_licencia').inTable('licencias').onDelete('CASCADE');
      t.enu('tipo', ['Email','SMS','Web']).defaultTo('Email');
      t.text('mensaje');
      t.timestamp('fecha_envio').defaultTo(knex.fn.now());
      t.boolean('leido').defaultTo(false);
    })
    .createTable('historial_estados', (t) => {
      t.increments('id_historial').primary();
      t.integer('id_licencia').unsigned().notNullable().references('id_licencia').inTable('licencias').onDelete('CASCADE');
      t.string('estado_anterior',50);
      t.string('estado_nuevo',50);
      t.integer('usuario_responsable').unsigned().references('id_usuario').inTable('usuarios').onDelete('SET NULL');
      t.timestamp('fecha_cambio').defaultTo(knex.fn.now());
    })
    .createTable('predicciones_ml', (t) => {
      t.increments('id_prediccion').primary();
      t.integer('id_licencia').unsigned().notNullable().references('id_licencia').inTable('licencias').onDelete('CASCADE');
      t.string('modelo_usado',150);
      t.enu('tipo_prediccion', ['Tiempo','Documentacion','Prioridad','Anomalia']);
      t.string('valor_predicho',200);
      t.decimal('probabilidad',8,6);
      t.timestamp('fecha_prediccion').defaultTo(knex.fn.now());
    })
    .createTable('logs_sistema', (t) => {
      t.increments('id_log').primary();
      t.enu('nivel', ['INFO','WARN','ERROR']).defaultTo('INFO');
      t.text('mensaje');
      t.string('origen',120);
      t.timestamp('fecha_log').defaultTo(knex.fn.now());
    });

  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_licencias_estado ON licencias (estado)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_licencias_fecha_inicio ON licencias (fecha_inicio)');
}

export async function down(knex) {
  await knex.schema
    .dropTableIfExists('logs_sistema')
    .dropTableIfExists('predicciones_ml')
    .dropTableIfExists('historial_estados')
    .dropTableIfExists('notificaciones')
    .dropTableIfExists('inspecciones')
    .dropTableIfExists('documentos')
    .dropTableIfExists('licencias')
    .dropTableIfExists('usuarios')
    .dropTableIfExists('roles');
}
