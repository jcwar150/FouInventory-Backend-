const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../db'); // tu conexión a PostgreSQL

// Crear usuario
router.post('/', async (req, res) => {
  const { nombre, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    'INSERT INTO usuarios (nombre, password) VALUES ($1, $2) RETURNING *',
    [nombre, hashedPassword]
  );

  res.json(result.rows[0]);
});

// Login usuario
router.post('/login', async (req, res) => {
  const { nombre, password } = req.body;

  const result = await pool.query('SELECT * FROM usuarios WHERE nombre = $1', [nombre]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  const usuario = result.rows[0];
  const match = await bcrypt.compare(password, usuario.password);

  if (!match) {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }

  res.json({ usuario });
});

// 🔎 Nuevo: listar todos los usuarios
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, nombre FROM usuarios');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

module.exports = router;





