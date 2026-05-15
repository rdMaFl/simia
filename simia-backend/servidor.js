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
const { requirements } = require('cordova');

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
// Operativa diaria
app.use('/api/operativa', require('./routes/operativa'));
// Proyectos
app.use('/api/proyectos', require('./routes/proyectos'));
// Social
app.use('/api/social', require('./routes/social'));
// Estudiante
app.use('/api/estudiante', require('./routes/estudiante'));
// Mantenimiento
app.use('/api/mantenimiento', require('./routes/mantenimiento'));

// Ruta temporal para obtener el refresh token -> ELIMINADA TEMPORALMENTE
// app.get('/auth/callback', async (req, res) => {
//   const { google } = require('googleapis');
//   const oauth2Client = new google.auth.OAuth2(
//     process.env.GOOGLE_CLIENT_ID,
//     process.env.GOOGLE_CLIENT_SECRET,
//     process.env.GOOGLE_REDIRECT_URI
//   );

//   const { code } = req.query;
//   const { tokens } = await oauth2Client.getToken(code);
//   console.log('REFRESH TOKEN:', tokens.refresh_token);
//   console.log('ACCESS TOKEN:', tokens.access_token);
//   res.json(tokens);
// });

// Rutas
const partesRoutes = require('./routes/partes');
app.use('/api/partes', partesRoutes);

// Puerto
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});

const cron = require('node-cron');

// Ejecutar cada día a medianoche
cron.schedule('0 0 * * *', () => {
  console.log('Actualizando días sin mantenimiento...');
  db.query(
    'UPDATE simuladores SET dias_sin_mantenimiento = dias_sin_mantenimiento + 1',
    (err) => {
      if (err) console.error('Error actualizando días:', err.message);
      else console.log('✅ Días actualizados correctamente');
    }
  );
});
