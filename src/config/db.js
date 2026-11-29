const mongoose = require('mongoose');

let conexion = null;

async function conectarDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!conexion) {
    conexion = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
      .catch((error) => {
        conexion = null;
        throw error;
      });
  }
  await conexion;
}

module.exports = conectarDB;
