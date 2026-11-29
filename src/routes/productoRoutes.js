const express = require('express');
const c = require('../controllers/productoController');
const { reglasProducto, reglasId, validarCampos } = require('../middleware/validar');

// El token ya se verifica en server.js para todas estas rutas
const router = express.Router();

router.get('/', c.listarProductos);
router.get('/:id', reglasId, validarCampos, c.obtenerProducto);
router.post('/', reglasProducto, validarCampos, c.crearProducto);
router.put('/:id', reglasId, reglasProducto, validarCampos, c.actualizarProducto);
router.delete('/:id', reglasId, validarCampos, c.eliminarProducto);

module.exports = router;
