// scriptorcamentos.js
// Lógica da página "Meus Orçamentos": exige login, lista os orçamentos do
// usuário vindos da API, controla o fluxo dos 3 modais de criação de uma
// nova cotação (itens -> dados do cliente -> observações) com cálculo de
// total automático, e gera o PDF de cada orçamento.

// Bloqueia o acesso a quem não está logado.
exigirLogin();

const { jsPDF } = window.jspdf;

// ---------------------------------------------------------------------
// Utilidades de formatação
// ---------------------------------------------------------------------

function formatarMoeda(valor) {
  const numero = Number(valor) || 0;
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// ---------------------------------------------------------------------
// Tabela de itens (dentro do modal 1)
// ---------------------------------------------------------------------

function linhaTemplate() {
  const tr = document.createElement('tr');
  tr.className = 'border-t border-gray-700';
  tr.innerHTML = `
        <td class="p-2">
          <input type="text" data-campo="codigo" placeholder="Código"
            class="w-full bg-[var(--bg-input)] p-2 rounded-lg outline-none border border-transparent focus:border-[var(--cor-marca)]">
        </td>
        <td class="p-2">
          <input type="text" data-campo="descricao" placeholder="Descrição"
            class="w-full bg-[var(--bg-input)] p-2 rounded-lg outline-none border border-transparent focus:border-[var(--cor-marca)]">
        </td>
        <td class="p-2">
          <input type="text" data-campo="unidade" placeholder="Un. Medida"
            class="w-full bg-[var(--bg-input)] p-2 rounded-lg outline-none border border-transparent focus:border-[var(--cor-marca)]">
        </td>
        <td class="p-2">
          <input type="number" data-campo="quantidade" placeholder="Quant" min="0" step="0.01"
            class="w-full bg-[var(--bg-input)] p-2 rounded-lg outline-none border border-transparent focus:border-[var(--cor-marca)]">
        </td>
        <td class="p-2">
          <input type="number" data-campo="valorUnitario" placeholder="R$ 0,00" min="0" step="0.01"
            class="w-full bg-[var(--bg-input)] p-2 rounded-lg outline-none border border-transparent focus:border-[var(--cor-marca)]">
        </td>
        <td class="p-2">
          <input type="number" data-campo="impostos" placeholder="0,00%" min="0" step="0.01"
            class="w-full bg-[var(--bg-input)] p-2 rounded-lg outline-none border border-transparent focus:border-[var(--cor-marca)]">
        </td>
        <td class="p-2 text-center text-sm font-semibold text-[var(--cor-marca)]" data-campo="totalLinha">
          R$ 0,00
        </td>
        <td class="p-2 text-center">
          <button type="button" onclick="removerLinha(this)"
            class="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg transition">
            🗑️
          </button>
        </td>
  `;
  return tr;
}

// Adiciona uma nova linha vazia à tabela de itens
function adicionarLinha() {
  const tbody = document.getElementById('corpoTabela');
  tbody.appendChild(linhaTemplate());
}

// Remove uma linha da tabela de itens e recalcula o total geral
function removerLinha(botao) {
  botao.closest('tr').remove();
  calcularTotalGeral();
}

function valorCampo(tr, campo) {
  const input = tr.querySelector(`[data-campo="${campo}"]`);
  return input ? input.value : '';
}

// Calcula e exibe o total de uma linha (quantidade * valor unitário * (1 + impostos/100))
function calcularLinha(tr) {
  const quantidade = parseFloat(valorCampo(tr, 'quantidade')) || 0;
  const valorUnitario = parseFloat(valorCampo(tr, 'valorUnitario')) || 0;
  const impostos = parseFloat(valorCampo(tr, 'impostos')) || 0;

  const total = quantidade * valorUnitario * (1 + impostos / 100);

  const celulaTotal = tr.querySelector('[data-campo="totalLinha"]');
  if (celulaTotal) celulaTotal.textContent = formatarMoeda(total);

  return total;
}

// Recalcula todas as linhas e atualiza o total geral do orçamento
function calcularTotalGeral() {
  const linhas = document.querySelectorAll('#corpoTabela tr');
  let totalGeral = 0;
  linhas.forEach((tr) => {
    totalGeral += calcularLinha(tr);
  });

  const totalGeralEl = document.getElementById('totalGeral');
  if (totalGeralEl) totalGeralEl.textContent = formatarMoeda(totalGeral);

  return totalGeral;
}

// Recalcula os totais sempre que o usuário digita em qualquer campo da tabela
// (delegação de evento: funciona também para linhas adicionadas depois)
document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('corpoTabela');
  if (tbody) {
    tbody.addEventListener('input', calcularTotalGeral);
  }
});

// Lê todos os itens preenchidos na tabela (ignora linhas totalmente vazias)
function coletarItens() {
  const linhas = document.querySelectorAll('#corpoTabela tr');
  const itens = [];

  linhas.forEach((tr) => {
    const descricao = valorCampo(tr, 'descricao').trim();
    const quantidade = valorCampo(tr, 'quantidade');
    const valorUnitario = valorCampo(tr, 'valorUnitario');

    // Ignora linhas em branco que o usuário não preencheu
    if (!descricao && !quantidade && !valorUnitario) return;

    itens.push({
      codigo: valorCampo(tr, 'codigo').trim(),
      descricao,
      unidadeMedida: valorCampo(tr, 'unidade').trim(),
      quantidade: Number(quantidade),
      valorUnitario: Number(valorUnitario),
      impostosPercentual: Number(valorCampo(tr, 'impostos')) || 0
    });
  });

  return itens;
}

// ---------------------------------------------------------------------
// Controle dos modais / fluxo de criação de uma nova cotação
// ---------------------------------------------------------------------

function limparFormularioOrcamento() {
  document.getElementById('corpoTabela').innerHTML = '';
  adicionarLinha();
  calcularTotalGeral();

  ['nomeempresa', 'cnpj', 'telefoneCliente', 'emailCliente', 'cidade', 'CEP'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('observacoes').value = '';
  esconderMensagemErro();
}

function abrirModal() {
  limparFormularioOrcamento();
  document.getElementById('modal').classList.remove('hidden');
}

function fecharModal() {
  document.getElementById('modal').classList.add('hidden');
  document.getElementById('modal2').classList.add('hidden');
  document.getElementById('modal3').classList.add('hidden');
}

function mostrarAlerta(elementoId) {
  const alerta = document.getElementById(elementoId);
  alerta.classList.add('opacity-100', 'translate-x-0');
  setTimeout(() => {
    alerta.classList.remove('opacity-100', 'translate-x-0');
  }, 3000);
}

function esconderMensagemErro() {
  const el = document.getElementById('mensagemErroOrcamento');
  if (el) el.classList.add('hidden');
}

function mostrarMensagemErro(texto) {
  const el = document.getElementById('mensagemErroOrcamento');
  if (el) {
    el.textContent = texto;
    el.classList.remove('hidden');
  }
}

// Etapa 1 -> 2: valida se há ao menos um item válido antes de seguir
function Prosseguir() {
  const itens = coletarItens();

  if (itens.length === 0) {
    mostrarAlerta('alertaErro');
    return;
  }

  const itemInvalido = itens.find(
    (item) => !item.descricao || !(item.quantidade > 0) || !(item.valorUnitario >= 0)
  );
  if (itemInvalido) {
    mostrarAlerta('alertaErro');
    return;
  }

  document.getElementById('modal').classList.add('hidden');
  document.getElementById('modal2').classList.remove('hidden');
}

// Etapa 2 -> 3: valida os dados do cliente antes de seguir para observações
function abrirObservacoes() {
  const nomeEmpresa = document.getElementById('nomeempresa').value.trim();
  if (!nomeEmpresa) {
    document.getElementById('nomeempresa').focus();
    return;
  }
  document.getElementById('modal2').classList.add('hidden');
  document.getElementById('modal3').classList.remove('hidden');
}

// Etapa 3: monta o payload final e salva o orçamento via API
async function salvarOrcamentoFinal() {
  const botao = document.getElementById('botaoConcluirOrcamento');
  const payload = {
    nomeEmpresa: document.getElementById('nomeempresa').value.trim(),
    cnpj: document.getElementById('cnpj').value.trim(),
    telefoneCliente: document.getElementById('telefoneCliente').value.trim(),
    emailCliente: document.getElementById('emailCliente').value.trim(),
    cidadeUf: document.getElementById('cidade').value.trim(),
    cep: document.getElementById('CEP').value.trim(),
    observacoes: document.getElementById('observacoes').value.trim(),
    itens: coletarItens()
  };

  botao.disabled = true;
  botao.textContent = 'Salvando...';
  esconderMensagemErro();

  try {
    await criarOrcamento(payload);
    fecharModal();
    mostrarAlerta('alertaSucesso');
    await carregarOrcamentos();
  } catch (erro) {
    mostrarMensagemErro(erro.message);
  } finally {
    botao.disabled = false;
    botao.textContent = 'Concluir e Salvar';
  }
}

// ---------------------------------------------------------------------
// Listagem de orçamentos (cards)
// ---------------------------------------------------------------------

function badgeStatus(status) {
  if (status === 'aprovado') {
    return '<span class="inline-block mt-4 text-xs font-bold px-3 py-1.5 rounded-md bg-[#2ecc71] text-black">Aprovado</span>';
  }
  return '<span class="inline-block mt-4 text-xs font-bold px-3 py-1.5 rounded-md bg-[var(--cor-detalhe)] text-black">Pendente</span>';
}

function criarCardOrcamento(orcamento) {
  const quantidadeItens = orcamento.itens.length;
  const resumoItens =
    quantidadeItens === 1
      ? orcamento.itens[0].descricao
      : `${quantidadeItens} produto(s)/serviço(s)`;

  const div = document.createElement('div');
  div.className =
    'bg-[var(--bg-card)] border border-[var(--cor-marca)] border-opacity-40 rounded-xl p-6 transition-transform duration-200 hover:-translate-y-1 shadow-[0_0_15px_rgba(26,246,96,0.15)] flex flex-col justify-between';

  div.innerHTML = `
        <div>
          <h2 class="text-xl font-bold mb-3 text-[var(--cor-marca)]">${escapeHtml(orcamento.nome_empresa)}</h2>
          <div class="space-y-1.5 text-sm">
            ${orcamento.cnpj ? `<p><strong class="text-[var(--texto-mutado)]">CNPJ:</strong> ${escapeHtml(orcamento.cnpj)}</p>` : ''}
            <p><strong class="text-[var(--texto-mutado)]">Itens:</strong> ${escapeHtml(resumoItens)}</p>
            <p><strong class="text-[var(--texto-mutado)]">Total:</strong> ${formatarMoeda(orcamento.valor_total)}</p>
            <p><strong class="text-[var(--texto-mutado)]">Criado em:</strong> ${new Date(orcamento.criado_em).toLocaleDateString('pt-BR')}</p>
          </div>
          ${badgeStatus(orcamento.status)}
        </div>
        <div class="mt-5 flex flex-col gap-2">
          <button type="button"
            class="inline-block text-center text-sm font-bold border border-[var(--cor-marca)] text-[var(--cor-marca)] hover:bg-[var(--cor-marca)] hover:text-black py-2.5 px-4 rounded-lg transition-all duration-300">
            📥 Baixar PDF
          </button>
          <button type="button"
            class="inline-block text-center text-sm font-bold border border-[var(--cor-detalhe)] text-[var(--cor-detalhe)] hover:bg-[var(--cor-detalhe)] hover:text-black py-2 px-4 rounded-lg transition-all duration-300">
            ${orcamento.status === 'aprovado' ? '↩️ Marcar como pendente' : '✅ Marcar como aprovado'}
          </button>
          <button type="button"
            class="inline-block text-center text-sm font-bold border border-red-500 text-red-500 hover:bg-red-500 hover:text-black py-2 px-4 rounded-lg transition-all duration-300">
            🗑️ Excluir
          </button>
        </div>
  `;

  const [botaoPdf, botaoStatus, botaoExcluir] = div.querySelectorAll('button');
  botaoPdf.addEventListener('click', () => gerarPDF(orcamento));
  botaoStatus.addEventListener('click', () => alternarStatus(orcamento));
  botaoExcluir.addEventListener('click', () => excluirOrcamentoConfirmado(orcamento));

  return div;
}

function escapeHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

async function carregarOrcamentos() {
  const lista = document.getElementById('listaOrcamentos');
  const semOrcamentos = document.getElementById('semOrcamentos');

  try {
    const orcamentos = await listarOrcamentos();

    lista.innerHTML = '';
    if (orcamentos.length === 0) {
      semOrcamentos.classList.remove('hidden');
    } else {
      semOrcamentos.classList.add('hidden');
      orcamentos.forEach((orcamento) => {
        lista.appendChild(criarCardOrcamento(orcamento));
      });
    }
  } catch (erro) {
    lista.innerHTML = `<p class="col-span-full text-center text-red-400 py-6">${escapeHtml(erro.message)}</p>`;
  }
}

async function alternarStatus(orcamento) {
  const novoStatus = orcamento.status === 'aprovado' ? 'pendente' : 'aprovado';
  try {
    await atualizarStatusOrcamento(orcamento.id, novoStatus);
    await carregarOrcamentos();
  } catch (erro) {
    alert(erro.message);
  }
}

async function excluirOrcamentoConfirmado(orcamento) {
  const confirmou = confirm(`Excluir o orçamento de "${orcamento.nome_empresa}"? Esta ação não pode ser desfeita.`);
  if (!confirmou) return;

  try {
    await excluirOrcamento(orcamento.id);
    await carregarOrcamentos();
  } catch (erro) {
    alert(erro.message);
  }
}

// ---------------------------------------------------------------------
// Geração de PDF
// ---------------------------------------------------------------------

function gerarPDF(orcamento) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;

  // Título
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(34, 197, 94);
  doc.text('OrçaFácil', pageWidth / 2, 25, { align: 'center' });

  // Informações principais
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Empresa/Cliente: ${orcamento.nome_empresa}`, margin, 40);
  if (orcamento.cnpj) doc.text(`CNPJ: ${orcamento.cnpj}`, margin, 48);
  doc.text(`Data: ${new Date(orcamento.criado_em).toLocaleDateString('pt-BR')}`, pageWidth - margin, 40, {
    align: 'right'
  });
  doc.text(
    `Situação: ${orcamento.status === 'aprovado' ? 'Aprovado' : 'Pendente'}`,
    pageWidth - margin,
    48,
    { align: 'right' }
  );

  // Cabeçalho da tabela
  let y = 62;
  const headers = ['Descrição', 'Qtd', 'Un.', 'Valor Unit.', 'Impostos', 'Total'];
  const colWidths = [58, 16, 16, 30, 24, 36];
  const rowHeight = 9;

  function desenharCabecalho() {
    doc.setFillColor(34, 197, 94);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    let x = margin;
    headers.forEach((h, i) => {
      doc.rect(x, y, colWidths[i], rowHeight, 'F');
      doc.text(h, x + 2, y + 6);
      x += colWidths[i];
    });
    y += rowHeight;
  }

  desenharCabecalho();

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);

  orcamento.itens.forEach((item) => {
    if (y + rowHeight > pageHeight - 40) {
      doc.addPage();
      y = 20;
      desenharCabecalho();
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    }

    const linha = [
      item.descricao,
      String(item.quantidade),
      item.unidade_medida || '-',
      formatarMoeda(item.valor_unitario),
      `${Number(item.impostos_percentual)}%`,
      formatarMoeda(item.valor_total)
    ];

    let x = margin;
    linha.forEach((valor, i) => {
      doc.rect(x, y, colWidths[i], rowHeight);
      const texto = doc.splitTextToSize(String(valor), colWidths[i] - 3);
      doc.text(texto, x + 1.5, y + 6);
      x += colWidths[i];
    });
    y += rowHeight;
  });

  // Total geral
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Total geral: ${formatarMoeda(orcamento.valor_total)}`, pageWidth - margin, y, { align: 'right' });

  // Observações
  if (orcamento.observacoes) {
    y += 12;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('Observações:', margin, y);
    const linhasObs = doc.splitTextToSize(orcamento.observacoes, pageWidth - margin * 2 - 5);
    doc.text(linhasObs, margin + 5, y + 6);
  }

  // Rodapé
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, pageHeight - 17, pageWidth - margin, pageHeight - 17);
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text('OrçaFácil © 2025 — gerado automaticamente pela plataforma', pageWidth / 2, pageHeight - 10, {
    align: 'center'
  });

  doc.save(`Orcamento_${orcamento.nome_empresa.replace(/\s+/g, '_')}.pdf`);
}

// ---------------------------------------------------------------------
// Inicialização
// ---------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', carregarOrcamentos);
