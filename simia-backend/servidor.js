// CONEXIÓN CON BASE DE DATOS

const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());          // permite peticiones desde la app móvil
app.use(express.json()); // entiende JSON

// Conexión a MariaDB
const db = require('./config/database');

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ mensaje: '🚀 Servidor SimIA corriendo' });
});

// Rutas de la API
// Usuarios
app.use('/api/usuarios', require('./routes/usuarios'));
// Autenticación
app.use('/api/auth', require('./routes/auth'));
// Admin
app.use('/api/admin', require('./routes/admin'));
// Formaciones
app.use('/api/formaciones', require('./routes/formaciones'));

// Puerto
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});

