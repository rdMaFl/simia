const router = require('express').Router();
const db     = require('../config/database');
const auth   = require('../middleware/auth');

// GET /api/formaciones — obtener todas las formaciones
router.get('/', auth, (req, res) => {
  db.query('SELECT * FROM formaciones WHERE activo = 1', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET /api/formaciones/:id — obtener una formacion
router.get('/:id', auth, (req, res) => {
  db.query('SELECT * FROM formaciones WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Formación no encontrada' });
    res.json(results[0]);
  });
});

// POST /api/formaciones — crear formacion
router.post('/', auth, (req, res) => {
  const { titulo, descripcion, tipo } = req.body;
  if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });

  db.query(
    'INSERT INTO formaciones (titulo, descripcion, tipo) VALUES (?, ?, ?)',
    [titulo, descripcion, tipo],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: results.insertId, mensaje: 'Formación creada correctamente' });
    }
  );
});

// PUT /api/formaciones/:id — editar formacion
router.put('/:id', auth, (req, res) => {
  const { titulo, descripcion, tipo } = req.body;
  db.query(
    'UPDATE formaciones SET titulo = ?, descripcion = ?, tipo = ? WHERE id = ?',
    [titulo, descripcion, tipo, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Formación actualizada correctamente' });
    }
  );
});

// DELETE /api/formaciones/:id — desactivar formacion
router.delete('/:id', auth, (req, res) => {
  db.query('UPDATE formaciones SET activo = 0 WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Formación desactivada correctamente' });
  });
});

// POST /api/formaciones/:id/asignar — asignar formacion a facilitador
router.post('/:id/asignar', auth, (req, res) => {
  const { id_usuario, desbloqueada } = req.body;

  if (!id_usuario) return res.status(400).json({ error: 'El id_usuario es obligatorio' });

  db.query(
    `INSERT INTO formaciones_facilitadores (id_formacion, id_usuario, desbloqueada) 
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE desbloqueada = ?`,
    [req.params.id, id_usuario, desbloqueada ?? true, desbloqueada ?? true],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Formación asignada correctamente' });
    }
  );
});

// GET /api/formaciones/:id/facilitadores — ver facilitadores de una formacion
router.get('/:id/facilitadores', auth, (req, res) => {
  db.query(`
    SELECT 
      u.id,
      u.nombre,
      u.apellidos,
      ff.desbloqueada
    FROM formaciones_facilitadores ff
    JOIN usuarios u ON ff.id_usuario = u.id
    WHERE ff.id_formacion = ?
  `, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// PUT /api/formaciones/:id/facilitadores/:id_usuario — bloquear/desbloquear
router.put('/:id/facilitadores/:id_usuario', auth, (req, res) => {
  const { desbloqueada } = req.body;
  db.query(
    'UPDATE formaciones_facilitadores SET desbloqueada = ? WHERE id_formacion = ? AND id_usuario = ?',
    [desbloqueada, req.params.id, req.params.id_usuario],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Acceso actualizado correctamente' });
    }
  );
});

module.exports = router;