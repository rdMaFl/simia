const jwt = require('jsonwebtoken');
const { router } = require('websocket');

module.exports = (req, res, next) => {
  // 1. Coger el token de la cabecera
  const token = req.headers['authorization'];

  // 2. Si no hay token, bloqueado
  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado, token no proporcionado' });
  }

  try {
    // 3. Verificar que el token es válido
    const verificado = jwt.verify(token, process.env.JWT_SECRET || 'simia_secret');

    // 4. Guardar los datos del usuario en la petición
    req.usuario = verificado;

    // 5. Dejar pasar
    next();

  } catch (err) {
    res.status(401).json({ error: 'Token no válido o expirado' });
  }
};