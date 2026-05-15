const router = require('express').Router();
const db     = require('../config/database');
const auth   = require('../middleware/auth');

// GET /api/admin/solicitudes — ver todas las solicitudes pendientes
router.get('/solicitudes', auth, (req, res) => {
  db.query(`
    SELECT 
      sp.id,
      u.nombre as usuario,
      u.email,
      r.nombre as perfil_solicitado,
      sp.motivo,
      sp.estado,
      sp.created_at
    FROM solicitudes_perfil sp
    JOIN usuarios u ON sp.id_usuario = u.id
    JOIN roles r ON sp.perfil_solicitado = r.id
    WHERE sp.estado = 'pendiente'
  `, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// PUT /api/admin/solicitudes/:id — aprobar o rechazar solicitud
router.put('/solicitudes/:id', auth, (req, res) => {
  const { estado } = req.body;

  if (!['aprobada', 'rechazada'].includes(estado)) {
    return res.status(400).json({ error: 'Estado debe ser aprobada o rechazada' });
  }

  // 1. Obtener la solicitud
  db.query('SELECT * FROM solicitudes_perfil WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Solicitud no encontrada' });

    const solicitud = results[0];

    // 2. Actualizar el estado de la solicitud
    db.query(
      'UPDATE solicitudes_perfil SET estado = ?, id_admin = ? WHERE id = ?',
      [estado, req.usuario.id, req.params.id],
      (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // 3. Si aprobada, cambiar el rol del usuario
        if (estado === 'aprobada') {
          db.query(
            'UPDATE usuarios_roles SET id_rol = ? WHERE id_usuario = ?',
            [solicitud.perfil_solicitado, solicitud.id_usuario],
            (err) => {
              if (err) return res.status(500).json({ error: err.message });
              res.json({ mensaje: 'Solicitud aprobada y perfil actualizado correctamente' });
            }
          );
        } else {
          res.json({ mensaje: 'Solicitud rechazada correctamente' });
        }
      }
    );
  });
});

// GET /api/admin/modulos — obtener estado de todos los módulos
router.get('/modulos', auth, (req, res) => {
  db.query('SELECT * FROM modulos_estado', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// PUT /api/admin/modulos/:key — bloquear/desbloquear módulo
router.put('/modulos/:key', auth, (req, res) => {
  const { activo } = req.body;
  db.query(
    'UPDATE modulos_estado SET activo = ? WHERE key_modulo = ?',
    [activo, req.params.key],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Módulo actualizado correctamente' });
    }
  );
});

module.exports = router;