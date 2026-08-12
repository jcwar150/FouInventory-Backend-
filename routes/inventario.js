const express = require('express');

module.exports = (pool) => {
  console.log("📂 Archivo inventario.js cargado");
  const router = express.Router();
  
  // Obtener todos los inventarios
router.get('/', async (req, res) => {
  console.log("➡️ Entró a GET /inventario (todos)");
  try {
    const result = await pool.query('SELECT * FROM inventario');
    console.log("✅ Inventarios obtenidos:", result.rows);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error en GET /inventario (todos):", err);
    res.status(500).json({ error: 'Error al obtener inventarios' });
  }
});
  // Obtener inventario de un usuario
  router.get('/:id_usuarios', async (req, res) => {
    console.log("➡️ Entró a GET /inventario con id_usuarios:", req.params.id_usuarios);
    const { id_usuarios } = req.params;
    try {
      const result = await pool.query(
        'SELECT * FROM inventario WHERE id_usuarios=$1',
        [id_usuarios]
      );
      console.log("✅ Inventario obtenido:", result.rows);
      res.json(result.rows);
    } catch (err) {
      console.error("❌ Error en GET /inventario:", err);
      res.status(500).json({ error: 'Error al obtener inventario' });
    }
  });

  // Insertar producto
  router.post('/', async (req, res) => {
    console.log("➡️ Entró a POST /inventario con body:", req.body);
    const { id_usuarios, nombre_producto, cantidad, categoria, image_url, cantidad_minima } = req.body;
    try {
      // Verificar que el usuario existe
      const userCheck = await pool.query('SELECT * FROM usuarios WHERE id=$1', [id_usuarios]);
      if (userCheck.rows.length === 0) {
        console.warn("⚠️ Usuario no existe:", id_usuarios);
        return res.status(400).json({ error: 'Usuario no existe' });
      }

      const result = await pool.query(
        'INSERT INTO inventario (id_usuarios, nombre_producto, cantidad, categoria, image_url, cantidad_minima) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
        [id_usuarios, nombre_producto, cantidad, categoria, image_url, cantidad_minima]
      );
      console.log("✅ Producto insertado:", result.rows[0]);
      res.json(result.rows[0]);
    } catch (err) {
      console.error("❌ Error en POST /inventario:", err);
      res.status(500).json({ error: 'Error al insertar producto' });
    }
  });

  // Actualizar producto
  router.put('/:id', async (req, res) => {
    console.log("➡️ Entró a PUT /inventario con params:", req.params, "body:", req.body);
    const { id } = req.params;
    const { nombre_producto, cantidad, categoria, image_url, cantidad_minima } = req.body;
    try {
      const result = await pool.query(
        'UPDATE inventario SET nombre_producto=$1, cantidad=$2, categoria=$3, image_url=$4, cantidad_minima=$5 WHERE id=$6 RETURNING *',
        [nombre_producto, cantidad, categoria, image_url, cantidad_minima, id]
      );
      console.log("✅ Producto actualizado:", result.rows[0]);
      res.json(result.rows[0]);
    } catch (err) {
      console.error("❌ Error en PUT /inventario:", err);
      res.status(500).json({ error: 'Error al actualizar producto' });
    }
  });

  // Eliminar producto
  router.delete('/:id', async (req, res) => {
    console.log("➡️ Entró a DELETE /inventario con params:", req.params);
    const { id } = req.params;
    try {
      await pool.query('DELETE FROM inventario WHERE id=$1', [id]);
      console.log("✅ Producto eliminado con id:", id);
      res.json({ message: 'Producto eliminado' });
    } catch (err) {
      console.error("❌ Error en DELETE /inventario:", err);
      res.status(500).json({ error: 'Error al eliminar producto' });
    }
  });

  return router;
};

