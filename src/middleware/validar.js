const { body, param, validationResult } = require('express-validator');

const reglasRegistro = [
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('correo').isEmail().withMessage('El correo no es válido'),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
];

const reglasLogin = [
  body('correo').isEmail().withMessage('El correo no es válido'),
  body('password').notEmpty().withMessage('La contraseña es obligatoria')
];

const reglasProducto = [
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('precio').isFloat({ min: 0 }).withMessage('El precio debe ser un número mayor o igual a 0'),
  body('stock').optional().isInt({ min: 0 }).withMessage('El stock debe ser un entero mayor o igual a 0')
];

const reglasId = [param('id').isMongoId().withMessage('El id no es válido')];

function validarCampos(req, res, next) {
  const resultado = validationResult(req);
  if (!resultado.isEmpty()) {
    const errores = resultado.array().map((e) => e.msg);
    return res.status(400).json({ mensaje: errores[0], errores });
  }
  next();
}

module.exports = { reglasRegistro, reglasLogin, reglasProducto, reglasId, validarCampos };
