const express = require('express');
const db = require('../connect');
const autenticar = require('../middleware/auth');

const router = express.Router();

// Todas as rotas de orçamento exigem estar logado
router.use(autenticar);

function arredondar(valor) {
  return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
}

function validarItens(itens) {
  if (!Array.isArray(itens) || itens.length === 0) {
    return 'Adicione pelo menos um produto/serviço ao orçamento.';
  }
  for (const item of itens) {
    if (!item.descricao || String(item.descricao).trim() === '') {
      return 'Todos os itens precisam de uma descrição.';
    }
    const quantidade = Number(item.quantidade);
    const valorUnitario = Number(item.valorUnitario);
    if (!Number.isFinite(quantidade) || quantidade <= 0) {
      return `Quantidade inválida para o item "${item.descricao}".`;
    }
    if (!Number.isFinite(valorUnitario) || valorUnitario < 0) {
      return `Valor unitário inválido para o item "${item.descricao}".`;
    }
  }
  return null;
}

function calcularItens(itens) {
  return itens.map((item) => {
    const quantidade = Number(item.quantidade);
    const valorUnitario = Number(item.valorUnitario);
    const impostosPercentual = Number(item.impostosPercentual) || 0;
    const valor_total = arredondar(quantidade * valorUnitario * (1 + impostosPercentual / 100));
    return {
      codigo: item.codigo ?? null,
      descricao: String(item.descricao).trim(),
      unidade_medida: item.unidadeMedida ?? null,
      quantidade,
      valor_unitario: valorUnitario,
      impostos_percentual: impostosPercentual,
      valor_total
    };
  });
}

async function anexarItens(orcamentos) {
  if (orcamentos.length === 0) return [];
  const ids = orcamentos.map((o) => o.id);
  const itens = await db('orcamento_itens').whereIn('orcamento_id', ids);
  const itensPorOrcamento = new Map();
  for (const item of itens) {
    if (!itensPorOrcamento.has(item.orcamento_id)) itensPorOrcamento.set(item.orcamento_id, []);
    itensPorOrcamento.get(item.orcamento_id).push(item);
  }
  return orcamentos.map((orcamento) => ({
    ...orcamento,
    itens: itensPorOrcamento.get(orcamento.id) || []
  }));
}

// GET /api/orcamentos - lista os orçamentos do usuário logado
router.get('/', async (req, res) => {
  try {
    const orcamentos = await db('orcamentos')
      .where({ usuario_id: req.usuario.id })
      .orderBy('criado_em', 'desc');

    const comItens = await anexarItens(orcamentos);
    return res.json({ orcamentos: comItens });
  } catch (err) {
    console.error('Erro em GET /api/orcamentos:', err);
    return res.status(500).json({ erro: 'Erro interno ao listar orçamentos.' });
  }
});

// GET /api/orcamentos/:id - detalhe de um orçamento do usuário logado
router.get('/:id', async (req, res) => {
  try {
    const orcamento = await db('orcamentos')
      .where({ id: req.params.id, usuario_id: req.usuario.id })
      .first();

    if (!orcamento) {
      return res.status(404).json({ erro: 'Orçamento não encontrado.' });
    }

    const [comItens] = await anexarItens([orcamento]);
    return res.json({ orcamento: comItens });
  } catch (err) {
    console.error('Erro em GET /api/orcamentos/:id:', err);
    return res.status(500).json({ erro: 'Erro interno ao buscar orçamento.' });
  }
});

// POST /api/orcamentos - cria um novo orçamento com seus itens
router.post('/', async (req, res) => {
  const { nomeEmpresa, cnpj, cidadeUf, cep, telefoneCliente, emailCliente, observacoes, itens } =
    req.body || {};

  if (!nomeEmpresa || String(nomeEmpresa).trim() === '') {
    return res.status(400).json({ erro: 'Informe o nome da empresa/cliente.' });
  }

  const erroItens = validarItens(itens);
  if (erroItens) {
    return res.status(400).json({ erro: erroItens });
  }

  const itensCalculados = calcularItens(itens);
  const valorTotal = arredondar(itensCalculados.reduce((soma, item) => soma + item.valor_total, 0));

  try {
    const novoOrcamento = await db.transaction(async (trx) => {
      const [id] = await trx('orcamentos').insert({
        usuario_id: req.usuario.id,
        nome_empresa: String(nomeEmpresa).trim(),
        cnpj: cnpj || null,
        cidade_uf: cidadeUf || null,
        cep: cep || null,
        telefone_cliente: telefoneCliente || null,
        email_cliente: emailCliente || null,
        observacoes: observacoes || null,
        status: 'pendente',
        valor_total: valorTotal
      });

      await trx('orcamento_itens').insert(
        itensCalculados.map((item) => ({ ...item, orcamento_id: id }))
      );

      return trx('orcamentos').where({ id }).first();
    });

    const [comItens] = await anexarItens([novoOrcamento]);
    return res.status(201).json({ orcamento: comItens });
  } catch (err) {
    console.error('Erro em POST /api/orcamentos:', err);
    return res.status(500).json({ erro: 'Erro interno ao criar orçamento.' });
  }
});

// PATCH /api/orcamentos/:id/status - atualiza o status (pendente/aprovado)
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body || {};
  if (!['pendente', 'aprovado'].includes(status)) {
    return res.status(400).json({ erro: "Status deve ser 'pendente' ou 'aprovado'." });
  }

  try {
    const atualizados = await db('orcamentos')
      .where({ id: req.params.id, usuario_id: req.usuario.id })
      .update({ status });

    if (atualizados === 0) {
      return res.status(404).json({ erro: 'Orçamento não encontrado.' });
    }

    const orcamento = await db('orcamentos').where({ id: req.params.id }).first();
    const [comItens] = await anexarItens([orcamento]);
    return res.json({ orcamento: comItens });
  } catch (err) {
    console.error('Erro em PATCH /api/orcamentos/:id/status:', err);
    return res.status(500).json({ erro: 'Erro interno ao atualizar status.' });
  }
});

// DELETE /api/orcamentos/:id - remove um orçamento (e seus itens, via cascade)
router.delete('/:id', async (req, res) => {
  try {
    const removidos = await db('orcamentos')
      .where({ id: req.params.id, usuario_id: req.usuario.id })
      .del();

    if (removidos === 0) {
      return res.status(404).json({ erro: 'Orçamento não encontrado.' });
    }

    return res.status(204).send();
  } catch (err) {
    console.error('Erro em DELETE /api/orcamentos/:id:', err);
    return res.status(500).json({ erro: 'Erro interno ao remover orçamento.' });
  }
});

module.exports = router;
