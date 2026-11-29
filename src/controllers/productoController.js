const Producto = require('../models/Producto');

function tomarCampos(body) {
  const { nombre, descripcion, precio, stock, categoria } = body;
  return { nombre, descripcion, precio, stock, categoria };
}

async function listarProductos(req, res, next) {
  try {
    const productos = await Producto.find().populate('creadoPor', 'nombre').sort({ createdAt: -1 });
    res.json(productos);
  } catch (error) {
    next(error);
  }
}

async function obtenerProducto(req, res, next) {
  try {
    const producto = await Producto.findById(req.params.id).populate('creadoPor', 'nombre');
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

async function crearProducto(req, res, next) {
  try {
    const producto = await Producto.create({ ...tomarCampos(req.body), creadoPor: req.usuario.id });
    res.status(201).json(producto);
  } catch (error) {
    next(error);
  }
}

async function actualizarProducto(req, res, next) {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    if (String(producto.creadoPor) !== String(req.usuario.id)) {
      return res.status(403).json({ mensaje: 'Solo puedes modificar tus propios productos' });
    }

    producto.set(tomarCampos(req.body));
    await producto.save();
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

async function eliminarProducto(req, res, next) {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    if (String(producto.creadoPor) !== String(req.usuario.id)) {
      return res.status(403).json({ mensaje: 'Solo puedes eliminar tus propios productos' });
    }

    await producto.deleteOne();
    res.json({ mensaje: 'Producto eliminado' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listarProductos, obtenerProducto, crearProducto, actualizarProducto, eliminarProducto };
