// knexfile.cjs
require('dotenv').config();

module.exports = {
  development: {
    client: 'pg',
    connection: {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'municipal_app',
      password: process.env.DB_PASS || '102701Cubo',
      database: process.env.DB_NAME || 'municipalidad_yau',
      port: process.env.DB_PORT || 5432
    },
    migrations: {
      directory: './migraciones'
    },
    seeds: {
      directory: './src/semillas'
    }
  }
};
