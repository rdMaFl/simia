const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const { drive, docs } = require('../config/google');

// POST /api/partes
router.post('/', auth, async (req, res) => {
  const { id_simulador, fecha, tipo, subtipo, descripcion, costes } = req.body;

  try {
    db.query(
      `INSERT INTO partes (id_simulador, id_encargado, fecha, tipo, subtipo, descripcion, costes_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id_simulador, req.usuario.id, fecha, tipo, subtipo, descripcion, JSON.stringify(costes ?? [])],

      async (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        // Al crear un nuevo parte se actualiza el contador de días a 0 (solo para el tipo preventivo)
        if (tipo === "preventivo") {
            db.query('UPDATE simuladores SET dias_sin_mantenimiento = 0, ultimo_mantenimiento = NOW() WHERE id = ?',
                [id_simulador]
            );
        }

        db.query('SELECT nombre FROM simuladores WHERE id = ?', [id_simulador], async (err, sims) => {
          if (err) return res.status(500).json({ error: err.message });

          db.query('SELECT nombre, apellidos FROM usuarios WHERE id = ?', [req.usuario.id], async (err, users) => {
            if (err) return res.status(500).json({ error: err.message });

            const nombreSimulador = sims[0]?.nombre ?? 'Simulador';
            const nombreEncargado = `${users[0]?.nombre ?? ''} ${users[0]?.apellidos ?? ''}`.trim();
            const fechaFormateada = new Date(fecha).toISOString().slice(0, 10).replace(/-/g, '_');
            const nombreArchivo = `${fechaFormateada}_${tipo}_${nombreSimulador}`;

            const total = (costes ?? []).reduce((acc, c) => acc + (c.cantidad * c.coste), 0);

            // Generar reemplazos para cada fila de costes (máximo 5)
            const costesRequests = [];
            for (let i = 0; i < 5; i++) {
              const c = (costes ?? [])[i];
              costesRequests.push(
                { replaceAllText: { containsText: { text: `{{MATERIAL_${i+1}}}`, matchCase: true }, replaceText: c ? c.material : '' } },
                { replaceAllText: { containsText: { text: `{{CANTIDAD_${i+1}}}`, matchCase: true }, replaceText: c ? String(c.cantidad) : '' } },
                { replaceAllText: { containsText: { text: `{{COSTE_${i+1}}}`, matchCase: true }, replaceText: c ? `${c.coste}€` : '' } }
              );
            }

            try {
              // 1. Copiar la plantilla
              const copia = await drive.files.copy({
                fileId: process.env.GOOGLE_DRIVE_PLANTILLA_PARTE_ID,
                requestBody: {
                  name: nombreArchivo,
                  parents: [process.env.GOOGLE_DRIVE_PARTES_FOLDER_ID]
                }
              });

              const docId = copia.data.id;

              // 2. Reemplazar marcadores
              await docs.documents.batchUpdate({
                documentId: docId,
                requestBody: {
                  requests: [
                    { replaceAllText: { containsText: { text: '{{FECHA}}', matchCase: true }, replaceText: fecha } },
                    { replaceAllText: { containsText: { text: '{{SIMULADOR}}', matchCase: true }, replaceText: nombreSimulador } },
                    { replaceAllText: { containsText: { text: '{{ENCARGADO}}', matchCase: true }, replaceText: nombreEncargado } },
                    { replaceAllText: { containsText: { text: '{{TIPO}}', matchCase: true }, replaceText: tipo } },
                    { replaceAllText: { containsText: { text: '{{SUBTIPO}}', matchCase: true }, replaceText: subtipo } },
                    { replaceAllText: { containsText: { text: '{{DESCRIPCION}}', matchCase: true }, replaceText: descripcion } },
                    { replaceAllText: { containsText: { text: '{{TOTAL}}', matchCase: true }, replaceText: `${total}€` } },
                    ...costesRequests
                  ]
                }
              });
              
              // 3. Actualizar BD con enlace
              const driveUrl = `https://docs.google.com/document/d/${docId}`;
              db.query('UPDATE partes SET drive_url = ? WHERE id = ?', [driveUrl, result.insertId]);

              res.status(201).json({
                id: result.insertId,
                mensaje: 'Parte creado y guardado en Drive correctamente',
                drive_url: driveUrl
              });

            } catch (driveErr) {
              res.status(201).json({
                id: result.insertId,
                mensaje: 'Parte creado en BD pero falló Drive',
                error_drive: driveErr.message
              });
            }
          });
        });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.get('/', auth, (req, res) => {
  const { id_simulador } = req.query;
  const query = id_simulador
    ? `SELECT p.*, s.nombre as simulador_nombre, u.nombre as encargado_nombre
       FROM partes p
       LEFT JOIN simuladores s ON s.id = p.id_simulador
       LEFT JOIN usuarios u ON u.id = p.id_encargado
       WHERE p.id_simulador = ?
       ORDER BY p.fecha DESC`
    : `SELECT p.*, s.nombre as simulador_nombre, u.nombre as encargado_nombre
       FROM partes p
       LEFT JOIN simuladores s ON s.id = p.id_simulador
       LEFT JOIN usuarios u ON u.id = p.id_encargado
       ORDER BY p.fecha DESC`;

  db.query(query, id_simulador ? [id_simulador] : [], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// DELETE /api/partes/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    // 1. Obtener el drive_url antes de eliminar
    db.query('SELECT drive_url FROM partes WHERE id = ?', [req.params.id], async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      const driveUrl = results[0]?.drive_url;

      // 2. Eliminar de BD
      db.query('DELETE FROM partes WHERE id = ?', [req.params.id], async (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // 3. Eliminar de Drive si tiene URL
        if (driveUrl) {
          try {
            // Extraer el ID del documento de la URL
            const docId = driveUrl.replace('https://docs.google.com/document/d/', '').split('/')[0];
            await drive.files.delete({ fileId: docId });
          } catch (driveErr) {
            console.error('Error eliminando de Drive:', driveErr.message);
            // No falla aunque no se elimine de Drive
          }
        }

        res.json({ mensaje: 'Parte eliminado correctamente' });
      });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;