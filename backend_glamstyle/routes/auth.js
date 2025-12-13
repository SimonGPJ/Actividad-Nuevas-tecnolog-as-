// routes/auth.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcryptjs');

// Registro (opcional) - útil para crear usuarios desde frontend
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: 'Faltan datos' });

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, hashed]
    );
    return res.status(201).json({ ok: true, id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Usuario o correo ya existe' });
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Error en servidor' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Faltan datos' });

    const [rows] = await pool.execute('SELECT id, username, password_hash FROM users WHERE username = ? LIMIT 1', [username]);
    if (!rows.length) return res.status(401).json({ error: 'Credenciales inválidas' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Credenciales inválidas' });

    // Guardar datos mínimos en la sesión
    req.session.userId = user.id;
    req.session.username = user.username;

    return res.json({ ok: true, username: user.username });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Error en servidor' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'No se pudo cerrar sesión' });
    }
    // Borrar la cookie con el mismo nombre que definiste en server.js (name: 'sid')
    res.clearCookie('sid', { path: '/' });
    return res.json({ ok: true });
  });
});


// Endpoint para verificar sesión
router.get('/me', (req, res) => {
  if (req.session && req.session.userId) {
    return res.json({ logged: true, username: req.session.username });
  }
  return res.status(401).json({ logged: false });
});

module.exports = router;
