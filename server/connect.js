const path = require('path');

// Carrega o .env explicitamente a partir da pasta /server, independente de
// qual seja o diretório em que o comando "node" foi executado (process.cwd()).
// Sem o "path" abaixo, rodar "node server/app.js" a partir da raiz do projeto
// fazia o dotenv procurar um .env na raiz (que não existe) e todas as
// variáveis de conexão ficavam undefined.
require('dotenv').config({ path: path.join(__dirname, '.env') });

const knex = require('knex');

const db = knex({
    client: 'mysql2',
    connection: {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE
    },
    pool: { min: 0, max: 10 }
});

module.exports = db;
