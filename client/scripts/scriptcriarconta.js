// scriptcriarconta.js
// Lógica da página "Criar Conta": envia os dados do formulário para a API e,
// em caso de sucesso, salva a sessão e redireciona para os orçamentos.

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formCriarConta');
  const mensagemEl = document.getElementById('mensagemForm');
  const botaoCadastrar = document.getElementById('botaoCadastrar');

  if (!form) return;

  function mostrarMensagem(texto, tipo) {
    mensagemEl.textContent = texto;
    mensagemEl.classList.remove('hidden', 'bg-red-500/20', 'text-red-400', 'bg-green-500/20', 'text-green-400');
    if (tipo === 'erro') {
      mensagemEl.classList.add('bg-red-500/20', 'text-red-400');
    } else {
      mensagemEl.classList.add('bg-green-500/20', 'text-green-400');
    }
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const payload = {
      nome: document.getElementById('nome').value.trim(),
      usuario: document.getElementById('usuario').value.trim(),
      email: document.getElementById('email').value.trim(),
      senha: document.getElementById('senha').value,
      cpfcnpj: document.getElementById('cpfcnpj').value.trim(),
      telefone: document.getElementById('telefone').value.trim(),
      area: document.getElementById('area').value
    };

    botaoCadastrar.disabled = true;
    botaoCadastrar.textContent = 'Cadastrando...';

    try {
      await cadastrarUsuario(payload);
      mostrarMensagem('Conta criada com sucesso! Redirecionando...', 'sucesso');
      setTimeout(() => {
        window.location.href = 'orcamentos.html';
      }, 800);
    } catch (erro) {
      mostrarMensagem(erro.message, 'erro');
      botaoCadastrar.disabled = false;
      botaoCadastrar.textContent = 'Cadastrar';
    }
  });
});
