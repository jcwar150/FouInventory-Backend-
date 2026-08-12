const express = require('express');

module.exports = (pool) => {
  console.log("📂 Archivo usuarios.js cargado");
  const router = express.Router();

  // Listar todos los usuarios
  router.get('/', async (req, res) => {
    console.log("➡️ Entró a GET /usuarios");
    try {
      const result = await pool.query('SELECT * FROM usuarios');
      console.log("✅ Usuarios obtenidos:", result.rows);
      res.json(result.rows);
    } catch (err) {
      console.error("❌ Error en GET /usuarios:", err);
      res.status(500).json({ error: 'Error al obtener usuarios' });
    }
  });

  // Crear usuario
  router.post('/', async (req, res) => {
    console.log("➡️ Entró a POST /usuarios con body:", req.body);
    const { nombre, contraseña } = req.body;
    try {
      const result = await pool.query(
        'INSERT INTO usuarios (nombre, contraseña) VALUES ($1, $2) RETURNING *',
        [nombre, contraseña]
      );
      console.log("✅ Usuario creado:", result.rows[0]);
      res.json(result.rows[0]);
    } catch (err) {
      console.error("❌ Error en POST /usuarios:", err);
      res.status(500).json({ error: 'Error al crear usuario' });
    }
  });

  // Actualizar usuario
  router.put('/:id', async (req, res) => {
    console.log("➡️ Entró a PUT /usuarios con params:", req.params, "body:", req.body);
    const { id } = req.params;
    const { nombre, contraseña } = req.body;
    try {
      const result = await pool.query(
        'UPDATE usuarios SET nombre=$1, contraseña=$2 WHERE id=$3 RETURNING *',
        [nombre, contraseña, id]
      );
      console.log("✅ Usuario actualizado:", result.rows[0]);
      res.json(result.rows[0]);
    } catch (err) {
      console.error("❌ Error en PUT /usuarios:", err);
      res.status(500).json({ error: 'Error al actualizar usuario' });
    }
  });

  // Eliminar usuario
  router.delete('/:id', async (req, res) => {
    console.log("➡️ Entró a DELETE /usuarios con params:", req.params);
    const { id } = req.params;
    try {
      await pool.query('DELETE FROM usuarios WHERE id=$1', [id]);
      console.log("✅ Usuario eliminado con id:", id);
      res.json({ message: 'Usuario eliminado' });
    } catch (err) {
      console.error("❌ Error en DELETE /usuarios:", err);
      res.status(500).json({ error: 'Error al eliminar usuario' });
    }
  });

  // Login (verificación)
  router.post('/login', async (req, res) => {
    console.log("➡️ Entró a POST /usuarios/login con body:", req.body);
    const { nombre, contraseña } = req.body;
    try {
      const result = await pool.query(
        'SELECT * FROM usuarios WHERE nombre=$1 AND contraseña=$2',
        [nombre, contraseña]
      );
      console.log("🔎 Resultado login:", result.rows);
      if (result.rows.length === 0) {
        console.warn("⚠️ Credenciales inválidas para usuario:", nombre);
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }
      console.log("✅ Login exitoso:", result.rows[0]);
      res.json({ message: 'Login exitoso', usuario: result.rows[0] });
    } catch (err) {
      console.error("❌ Error en POST /usuarios/login:", err);
      res.status(500).json({ error: 'Error al verificar usuario' });
    }
  });

  return router;
};





