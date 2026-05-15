const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

// GET /api/mantenimiento/simuladores
router.get('/simuladores', auth, (req, res) => {
  db.query(
    `SELECT *,
      DATEDIFF(NOW(), ultimo_mantenimiento) as dias_sin_mantenimiento
     FROM simuladores
     ORDER BY nombre ASC`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// GET /api/mantenimiento/simuladores/:id
router.get('/simuladores/:id', auth, (req, res) => {
  db.query(
    `SELECT *,
      DATEDIFF(NOW(), ultimo_mantenimiento) as dias_sin_mantenimiento
     FROM simuladores WHERE id = ?`,
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results[0] ?? null);
    }
  );
});

// GET /api/mantenimiento/simuladores/:id/checklists — obtener checklists por tipo
router.get('/simuladores/:id/checklists', auth, (req, res) => {
  const { tipo } = req.query;
  const query = tipo
    ? 'SELECT * FROM checklist_mantenimiento WHERE id_simulador = ? AND tipo = ?'
    : 'SELECT * FROM checklist_mantenimiento WHERE id_simulador = ?';
  db.query(query, tipo ? [req.params.id, tipo] : [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST /api/mantenimiento/simuladores/:id/checklists — crear checklist
router.post('/simuladores/:id/checklists', auth, (req, res) => {
  const { titulo, tipo } = req.body;
  db.query(
    'INSERT INTO checklist_mantenimiento (id_simulador, tipo, titulo) VALUES (?, ?, ?)',
    [req.params.id, tipo, titulo],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: result.insertId, mensaje: 'Checklist creado correctamente' });
    }
  );
});

// GET /api/mantenimiento/checklists/:id/items — obtener items
router.get('/checklists/:id/items', auth, (req, res) => {
  db.query(
    'SELECT * FROM checklist_mantenimiento_items WHERE id_checklist = ? ORDER BY orden ASC',
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// POST /api/mantenimiento/checklists/:id/items — crear item
router.post('/checklists/:id/items', auth, (req, res) => {
  const { descripcion, orden, titulo, subtitulo } = req.body;
  db.query(
    'INSERT INTO checklist_mantenimiento_items (id_checklist, descripcion, orden, titulo, subtitulo) VALUES (?, ?, ?, ?, ?)',
    [req.params.id, descripcion, orden ?? 0, titulo ?? null, subtitulo ?? null],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: result.insertId, mensaje: 'Item creado correctamente' });
    }
  );
});

// PUT /api/mantenimiento/checklists/:id/items/:idItem/estado — marcar item
router.put('/checklists/:id/items/:idItem/estado', auth, (req, res) => {
  const { completado } = req.body;
  db.query(
    `INSERT INTO checklist_mantenimiento_estado (id_checklist, id_item, id_usuario, completado, completado_at)
     VALUES (?, ?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE completado = VALUES(completado), completado_at = NOW()`,
    [req.params.id, req.params.idItem, req.usuario.id, completado ? 1 : 0],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: completado ? 'Marcado como completado' : 'Marcado como pendiente' });
    }
  );
});

// GET /api/mantenimiento/checklists/:id/items-estado — obtener items con estado
router.get('/checklists/:id/items-estado', auth, (req, res) => {
  db.query(
    `SELECT i.*, COALESCE(e.completado, 0) as completado, e.completado_at
     FROM checklist_mantenimiento_items i
     LEFT JOIN checklist_mantenimiento_estado e ON e.id_item = i.id AND e.id_usuario = ?
     WHERE i.id_checklist = ?
     ORDER BY i.orden ASC`,
    [req.usuario.id, req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// POST /api/mantenimiento/checklists/:id/items/bulk — crear varios items a la vez
router.post('/checklists/:id/items/bulk', auth, (req, res) => {
  const { items } = req.body;
  if (!items || !Array.isArray(items)) return res.status(400).json({ error: 'items debe ser un array' });

  const values = items.map((item, index) => [
    req.params.id,
    item.descripcion,
    item.orden ?? index + 1,
    item.titulo ?? null,
    item.subtitulo ?? null
  ]);

  db.query(
    'INSERT INTO checklist_mantenimiento_items (id_checklist, descripcion, orden, titulo, subtitulo) VALUES ?',
    [values],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ mensaje: `${items.length} items creados correctamente` });
    }
  );
});


module.exports = router;