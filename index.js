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

// Importar rutas
const usuariosRoutes = require('./routes/usuarios');
const inventariosRoutes = require('./routes/inventarios');
const productosRoutes = require('./routes/productos');

// Usar rutas
app.use('/usuarios', usuariosRoutes(pool));
app.use('/inventarios', inventariosRoutes(pool));
app.use('/productos', productosRoutes(pool));

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"));



