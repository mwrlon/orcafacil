const jwt = require('jsonwebtoken');

/**
 * Middleware que exige um token JWT válido no header:
 *   Authorization: Bearer <token>
 *
 * Se válido, disponibiliza os dados do usuário logado em req.usuario
 * (com pelo menos { id }) para as rotas seguintes.
 */
function autenticar(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [tipo, token] = authHeader.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Token de autenticação não informado.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: payload.id, usuario: payload.usuario, nome: payload.nome };
    return next();
  } catch (err) {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

module.exports = autenticar;
