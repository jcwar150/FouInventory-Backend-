const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// Conexión a PostgreSQL directamente aquí
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// ------------------- CONFIGURACIÓN DE MULTER -------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // carpeta donde se guardan las imágenes
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // nombre único
  }
});
const upload = multer({ storage });

// Servir carpeta uploads como pública
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ------------------- ENDPOINT PARA SUBIR IMAGEN -------------------
app.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se subió ninguna imagen' });
  }

  // Render expone tu backend con un dominio público
  const imageUrl = `https://fouinventory-backend.onrender.com/uploads/${req.file.filename}`;
  res.json({ url: imageUrl });
});

// ------------------- RUTAS EXISTENTES -------------------
const usuariosRouter = require('./routes/usuarios')(pool);
app.use('/usuarios', usuariosRouter);

const inventariosRouter = require('./routes/inventarios')(pool);
app.use('/inventarios', inventariosRouter);

const productosRouter = require('./routes/productos')(pool);
app.use('/productos', productosRouter);

app.listen(process.env.PORT || 3000, () => {
  console.log('Servidor corriendo...');
});



