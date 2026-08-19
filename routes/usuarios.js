const express = require('express');
const bcrypt = require('bcrypt'); // si usas contraseñas encriptadas

module.exports = (pool) => {
  const router = express.Router();

  // Crear usuario
  router.post('/', async (req, res) => {
    const { nombre, contraseña } = req.body;
    const hashedPassword = await bcrypt.hash(contraseña, 10);

    const result = await pool.query(
      'INSERT INTO usuarios (nombre, contraseña) VALUES ($1, $2) RETURNING *',
      [nombre, hashedPassword]
    );
    res.json(result.rows[0]);
  });

  // Login usuario
  router.post('/login', async (req, res) => {
    const { nombre, contraseña } = req.body;

    try {
      const result = await pool.query(
        'SELECT * FROM usuarios WHERE nombre = $1',
        [nombre]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ mensaje: 'Usuario no encontrado' });
      }

      const usuario = result.rows[0];
      const match = await bcrypt.compare(contraseña, usuario.contraseña);

      if (!match) {
        return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
      }

      // Opcional: devolver también inventarios del usuario
      const inventarios = await pool.query(
        'SELECT * FROM inventarios WHERE id_usuario = $1',
        [usuario.id]
      );

      res.json({
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre
        },
        inventarios: inventarios.rows
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  return router;
};





