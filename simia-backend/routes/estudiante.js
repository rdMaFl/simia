const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/estudiantes', auth, (req, res) => {
  db.query(
    `SELECT 
      u.id, u.nombre, u.apellidos, u.email,
      COUNT(ep.id) as num_proyectos
    FROM usuarios u
    JOIN usuarios_roles ur ON u.id = ur.id_usuario
    JOIN roles r ON ur.id_rol = r.id AND r.nombre = 'estudiante'
    LEFT JOIN estudiante_proyectos ep ON ep.id_estudiante = u.id
    GROUP BY u.id
    ORDER BY u.nombre ASC`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// GET /api/estudiante/mi-proyecto
router.get('/mi-proyecto', auth, (req, res) => {
  db.query(
    `SELECT 
      ep.*,
      p.titulo,
      p.descripcion,
      t.nombre as tutor_nombre,
      t.apellidos as tutor_apellidos
    FROM estudiante_proyectos ep
    LEFT JOIN proyectos p ON p.id = ep.id_proyecto
    LEFT JOIN usuarios t ON t.id = ep.id_tutor
    WHERE ep.id_estudiante = ?`,
    [req.usuario.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results[0] ?? null);
    }
  );
});

// GET /api/estudiante/:id/proyecto
router.get('/:id/proyecto', auth, (req, res) => {
  db.query(
    `SELECT 
      ep.*,
      p.titulo,
      p.descripcion,
      t.nombre as tutor_nombre,
      t.apellidos as tutor_apellidos
    FROM estudiante_proyectos ep
    LEFT JOIN proyectos p ON p.id = ep.id_proyecto
    LEFT JOIN usuarios t ON t.id = ep.id_tutor
    WHERE ep.id_estudiante = ?`,
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results[0] ?? null);
    }
  );
});

// GET /api/estudiante/:id/progreso
router.get('/:id/progreso', auth, (req, res) => {
  db.query(
    `SELECT * FROM progreso_semanal 
     WHERE id_estudiante_proyecto = ?
     ORDER BY semana ASC`,
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// PUT /api/estudiante/:id/progreso/:semana
router.put('/:id/progreso/:semana', auth, (req, res) => {
  const { completado } = req.body;
  db.query(
    `INSERT INTO progreso_semanal (id_estudiante_proyecto, semana, completado, completado_at)
     VALUES (?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE completado = VALUES(completado), completado_at = NOW()`,
    [req.params.id, req.params.semana, completado ? 1 : 0],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Progreso actualizado' });
    }
  );
});

module.exports = router;