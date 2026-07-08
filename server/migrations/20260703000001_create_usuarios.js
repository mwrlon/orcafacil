exports.up = function (knex) {
  return knex.schema.createTable('usuarios', (table) => {
    table.increments('id').primary();
    table.string('nome', 150).notNullable();
    table.string('usuario', 100).notNullable().unique();
    table.string('email', 150).notNullable().unique();
    table.string('senha_hash', 255).notNullable();
    table.string('cpf_cnpj', 20).notNullable();
    table.string('telefone', 20).notNullable();
    table.string('area_atuacao', 50).notNullable();
    table.timestamp('criado_em').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('usuarios');
};
