// api.js
// Funções compartilhadas por todas as páginas: comunicação com a API do
// OrçaFácil, controle da sessão do usuário (login) e atualização do cabeçalho.

// Se o backend estiver rodando em outro endereço (ex: em produção), basta
// trocar o valor abaixo.
const API_BASE_URL = 'http://localhost:3000/api';

const CHAVE_TOKEN = 'orcafacil_token';
const CHAVE_USUARIO = 'orcafacil_usuario';

function salvarSessao(token, usuario) {
  localStorage.setItem(CHAVE_TOKEN, token);
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

function obterToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

function obterUsuarioLogado() {
  const bruto = localStorage.getItem(CHAVE_USUARIO);
  return bruto ? JSON.parse(bruto) : null;
}

function encerrarSessao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
}

function estaLogado() {
  return Boolean(obterToken());
}

// Garante que a página atual só pode ser vista por quem está logado.
// Deve ser chamada no topo de páginas privadas (ex: orcamentos.html).
function exigirLogin() {
  if (!estaLogado()) {
    window.location.href = 'login.html';
  }
}

/**
 * Wrapper de fetch que já configura a URL base, o cabeçalho de
 * autenticação (quando existir um token salvo) e trata erros da API,
 * lançando uma exceção com a mensagem vinda do backend.
 */
async function apiFetch(caminho, opcoes = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opcoes.headers || {}) };
  const token = obterToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let resposta;
  try {
    resposta = await fetch(`${API_BASE_URL}${caminho}`, { ...opcoes, headers });
  } catch (erroDeRede) {
    throw new Error(
      'Não foi possível conectar ao servidor. Verifique se o backend está rodando (npm start).'
    );
  }

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(dados.erro || 'Ocorreu um erro inesperado. Tente novamente.');
  }

  return dados;
}

// ---- Autenticação ----

async function cadastrarUsuario(payload) {
  const dados = await apiFetch('/cadastro', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  salvarSessao(dados.token, dados.usuario);
  return dados.usuario;
}

async function login(identificador, senha) {
  const dados = await apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify({ identificador, senha })
  });
  salvarSessao(dados.token, dados.usuario);
  return dados.usuario;
}

// ---- Orçamentos ----

async function listarOrcamentos() {
  const dados = await apiFetch('/orcamentos');
  return dados.orcamentos;
}

async function criarOrcamento(payload) {
  const dados = await apiFetch('/orcamentos', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return dados.orcamento;
}

async function atualizarStatusOrcamento(id, status) {
  const dados = await apiFetch(`/orcamentos/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
  return dados.orcamento;
}

async function excluirOrcamento(id) {
  await apiFetch(`/orcamentos/${id}`, { method: 'DELETE' });
}

// ---- Cabeçalho (compartilhado por todas as páginas) ----

// Troca o botão "Criar Conta →" do cabeçalho por "Sair" quando já existe
// uma sessão ativa, e adiciona o link "Entrar" quando não existe.
function atualizarHeaderAuth() {
  const botaoConta = document.getElementById('botaoConta');
  const linkEntrar = document.getElementById('linkEntrar');
  const logado = estaLogado();

  if (logado && botaoConta) {
    const usuario = obterUsuarioLogado();
    const primeiroNome = usuario && usuario.nome ? usuario.nome.split(' ')[0] : 'conta';
    botaoConta.textContent = `Sair (${primeiroNome})`;
    botaoConta.setAttribute('href', '#');
    botaoConta.addEventListener('click', (evento) => {
      evento.preventDefault();
      encerrarSessao();
      window.location.href = 'index.html';
    });
  }

  if (linkEntrar) {
    linkEntrar.style.display = logado ? 'none' : '';
  }
}

document.addEventListener('DOMContentLoaded', atualizarHeaderAuth);
