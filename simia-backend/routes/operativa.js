const router = require('express').Router();
const db     = require('../config/database');
const auth   = require('../middleware/auth');

// GET /api/operativa/simulaciones — obtener todas las simulaciones
router.get('/simulaciones', auth, (req, res) => {

  console.log("ROL: ", req.usuario.rol);

  const esAdmin = req.usuario.rol === 'administrador';
  
  const query = esAdmin
    ? 'SELECT * FROM simulaciones ORDER BY created_at DESC'
    : 'SELECT * FROM simulaciones WHERE activo = 1 ORDER BY created_at DESC';

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET /api/operativa/simulaciones/:id — obtener una simulación con sus checklists
router.get('/simulaciones/:id', auth, (req, res) => {
  db.query(
    `SELECT 
      s.*,
      c.id as checklist_id,
      c.titulo as checklist_titulo,
      c.descripcion as checklist_descripcion
    FROM simulaciones s
    LEFT JOIN simulaciones_checklists sc ON s.id = sc.id_simulacion
    LEFT JOIN checklists c ON sc.id_checklist = c.id
    WHERE s.id = ?`,
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(404).json({ error: 'Simulación no encontrada' });
      res.json(results);
    }
  );
});

// POST /api/operativa/simulaciones — crear simulación
router.post('/simulaciones', auth, (req, res) => {
  const { titulo, descripcion, url_manual } = req.body;
  if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });

  db.query(
    'INSERT INTO simulaciones (titulo, descripcion, url_manual) VALUES (?, ?, ?)',
    [titulo, descripcion, url_manual],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: results.insertId, mensaje: 'Simulación creada correctamente' });
    }
  );
});

// POST /api/operativa/simulaciones/:id/checklists — vincular checklist a simulación
router.post('/simulaciones/:id/checklists', auth, (req, res) => {
  const { id_checklist } = req.body;
  if (!id_checklist) return res.status(400).json({ error: 'El id_checklist es obligatorio' });

  db.query(
    'INSERT INTO simulaciones_checklists (id_simulacion, id_checklist) VALUES (?, ?)',
    [req.params.id, id_checklist],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ mensaje: 'Checklist vinculado correctamente' });
    }
  );
});

// PUT /api/operativa/simulaciones/:id — editar simulación
router.put('/simulaciones/:id', auth, (req, res) => {
  const { titulo, descripcion, url_manual, activo } = req.body;

  const campos = [];
  const valores = [];

  if (titulo !== undefined)      { campos.push('titulo = ?');      valores.push(titulo); }
  if (descripcion !== undefined) { campos.push('descripcion = ?'); valores.push(descripcion); }
  if (url_manual !== undefined)  { campos.push('url_manual = ?');  valores.push(url_manual); }
  if (activo !== undefined)      { campos.push('activo = ?');      valores.push(activo); }

  if (campos.length === 0) return res.status(400).json({ error: 'No hay campos para actualizar' });

  valores.push(req.params.id);

  db.query(
    `UPDATE simulaciones SET ${campos.join(', ')} WHERE id = ?`,
    valores,
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Simulación actualizada correctamente' });
    }
  );
});

// DELETE /api/operativa/simulaciones/:id — desactivar simulación
router.delete('/simulaciones/:id', auth, (req, res) => {
  db.query('UPDATE simulaciones SET activo = 0 WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Simulación desactivada correctamente' });
  });
});

// POST /api/operativa/simulaciones/:id/checklists/nuevo — crear checklist y vincularlo
router.post('/simulaciones/:id/checklists/nuevo', auth, (req, res) => {
  const { titulo, descripcion } = req.body;
  const idSimulacion = req.params.id;

  if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });

  // 1. Crear el checklist
  db.query(
    'INSERT INTO checklists (titulo, descripcion, id_creador, activo) VALUES (?, ?, ?, 1)',
    [titulo, descripcion, req.usuario.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      const idChecklist = results.insertId;

      // 2. Vincularlo a la simulación
      db.query(
        'INSERT INTO simulaciones_checklists (id_simulacion, id_checklist) VALUES (?, ?)',
        [idSimulacion, idChecklist],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({ id: idChecklist, mensaje: 'Checklist creado y vinculado correctamente' });
        }
      );
    }
  );
});

// POST /api/operativa/simulaciones/:id/checklists/:idChecklist/items — añadir item
router.post('/simulaciones/:id/checklists/:idChecklist/items', auth, (req, res) => {
  const { descripcion, orden, enlace_drive, id_responsable, subtitulo } = req.body;
  const idChecklist = req.params.idChecklist;

  if (!descripcion) return res.status(400).json({ error: 'La descripción es obligatoria' });

  db.query(
    'INSERT INTO checklist_items (id_checklist, subtitulo, descripcion, orden, enlace_drive, id_responsable) VALUES (?, ?, ?, ?, ?, ?)',
    [idChecklist, subtitulo, descripcion, orden ?? 0, enlace_drive, id_responsable],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: results.insertId, mensaje: 'Item añadido correctamente' });
    }
  );
});

// GET /api/operativa/simulaciones/:id/checklists/:idChecklist/items — obtener items
router.get('/simulaciones/:id/checklists/:idChecklist/items', auth, (req, res) => {
  db.query(
    `SELECT id, subtitulo, descripcion, orden, enlace_drive, responsable_nombre
     FROM checklist_items
     WHERE id_checklist = ?
     ORDER BY orden ASC`,
    [req.params.idChecklist],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// POST /api/operativa/simulaciones/:id/checklists/:idChecklist/iniciar
router.post('/simulaciones/:id/checklists/:idChecklist/iniciar', auth, (req, res) => {
  const idSimulacion = req.params.id;
  const idChecklist = req.params.idChecklist;
  const idUsuario = req.usuario.id;

  db.query(
    `SELECT id FROM checklist_ejecuciones
     WHERE id_simulacion = ? AND id_checklist = ? AND id_usuario = ?
     LIMIT 1`,
    [idSimulacion, idChecklist, idUsuario],
    (err, existentes) => {
      if (err) return res.status(500).json({ error: err.message });

      if (existentes.length > 0) {
        return res.json({ id_ejecucion: existentes[0].id, mensaje: 'Ya existía' });
      }

      db.query(
        `INSERT INTO checklist_ejecuciones (id_simulacion, id_checklist, id_usuario, estado)
         VALUES (?, ?, ?, 'en_curso')`,
        [idSimulacion, idChecklist, idUsuario],
        (err, result) => {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({ id_ejecucion: result.insertId, mensaje: 'Ejecución creada' });
        }
      );
    }
  );
});

// PUT /api/operativa/simulaciones/:id/checklists/:idChecklist/items/:idItem/estado
router.put('/simulaciones/:id/checklists/:idChecklist/items/:idItem/estado', auth, (req, res) => {
  const idSimulacion = req.params.id;
  const idChecklist = req.params.idChecklist;
  const idItem = req.params.idItem;
  const idUsuario = req.usuario.id;
  const { completado } = req.body;

  db.query(
    `SELECT id FROM checklist_ejecuciones
     WHERE id_simulacion = ? AND id_checklist = ? AND id_usuario = ?
     LIMIT 1`,
    [idSimulacion, idChecklist, idUsuario],
    (err, ejecuciones) => {
      if (err) return res.status(500).json({ error: err.message });
      if (ejecuciones.length === 0) return res.status(400).json({ error: 'Inicia el checklist primero' });

      const idEjecucion = ejecuciones[0].id;

      db.query(
        `INSERT INTO checklist_items_estado (id_ejecucion, id_item, completado, completado_at)
         VALUES (?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE completado = VALUES(completado), completado_at = NOW()`,
        [idEjecucion, idItem, completado ? 1 : 0],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ mensaje: completado ? 'Marcado como completado' : 'Marcado como pendiente' });
        }
      );
    }
  );
});

// GET /api/operativa/simulaciones/:id/checklists/:idChecklist/items-estado
router.get('/simulaciones/:id/checklists/:idChecklist/items-estado', auth, (req, res) => {
  const idSimulacion = req.params.id;
  const idChecklist = req.params.idChecklist;
  const idUsuario = req.usuario.id;

  db.query(
    `SELECT id FROM checklist_ejecuciones
     WHERE id_simulacion = ? AND id_checklist = ? AND id_usuario = ?
     LIMIT 1`,
    [idSimulacion, idChecklist, idUsuario],
    (err, ejecuciones) => {
      if (err) return res.status(500).json({ error: err.message });
      if (ejecuciones.length === 0) return res.json([]);

      const idEjecucion = ejecuciones[0].id;

      db.query(
        `SELECT
          ci.id,
          ci.subtitulo,
          ci.descripcion,
          ci.orden,
          ci.enlace_drive,
          ci.responsable_nombre,
          COALESCE(cie.completado, 0) AS completado,
          cie.completado_at
        FROM checklist_items ci
        LEFT JOIN checklist_items_estado cie
          ON cie.id_item = ci.id AND cie.id_ejecucion = ?
        WHERE ci.id_checklist = ?
        ORDER BY ci.orden ASC`,
        [idEjecucion, idChecklist],
        (err, items) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ id_ejecucion: idEjecucion, items });
        }
      );
    }
  );
});

// DELETE Limpiar los checklist
router.delete('/simulaciones/:id/checklists/:idChecklist/limpiar', auth, (req, res) => {
  const idSimulacion = req.params.id;
  const idChecklist = req.params.idChecklist;
  const idUsuario = req.usuario.id;

  db.query(
    `DELETE cie FROM checklist_items_estado cie
     JOIN checklist_ejecuciones ce ON ce.id = cie.id_ejecucion
     WHERE ce.id_simulacion = ? AND ce.id_checklist = ? AND ce.id_usuario = ?`,
    [idSimulacion, idChecklist, idUsuario],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      db.query(
        `DELETE FROM checklist_ejecuciones
         WHERE id_simulacion = ? AND id_checklist = ? AND id_usuario = ?`,
        [idSimulacion, idChecklist, idUsuario],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ mensaje: 'Checklist limpiado correctamente' });
        }
      );
    }
  );
});

module.exports = router;

