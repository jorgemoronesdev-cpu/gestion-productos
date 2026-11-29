const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const token = encabezado.startsWith('Bearer ') ? encabezado.slice(7) : null;

  if (!token) {
    return res.status(401).json({ mensaje: 'Acceso denegado: inicia sesión primero' });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    const mensaje = error.name === 'TokenExpiredError' ? 'Tu sesión expiró, inicia sesión de nuevo' : 'Token no válido';
    res.status(401).json({ mensaje });
  }
}

module.exports = { verificarToken };
