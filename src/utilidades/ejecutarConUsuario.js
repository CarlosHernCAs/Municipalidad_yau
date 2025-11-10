import bd from '../configuracion/baseDatos.js';

/**
 * ejecutarConUsuario(idUsuario, callback)
 * Envuelve la callback en una transacción y setea app.user_id (para triggers)
 * callback recibe el trx (knex transaction) y debe devolver la promesa del trabajo.
 */
export async function ejecutarConUsuario(idUsuario, callback) {
  return bd.transaction(async (trx) => {
    // Validar que idUsuario sea un número entero para evitar SQL injection
    const userId = parseInt(idUsuario, 10);
    if (isNaN(userId)) {
      throw new Error('ID de usuario inválido');
    }
    await trx.raw(`SET LOCAL app.user_id = '${userId}'`);
    return callback(trx);
  });
}
