const express = require('express');
const { Pool } = require('pg');
const app = express();

app.use(express.json());

// Conexión a PostgreSQL directamente aquí
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Montar rutas pasando el pool
const usuariosRouter = require('./routes/usuarios')(pool);
app.use('/usuarios', usuariosRouter);

const inventariosRouter = require('./routes/inventarios')(pool);
app.use('/inventarios', inventariosRouter);

const productosRouter = require('./routes/productos')(pool);
app.use('/productos', productosRouter);

app.listen(process.env.PORT || 3000, () => {
  console.log('Servidor corriendo...');
});



