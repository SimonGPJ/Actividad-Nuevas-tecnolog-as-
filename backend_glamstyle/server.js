const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const authRoutes = require('./routes/auth');

const app = express();

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5500';
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

// CORS: permitir credenciales y origen del frontend
app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true,
}));

// Session config
app.use(session({
  name: 'sid',
  secret: process.env.SESSION_SECRET || 'secreto-corto',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false, // cambiar a true en producción (con HTTPS)
    maxAge: 1000 * 60 * 60 * 24 // 1 día
  }
}));

app.use('/api/auth', authRoutes);

// Ruta base para comprobar servidor
app.get('/', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`API escuchando en http://localhost:${PORT}`));
const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
const authRoutes = require('./routes/auth');

require('dotenv').config();

const app = express();

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5500';
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

// 🔹 CORS
app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true,
}));

// 🔹 Session
app.use(session({
  name: 'sid',
  secret: process.env.SESSION_SECRET || 'secreto-corto',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false, // Azure Free igual funciona así
    maxAge: 1000 * 60 * 60 * 24
  }
}));

// 🔹 ARCHIVOS ESTÁTICOS (HTML, CSS, JS, IMG)
app.use(express.static(path.join(__dirname, 'public')));

// 🔹 RUTAS API
app.use('/api/auth', authRoutes);

// 🔹 RUTA PRINCIPAL → INDEX.HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 🔹 TEST API (opcional)
app.get('/api/test', (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});
