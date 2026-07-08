exports.up = function (knex) {
  return knex.schema.alterTable('orcamentos', (table) => {
    table.string('telefone_cliente', 20).nullable();
    table.string('email_cliente', 150).nullable();
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable('orcamentos', (table) => {
    table.dropColumn('telefone_cliente');
    table.dropColumn('email_cliente');
  });
};
