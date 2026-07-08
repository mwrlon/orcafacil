exports.up = function (knex) {
  return knex.schema.createTable('orcamentos', (table) => {
    table.increments('id').primary();
    table
      .integer('usuario_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('usuarios')
      .onDelete('CASCADE');
    table.string('nome_empresa', 150).notNullable();
    table.string('cnpj', 20).nullable();
    table.string('cidade_uf', 100).nullable();
    table.string('cep', 15).nullable();
    table.text('observacoes').nullable();
    table.enu('status', ['pendente', 'aprovado']).notNullable().defaultTo('pendente');
    table.decimal('valor_total', 12, 2).notNullable().defaultTo(0);
    table.timestamp('criado_em').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('orcamentos');
};
