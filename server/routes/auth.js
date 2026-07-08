const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../connect');
const autenticar = require('../middleware/auth');

const router = express.Router();

const SALT_ROUNDS = 10;

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, usuario: usuario.usuario, nome: usuario.nome },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function usuarioPublico(usuario) {
  const { senha_hash, ...resto } = usuario;
  return resto;
}

// POST /api/cadastro - cria uma nova conta
router.post('/cadastro', async (req, res) => {
  try {
    const { nome, usuario, email, senha, cpfcnpj, telefone, area } = req.body || {};

    const campos = { nome, usuario, email, senha, cpfcnpj, telefone, area };
    const faltando = Object.entries(campos)
      .filter(([, valor]) => !valor || String(valor).trim() === '')
      .map(([chave]) => chave);

    if (faltando.length > 0) {
      return res.status(400).json({
        erro: `Preencha todos os campos obrigatórios: ${faltando.join(', ')}.`
      });
    }

    if (String(senha).length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ erro: 'E-mail inválido.' });
    }

    const existente = await db('usuarios')
      .where({ email: String(email).toLowerCase() })
      .orWhere({ usuario })
      .first();

    if (existente) {
      return res.status(409).json({ erro: 'Já existe uma conta com este e-mail ou usuário.' });
    }

    const senha_hash = await bcrypt.hash(senha, SALT_ROUNDS);

    const [id] = await db('usuarios').insert({
      nome,
      usuario,
      email: String(email).toLowerCase(),
      senha_hash,
      cpf_cnpj: cpfcnpj,
      telefone,
      area_atuacao: area
    });

    const novoUsuario = await db('usuarios').where({ id }).first();
    const token = gerarToken(novoUsuario);

    return res.status(201).json({ usuario: usuarioPublico(novoUsuario), token });
  } catch (err) {
    console.error('Erro em POST /api/cadastro:', err);
    return res.status(500).json({ erro: 'Erro interno ao criar a conta.' });
  }
});

// POST /api/login - autentica com e-mail (ou usuário) + senha
router.post('/login', async (req, res) => {
  try {
    const { identificador, senha } = req.body || {};

    if (!identificador || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail/usuário e senha.' });
    }

    const usuarioEncontrado = await db('usuarios')
      .where({ email: String(identificador).toLowerCase() })
      .orWhere({ usuario: identificador })
      .first();

    if (!usuarioEncontrado) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const senhaConfere = await bcrypt.compare(senha, usuarioEncontrado.senha_hash);
    if (!senhaConfere) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const token = gerarToken(usuarioEncontrado);
    return res.json({ usuario: usuarioPublico(usuarioEncontrado), token });
  } catch (err) {
    console.error('Erro em POST /api/login:', err);
    return res.status(500).json({ erro: 'Erro interno ao efetuar login.' });
  }
});

// GET /api/me - retorna os dados do usuário logado (a partir do token)
router.get('/me', autenticar, async (req, res) => {
  try {
    const usuarioEncontrado = await db('usuarios').where({ id: req.usuario.id }).first();
    if (!usuarioEncontrado) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }
    return res.json({ usuario: usuarioPublico(usuarioEncontrado) });
  } catch (err) {
    console.error('Erro em GET /api/me:', err);
    return res.status(500).json({ erro: 'Erro interno ao buscar usuário.' });
  }
});

module.exports = router;
