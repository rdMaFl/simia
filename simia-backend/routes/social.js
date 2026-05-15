const router = require('express').Router();
const db     = require('../config/database');
const auth   = require('../middleware/auth');

// GET /api/social/anuncios — obtener anuncios públicos
router.get('/anuncios', auth, (req, res) => {
  db.query(
    `SELECT id, titulo, contenido, tipo, fecha_evento, created_at
     FROM anuncios
     WHERE publico = 1
     ORDER BY created_at DESC`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// POST /api/social/anuncios — crear anuncio (solo admin)
router.post('/anuncios', auth, (req, res) => {
  const { titulo, contenido, tipo, publico, fecha_evento, notificable } = req.body;
  if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });

  db.query(
    'INSERT INTO anuncios (titulo, contenido, tipo, publico, fecha_evento, notificable, id_autor) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [titulo, contenido, tipo ?? 'noticia', publico ?? true, fecha_evento, notificable ?? false, req.usuario.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: results.insertId, mensaje: 'Anuncio creado correctamente' });
    }
  );
});

// DELETE /api/social/anuncios/:id — eliminar anuncio
router.delete('/anuncios/:id', auth, (req, res) => {
  db.query('DELETE FROM anuncios WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Anuncio eliminado correctamente' });
  });
});

// PUT /api/social/anuncios/:id — editar anuncio
router.put('/anuncios/:id', auth, (req, res) => {
  const { titulo, contenido, tipo } = req.body;
  db.query(
    'UPDATE anuncios SET titulo = ?, contenido = ?, tipo = ? WHERE id = ?',
    [titulo, contenido, tipo, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Anuncio actualizado correctamente' });
    }
  );
});

module.exports = router;