const router = require('express').Router();
const db     = require('../config/database');
const auth   = require('../middleware/auth');

// GET api/proyectos - obtener todos los proyectos
router.get('/', auth, (req, res) => {
    db.query('SELECT * FROM proyectos_repositorio', (err, results) => {
        if (err) return res.status(500).json({error: err.message});
        if (results.length === 0) return res.status(404).json({error: 'Proyectos no encontrados'});
        res.json(results);
    })
})

module.exports = router;