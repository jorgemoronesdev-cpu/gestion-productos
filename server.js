require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const path = require('path');
const conectarDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const productoRoutes = require('./src/routes/productoRoutes');
const { verificarToken } = require('./src/middleware/auth');
const manejarErrores = require('./src/middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Conecta a MongoDB antes de atender cualquier ruta de la API
app.use('/api', async (req, res, next) => {
  try {
    await conectarDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/productos', verificarToken, productoRoutes);

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

app.use(manejarErrores);

// Solo se abre el puerto cuando se ejecuta con "npm start" (en Vercel no)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  conectarDB()
    .then(() => app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`)))
    .catch((error) => {
      console.error('No se pudo conectar a MongoDB:', error.message);
      process.exit(1);
    });
}

module.exports = app;
