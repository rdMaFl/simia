const router = require('express').Router();
const db     = require('../config/database');
const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const auth = require('../middleware/auth');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { nombre, password } = req.body;

  // 1. Comprobar que llegan los datos
  if (!nombre || !password) {
    return res.status(400).json({ error: 'Nombre y password son obligatorios' });
  }

  try {
    // 2. Buscar el usuario por nombre
    db.query(
        `SELECT u.*, r.nombre as rol
        FROM usuarios u
        JOIN usuarios_roles ur ON u.id = ur.id_usuario
        JOIN roles r ON ur.id_rol = r.id
        WHERE u.nombre = ?
        `, 
        [nombre], 
        async (err, results) => {

      if (err) return res.status(500).json({ error: err.message });

      // 3. Si no existe el usuario
      if (results.length === 0) {
        return res.status(401).json({ error: 'Nombre o contraseña incorrectos' });
      }

      const usuario = results[0];

      // 4. Comprobar la contraseña
      const passwordCorrecta = await bcrypt.compare(password, usuario.password);
      if (!passwordCorrecta) {
        return res.status(401).json({ error: 'Nombre o contraseña incorrectos' });
      }

      // 5. Generar el token JWT
      const token = jwt.sign(
        { id: usuario.id, email: usuario.nombre },
        process.env.JWT_SECRET || 'simia_secret',
        { expiresIn: '8h' }
      );

      // 6. Devolver el token y datos básicos del usuario
      res.json({
        token,
        usuario: {
          id:       usuario.id,
          nombre:   usuario.nombre,
          apellidos: usuario.apellidos,
          email:    usuario.email,
          rol: usuario.rol
        }
      });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/registro
router.post('/registro', async (req, res) => {
  const { nombre, apellidos, email, password } = req.body;

  // 1. Comprobar que llegan los datos
  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Nombre, email y password son obligatorios' });
  }

  try {
    // 2. Comprobar que el email no existe ya
    db.query('SELECT id FROM usuarios WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      if (results.length > 0) {
        return res.status(400).json({ error: 'El email ya está registrado' });
      }

      // 3. Hashear la contraseña
      const passwordHash = await bcrypt.hash(password, 10);

      // 4. Crear el usuario con perfil externo (id_rol = 5)
      db.query(
        'INSERT INTO usuarios (nombre, apellidos, email, password) VALUES (?, ?, ?, ?)',
        [nombre, apellidos, email, passwordHash],
        (err, results) => {
          if (err) return res.status(500).json({ error: err.message });

          const idUsuario = results.insertId;

          // 5. Asignar perfil externo automáticamente
          db.query(
            'INSERT INTO usuarios_roles (id_usuario, id_rol) VALUES (?, 5)',
            [idUsuario],
            (err) => {
              if (err) return res.status(500).json({ error: err.message });

              res.status(201).json({ mensaje: 'Usuario registrado correctamente como externo' });
            }
          );
        }
      );
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/solicitar-perfil
router.post('/solicitar-perfil', auth, async (req, res) => {
  const { perfil_solicitado, motivo } = req.body;

  if (!perfil_solicitado) {
    return res.status(400).json({ error: 'El perfil solicitado es obligatorio' });
  }

  try {
    db.query(
      'INSERT INTO solicitudes_perfil (id_usuario, perfil_solicitado, motivo) VALUES (?, ?, ?)',
      [req.usuario.id, perfil_solicitado, motivo],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ mensaje: 'Solicitud enviada correctamente, pendiente de aprobación' });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
