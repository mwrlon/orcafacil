// scriptlogin.js
// Lógica da página "Entrar": autentica o usuário e redireciona para a
// lista de orçamentos.

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formLogin');
  const mensagemEl = document.getElementById('mensagemForm');
  const botaoEntrar = document.getElementById('botaoEntrar');

  if (!form) return;

  // Se o usuário já está logado, não faz sentido ficar na tela de login.
  if (typeof estaLogado === 'function' && estaLogado()) {
    window.location.href = 'orcamentos.html';
    return;
  }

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

    const identificador = document.getElementById('identificador').value.trim();
    const senha = document.getElementById('senha').value;

    botaoEntrar.disabled = true;
    botaoEntrar.textContent = 'Entrando...';

    try {
      await login(identificador, senha);
      mostrarMensagem('Login realizado com sucesso! Redirecionando...', 'sucesso');
      setTimeout(() => {
        window.location.href = 'orcamentos.html';
      }, 500);
    } catch (erro) {
      mostrarMensagem(erro.message, 'erro');
      botaoEntrar.disabled = false;
      botaoEntrar.textContent = 'Entrar';
    }
  });
});
