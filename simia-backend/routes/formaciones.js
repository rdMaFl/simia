const router = require('express').Router();
const db     = require('../config/database');
const auth   = require('../middleware/auth');

// GET /api/formaciones — obtener todas las formaciones
router.get('/', auth, (req, res) => {
  const esAdmin = req.usuario.rol === 'administrador';

  const query = esAdmin
  ? 'SELECT * FROM formaciones ORDER BY fecha ASC'
  : 'SELECT * FROM formaciones WHERE activo = 1 ORDER BY fecha ASC';

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST /api/formaciones — crear formación
router.post('/', auth, (req, res) => {
  const { titulo, tipo, fecha } = req.body;
  if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });

  // 1. Crear la formación
  db.query(
    'INSERT INTO formaciones (titulo, tipo, fecha) VALUES (?, ?, ?)',
    [titulo, tipo ?? null, fecha ?? null],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      const idNuevaFormacion = result.insertId;

      // 2. Obtener plantillas
      db.query('SELECT * FROM checklist_plantillas', (err, plantillas) => {
        if (err) return res.status(500).json({ error: err.message });
        if (plantillas.length === 0) {
          return res.status(201).json({ id: idNuevaFormacion, mensaje: 'Formación creada sin checklists' });
        }

        let completados = 0;
        plantillas.forEach((plantilla) => {

          // 3. Crear checklist por cada plantilla
          db.query(
            'INSERT INTO checklists (titulo, descripcion, id_creador, activo) VALUES (?, ?, ?, 1)',
            [plantilla.titulo, plantilla.descripcion, req.usuario.id],
            (err, nuevoChecklist) => {
              if (err) return;

              const idNuevoChecklist = nuevoChecklist.insertId;

              // 4. Vincular a la formación
              db.query(
                'INSERT INTO formaciones_checklists (id_formacion, id_checklist) VALUES (?, ?)',
                [idNuevaFormacion, idNuevoChecklist]
              );

              // 5. Copiar items de la plantilla
              db.query(
                'SELECT * FROM checklist_plantillas_items WHERE id_plantilla = ? ORDER BY orden ASC',
                [plantilla.id],
                (err, items) => {
                  if (err) return;

                  if (items.length === 0) {
                    completados++;
                    if (completados === plantillas.length) {
                      res.status(201).json({ id: idNuevaFormacion, mensaje: 'Formación creada correctamente' });
                    }
                    return;
                  }

                  let itemsCompletados = 0;
                  items.forEach((item) => {
                    db.query(
                      'INSERT INTO checklist_items (id_checklist, descripcion, orden) VALUES (?, ?, ?)',
                      [idNuevoChecklist, item.descripcion, item.orden],
                      () => {
                        itemsCompletados++;
                        if (itemsCompletados === items.length) {
                          completados++;
                          if (completados === plantillas.length) {
                            res.status(201).json({ id: idNuevaFormacion, mensaje: 'Formación creada correctamente' });
                          }
                        }
                      }
                    );
                  });
                }
              );
            }
          );
        });
      });
    }
  );
});

// GET /api/formaciones/:id — obtener una formacion
router.get('/:id', auth, (req, res) => {
  db.query('SELECT * FROM formaciones WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Formación no encontrada' });
    res.json(results[0]);
  });
});

// PUT /api/formaciones/:id — editar formacion
router.put('/:id', auth, (req, res) => {
  const { titulo, descripcion, tipo, activo } = req.body;

  const campos = [];
  const valores = [];

  if (titulo !== undefined)      { campos.push('titulo = ?');      valores.push(titulo); }
  if (descripcion !== undefined) { campos.push('descripcion = ?'); valores.push(descripcion); }
  if (tipo !== undefined)        { campos.push('tipo = ?');        valores.push(tipo); }
  if (activo !== undefined)      { campos.push('activo = ?');      valores.push(activo); }

  if (campos.length === 0) return res.status(400).json({ error: 'No hay campos para actualizar' });

  valores.push(req.params.id);

  db.query(
    `UPDATE formaciones SET ${campos.join(', ')} WHERE id = ?`,
    valores,
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Formación actualizada correctamente' });
    }
  );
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

// GET /api/formaciones/:id/checklists — obtener checklists de una formación
router.get('/:id/checklists', auth, (req, res) => {
  db.query(
    `SELECT 
      c.id,
      c.titulo,
      c.descripcion,
      c.activo,
      c.created_at
    FROM formaciones_checklists fc
    JOIN checklists c ON fc.id_checklist = c.id
    WHERE fc.id_formacion = ?
      AND c.activo = 1
    ORDER BY c.created_at ASC`,
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// GET /api/formaciones/:id/checklists/:idChecklist/items — obtener items de un checklist
router.get('/:id/checklists/:idChecklist/items', auth, (req, res) => {
  db.query(
    `SELECT
      ci.id,
      ci.id_checklist,
      ci.id_responsable,
      ci.responsable_nombre,
      ci.descripcion,
      ci.orden,
      ci.enlace_drive
    FROM checklist_items ci
    WHERE ci.id_checklist = ?
    ORDER BY ci.orden ASC`,
    [req.params.idChecklist],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// GET /api/formaciones/:id/checklists/:idChecklist/items-estado
router.get('/:id/checklists/:idChecklist/items-estado', auth, (req, res) => {
  const idFormacion = req.params.id;
  const idChecklist = req.params.idChecklist;
  const idUsuario = req.usuario.id;

  db.query(
    `SELECT id 
     FROM checklist_ejecuciones
     WHERE id_formacion = ? AND id_checklist = ? AND id_usuario = ?
     LIMIT 1`,
    [idFormacion, idChecklist, idUsuario],
    (err, ejecuciones) => {
      if (err) return res.status(500).json({ error: err.message });

      if (ejecuciones.length === 0) {
        return res.json([]);
      }

      const idEjecucion = ejecuciones[0].id;

      db.query(
        `SELECT
          ci.id,
          ci.descripcion,
          ci.orden,
          ci.enlace_drive,
          ci.responsable_nombre,
          u.nombre AS responsable_nombre_usuario,
          u.apellidos AS responsable_apellidos,
          COALESCE(cie.completado, 0) AS completado,
          cie.completado_at
        FROM checklist_items ci
        LEFT JOIN usuarios u ON ci.id_responsable = u.id
        LEFT JOIN checklist_items_estado cie
          ON cie.id_item = ci.id
          AND cie.id_ejecucion = ?
        WHERE ci.id_checklist = ?
        ORDER BY ci.orden ASC`,
        [idEjecucion, idChecklist],
        (err, items) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({
            id_ejecucion: idEjecucion,
            items,
          });
        }
      );
    }
  );
});

// Crear la ejecución
// POST /api/formaciones/:id/checklists/:idChecklist/iniciar
router.post('/:id/checklists/:idChecklist/iniciar', auth, (req, res) => {
  const idFormacion = req.params.id;
  const idChecklist = req.params.idChecklist;
  const idUsuario = req.usuario.id;

  db.query(
    `SELECT id
     FROM checklist_ejecuciones
     WHERE id_formacion = ? AND id_checklist = ? AND id_usuario = ?
     LIMIT 1`,
    [idFormacion, idChecklist, idUsuario],
    (err, existentes) => {
      if (err) return res.status(500).json({ error: err.message });

      if (existentes.length > 0) {
        return res.json({
          id_ejecucion: existentes[0].id,
          mensaje: 'La ejecución ya existía',
        });
      }

      db.query(
        `INSERT INTO checklist_ejecuciones 
         (id_formacion, id_checklist, id_usuario, estado)
         VALUES (?, ?, ?, 'en_curso')`,
        [idFormacion, idChecklist, idUsuario],
        (err, result) => {
          if (err) return res.status(500).json({ error: err.message });

          res.status(201).json({
            id_ejecucion: result.insertId,
            mensaje: 'Ejecución creada correctamente',
          });
        }
      );
    }
  );
});

// PUT /api/formaciones/:id/checklists/:idChecklist/items/:idItem/estado
// Marcar una tarea como hecha / no hecha
router.put('/:id/checklists/:idChecklist/items/:idItem/estado', auth, (req, res) => {
  const idFormacion = req.params.id;
  const idChecklist = req.params.idChecklist;
  const idItem = req.params.idItem;
  const idUsuario = req.usuario.id;
  const { completado } = req.body || {};

  if (typeof completado === 'undefined') {
    return res.status(400).json({ error: 'El campo completado es obligatorio' });
  }

  db.query(
    `SELECT id
     FROM checklist_ejecuciones
     WHERE id_formacion = ? AND id_checklist = ? AND id_usuario = ?
     LIMIT 1`,
    [idFormacion, idChecklist, idUsuario],
    (err, ejecuciones) => {
      if (err) return res.status(500).json({ error: err.message });

      if (ejecuciones.length === 0) {
        return res.status(400).json({
          error: 'Primero debes iniciar el checklist',
        });
      }

      const idEjecucion = ejecuciones[0].id;

      db.query(
        `INSERT INTO checklist_items_estado 
         (id_ejecucion, id_item, completado, completado_at)
         VALUES (?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE 
           completado = VALUES(completado),
           completado_at = NOW()`,
        [idEjecucion, idItem, completado ? 1 : 0],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });

          res.json({
            mensaje: completado
              ? 'Tarea marcada como completada'
              : 'Tarea marcada como pendiente',
          });
        }
      );
    }
  );
});

// POST /api/formaciones/:id/checklists — crear checklist y vincularlo a la formación
router.post('/:id/checklists', auth, (req, res) => {
  const { titulo, descripcion } = req.body;
  const idFormacion = req.params.id;

  if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });

  // 1. Crear el checklist
  db.query(
    'INSERT INTO checklists (titulo, descripcion, id_creador, activo) VALUES (?, ?, ?, 0)',
    [titulo, descripcion, req.usuario.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      const idChecklist = results.insertId;

      // 2. Vincularlo a la formación
      db.query(
        'INSERT INTO formaciones_checklists (id_formacion, id_checklist) VALUES (?, ?)',
        [idFormacion, idChecklist],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({ id: idChecklist, mensaje: 'Checklist creado y vinculado correctamente' });
        }
      );
    }
  );
});

// POST /api/formaciones/:id/checklists/:idChecklist/items — añadir item al checklist
router.post('/:id/checklists/:idChecklist/items', auth, (req, res) => {
  const { descripcion, orden, enlace_drive, id_responsable } = req.body;
  const idChecklist = req.params.idChecklist;

  if (!descripcion) return res.status(400).json({ error: 'La descripción es obligatoria' });

  db.query(
    'INSERT INTO checklist_items (id_checklist, descripcion, orden, enlace_drive, id_responsable) VALUES (?, ?, ?, ?, ?)',
    [idChecklist, descripcion, orden ?? 0, enlace_drive, id_responsable],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: results.insertId, mensaje: 'Item añadido correctamente' });
    }
  );
});

// DELETE /api/formaciones/:id/checklists/:idChecklist/items/:idItem — eliminar item
router.delete('/:id/checklists/:idChecklist/items/:idItem', auth, (req, res) => {
  db.query('DELETE FROM checklist_items WHERE id = ?', [req.params.idItem], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Item eliminado correctamente' });
  });
});


// Actualizar el nombre del responsable
// PUT /api/formaciones/:id/checklists/:idChecklist/items/:idItem/responsable
router.put('/:id/checklists/:idChecklist/items/:idItem/responsable', auth, (req, res) => {
  const { responsable } = req.body;

  db.query(
    'UPDATE checklist_items SET responsable_nombre = ? WHERE id = ?',
    [responsable, req.params.idItem],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Responsable actualizado correctamente' });
    }
  );
});

// PUT /api/formaciones/:id/checklists/:idChecklist/items/:idItem/enlace
router.put('/:id/checklists/:idChecklist/items/:idItem/enlace', auth, (req, res) => {
  const { enlace_drive } = req.body;
  db.query(
    'UPDATE checklist_items SET enlace_drive = ? WHERE id = ?',
    [enlace_drive, req.params.idItem],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Enlace guardado correctamente' });
    }
  );
});

// DELETE
router.delete('/:id', auth, (req, res) => {
  db.query('DELETE FROM formaciones WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Formación eliminada correctamente' });
  });
});

// PUT /api/formaciones/:id/finalizar
router.put('/:id/finalizar', auth, (req, res) => {
  const finalizada = req.body?.finalizada ?? 1;
  db.query(
    'UPDATE formaciones SET finalizada = ? WHERE id = ?',
    [finalizada, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Formación actualizada correctamente' });
    }
  );
});

// DELETE /api/formaciones/:id/checklists/:idChecklist/limpiar
router.delete('/:id/checklists/:idChecklist/limpiar', auth, (req, res) => {
  const idFormacion = req.params.id;
  const idChecklist = req.params.idChecklist;
  const idUsuario = req.usuario.id;

  db.query(
    `DELETE cie FROM checklist_items_estado cie
     JOIN checklist_ejecuciones ce ON ce.id = cie.id_ejecucion
     WHERE ce.id_formacion = ? AND ce.id_checklist = ? AND ce.id_usuario = ?`,
    [idFormacion, idChecklist, idUsuario],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      db.query(
        `DELETE FROM checklist_ejecuciones 
         WHERE id_formacion = ? AND id_checklist = ? AND id_usuario = ?`,
        [idFormacion, idChecklist, idUsuario],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });

          // También limpiar responsable y enlace de los items
          db.query(
            `UPDATE checklist_items ci
             JOIN formaciones_checklists fc ON fc.id_checklist = ci.id_checklist
             SET ci.responsable_nombre = NULL, ci.enlace_drive = NULL
             WHERE fc.id_formacion = ? AND ci.id_checklist = ?`,
            [idFormacion, idChecklist],
            (err) => {
              if (err) return res.status(500).json({ error: err.message });
              res.json({ mensaje: 'Checklist limpiado correctamente' });
            }
          );
        }
      );
    }
  );
});

module.exports = router;