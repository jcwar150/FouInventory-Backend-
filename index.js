const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Probar conexión
pool.query('SELECT NOW()', (err, res) => {
  if (err) console.error("❌ Error de conexión:", err);
  else console.log("✅ Conectado a Render:", res.rows[0]);
});

// Importar rutas
const usuariosRoutes = require('./routes/usuarios');
console.log("📌 Montando rutas de usuarios...");
const inventarioRoutes = require('./routes/inventarios');
console.log("📂 Archivo inventario.js cargado");

// Usar rutas
app.use('/usuarios', usuariosRoutes(pool));
app.use('/inventario', inventarioRoutes(pool));

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"));



