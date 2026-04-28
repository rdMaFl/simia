const router = require('express').Router();
const db     = require('../config/database');
const bcrypt = require('bcrypt');
const auth = require('../middleware/auth');

// GET /api/usuarios — obtener todos los usuarios
router.get('/', auth, (req, res) => {
  db.query('SELECT id, nombre, apellidos, email, activo, created_at FROM usuarios', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET /api/usuarios/:id — obtener un usuario
router.get('/:id', (req, res) => {
  db.query(
    'SELECT id, nombre, apellidos, email, activo, created_at FROM usuarios WHERE id = ?',
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
      res.json(results[0]);
    }
  );
});

// POST /api/usuarios — crear usuario
router.post('/', async (req, res) => {
  const { nombre, apellidos, email, password } = req.body;
  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Nombre, email y password son obligatorios' });
  }

  try {
    // Hashear la contraseña antes de guardar
    const passwordHash = await bcrypt.hash(password, 10);

    db.query(
      'INSERT INTO usuarios (nombre, apellidos, email, password) VALUES (?, ?, ?, ?)',
      [nombre, apellidos, email, passwordHash],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: results.insertId, mensaje: 'Usuario creado correctamente' });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/usuarios/:id — editar usuario
router.put('/:id', (req, res) => {
  const { nombre, apellidos, email } = req.body;
  db.query(
    'UPDATE usuarios SET nombre = ?, apellidos = ?, email = ? WHERE id = ?',
    [nombre, apellidos, email, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Usuario actualizado correctamente' });
    }
  );
});

// DELETE /api/usuarios/:id — eliminar usuario
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM usuarios WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  });
});

module.exports = router;