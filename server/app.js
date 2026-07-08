const path = require('path');

// Carrega o .env explicitamente a partir da pasta /server (ver comentário
// em connect.js sobre por que isso é necessário).
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const orcamentosRoutes = require('./routes/orcamentos');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rota de saúde simples, útil para checar se a API está de pé
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', authRoutes);
app.use('/api/orcamentos', orcamentosRoutes);

// 404 para qualquer rota de API não encontrada
// (Express 5 usa path-to-regexp v6, que não aceita mais "*" solto como
// coringa; por isso o handler abaixo é registrado sem path, o que faz o
// mesmo papel de "pegar tudo que sobrou".)
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

// Tratador de erros genérico (evita que uma exceção derrube o servidor)
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ erro: 'Erro interno no servidor.' });
});

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});
