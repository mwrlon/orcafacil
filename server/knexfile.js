const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '.env') });

/**
 * Configuração do Knex usada pela CLI de migrations.
 * Rode a partir da raiz do projeto com:
 *   npx knex --knexfile server/knexfile.js migrate:latest
 * (ou use "npm run migrate", que já aponta para este arquivo)
 */
module.exports = {
  development: {
    client: 'mysql2',
    connection: {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE
    },
    migrations: {
      directory: path.join(__dirname, 'migrations'),
      tableName: 'knex_migrations'
    }
  }
};
