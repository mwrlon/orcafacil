exports.up = function (knex) {
  return knex.schema.createTable('orcamento_itens', (table) => {
    table.increments('id').primary();
    table
      .integer('orcamento_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('orcamentos')
      .onDelete('CASCADE');
    table.string('codigo', 30).nullable();
    table.string('descricao', 200).notNullable();
    table.string('unidade_medida', 20).nullable();
    table.decimal('quantidade', 10, 2).notNullable().defaultTo(1);
    table.decimal('valor_unitario', 12, 2).notNullable().defaultTo(0);
    table.decimal('impostos_percentual', 5, 2).notNullable().defaultTo(0);
    table.decimal('valor_total', 12, 2).notNullable().defaultTo(0);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('orcamento_itens');
};
