const router = require('express').Router();
const db     = require('../config/database');
const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const auth = require('../middleware/auth');
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { nombre, password } = req.body;

  // 1. Comprobar que llegan los datos
  if (!nombre || !password) {
    return res.status(400).json({ error: 'Nombre y password son obligatorios' });
  }

  try {
    // 2. Buscar el usuario por nombre
    db.query(
        `SELECT u.*, r.nombre as rol
        FROM usuarios u
        JOIN usuarios_roles ur ON u.id = ur.id_usuario
        JOIN roles r ON ur.id_rol = r.id
        WHERE u.nombre = ?
        `, 
        [nombre], 
        async (err, results) => {

      if (err) return res.status(500).json({ error: err.message });

      // 3. Si no existe el usuario
      if (results.length === 0) {
        return res.status(401).json({ error: 'Nombre o contraseña incorrectos' });
      }

      const usuario = results[0];

      // 4. Comprobar la contraseña
      const passwordCorrecta = await bcrypt.compare(password, usuario.password);
      if (!passwordCorrecta) {
        return res.status(401).json({ error: 'Nombre o contraseña incorrectos' });
      }

      // 5. Generar el token JWT
      const token = jwt.sign(
        { id: usuario.id, email: usuario.nombre, rol: usuario.rol },
        process.env.JWT_SECRET || 'simia_secret',
        { expiresIn: '8h' }
      );

      // 6. Devolver el token y datos básicos del usuario
      res.json({
        token,
        usuario: {
          id:       usuario.id,
          nombre:   usuario.nombre,
          apellidos: usuario.apellidos,
          email:    usuario.email,
          rol: usuario.rol
        }
      });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/registro
router.post('/registro', async (req, res) => {
  const { nombre, apellidos, email, password } = req.body;

  // 1. Comprobar que llegan los datos
  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Nombre, email y password son obligatorios' });
  }

  try {
    // 2. Comprobar que el email no existe ya
    db.query('SELECT id FROM usuarios WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      if (results.length > 0) {
        return res.status(400).json({ error: 'El email ya está registrado' });
      }

      // 3. Hashear la contraseña
      const passwordHash = await bcrypt.hash(password, 10);

      // 4. Crear el usuario con perfil externo (id_rol = 5)
      db.query(
        'INSERT INTO usuarios (nombre, apellidos, email, password) VALUES (?, ?, ?, ?)',
        [nombre, apellidos, email, passwordHash],
        (err, results) => {
          if (err) return res.status(500).json({ error: err.message });

          const idUsuario = results.insertId;

          // 5. Asignar perfil externo automáticamente
          db.query(
            'INSERT INTO usuarios_roles (id_usuario, id_rol) VALUES (?, 5)',
            [idUsuario],
            async (err) => {
              if (err) return res.status(500).json({ error: err.message });

              // Enviar email de bienvenida
              await resend.emails.send({
                from: 'SimIA Suit <onboarding@resend.dev>',
                to: email,
                subject: '¡Bienvenido a SimIA Suit!',
                html: `
                  <h2>¡Hola, ${nombre}!</h2>
                  <p>Tu cuenta ha sido creada correctamente en <strong>SimIA Suit</strong>.</p>
                  <p>Ya puedes acceder con tu usuario y contraseña.</p>
                  <br/>
                  <p>Si necesitas acceso a más módulos, puedes solicitarlo desde la app.</p>
                  <br/>
                  <p style="color: #999; font-size: 12px;">SimIA Suit — Innovación, simulación clínica y tecnología al servicio de la salud</p>
                `
              });

              res.status(201).json({ mensaje: 'Usuario registrado correctamente como externo' });
            }
          );
        }
      );
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/solicitar-perfil
router.post('/solicitar-perfil', auth, async (req, res) => {
  const { perfil_solicitado, motivo } = req.body;

  if (!perfil_solicitado) {
    return res.status(400).json({ error: 'El perfil solicitado es obligatorio' });
  }

  try {
    db.query(
      'INSERT INTO solicitudes_perfil (id_usuario, perfil_solicitado, motivo) VALUES (?, ?, ?)',
      [req.usuario.id, perfil_solicitado, motivo],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ mensaje: 'Solicitud enviada correctamente, pendiente de aprobación' });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST Recuperar contraseña
router.post('/recuperar-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'El email es obligatorio' });

  try {
    db.query('SELECT * FROM usuarios WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(404).json({ error: 'No existe ningún usuario con ese email' });

      const codigo = Math.floor(100000 + Math.random() * 900000).toString();
      const expira = new Date(Date.now() + 15 * 60 * 1000);

      db.query(
        'UPDATE usuarios SET reset_codigo = ?, reset_expira = ? WHERE email = ?',
        [codigo, expira, email],
        async (err, result) => {
          console.log('Filas actualizadas:', result?.affectedRows);
          if (err) return res.status(500).json({ error: err.message });

          await resend.emails.send({
            from: 'SimIA Suit <onboarding@resend.dev>',
            to: email,
            subject: 'Recupera tu contraseña — SimIA Suit',
            html: `
              <h2>Recuperación de contraseña</h2>
              <p>Tu código de verificación es:</p>
              <h1 style="letter-spacing: 8px; color: #1a1a2e;">${codigo}</h1>
              <p>Este código expira en <strong>15 minutos</strong>.</p>
              <p>Si no has solicitado este cambio, ignora este email.</p>
            `
          });

          res.json({ mensaje: 'Email enviado correctamente' });
        }
      );
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/verificar-codigo
router.post('/verificar-codigo', (req, res) => {
  const { email, codigo } = req.body;
  
  console.log('Email recibido:', email);
  console.log('Código recibido:', codigo);
  
  db.query(
    'SELECT email, reset_codigo, reset_expira FROM usuarios WHERE email = ?',
    [email],
    (err, results) => {
      console.log('Usuario encontrado:', results);
      
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(400).json({ error: 'Código incorrecto o expirado' });
      
      res.json({ mensaje: 'debug', data: results[0] });
    }
  );
});

// POST /api/auth/cambiar-password
router.post('/cambiar-password', async (req, res) => {
  const { email, codigo, nuevaPassword } = req.body;

  console.log('Email: ', email);
  console.log('Codigo: ', codigo);
  console.log('Nueva password: ', nuevaPassword);

  db.query(
    'SELECT * FROM usuarios WHERE email = ? AND reset_codigo = ? AND reset_expira > NOW()',
    [email, codigo],
    async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(400).json({ error: 'Código incorrecto o expirado' });

      const passwordHash = await bcrypt.hash(nuevaPassword, 10);
      db.query(
        'UPDATE usuarios SET password = ?, reset_codigo = NULL, reset_expira = NULL WHERE email = ?',
        [passwordHash, email],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ mensaje: 'Contraseña cambiada correctamente' });
        }
      );
    }
  );
});

router.post('/google', async (req, res) => {
  const { accessToken } = req.body;
  
  try {
    const googleRes = await fetch('https://www.googleapis.com/userinfo/v2/me', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const googleUser = await googleRes.json();

    if (!googleUser.email) return res.status(400).json({ error: 'No se pudo obtener el email de Google' });

    db.query(
      `SELECT u.*, r.nombre as rol
       FROM usuarios u
       JOIN usuarios_roles ur ON u.id = ur.id_usuario
       JOIN roles r ON ur.id_rol = r.id
       WHERE u.email = ?`,
      [googleUser.email],
      async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        let usuario;

        if (results.length > 0) {
          usuario = results[0];
        } else {
          const insertResult = await new Promise((resolve, reject) => {
            db.query(
              'INSERT INTO usuarios (nombre, apellidos, email, password) VALUES (?, ?, ?, ?)',
              [googleUser.given_name, googleUser.family_name, googleUser.email, ''],
              (err, result) => err ? reject(err) : resolve(result)
            );
          });

          const idUsuario = insertResult.insertId;

          await new Promise((resolve, reject) => {
            db.query(
              'INSERT INTO usuarios_roles (id_usuario, id_rol) VALUES (?, 5)',
              [idUsuario],
              (err) => err ? reject(err) : resolve(null)
            );
          });

          usuario = { id: idUsuario, nombre: googleUser.given_name, apellidos: googleUser.family_name, email: googleUser.email, rol: 'externo' };
        }

        const token = jwt.sign(
          { id: usuario.id, email: usuario.email, rol: usuario.rol },
          process.env.JWT_SECRET || 'simia_secret',
          { expiresIn: '8h' }
        );

        res.json({
          token,
          usuario: {
            id: usuario.id,
            nombre: usuario.nombre,
            apellidos: usuario.apellidos,
            email: usuario.email,
            rol: usuario.rol
          }
        });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
