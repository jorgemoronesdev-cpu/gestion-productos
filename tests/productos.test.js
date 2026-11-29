const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => jest.fn().mockResolvedValue());
jest.mock('../src/models/Producto');

const Producto = require('../src/models/Producto');
const app = require('../server');

const ID = '64b7f0f0f0f0f0f0f0f0f0f0';
const token = jwt.sign({ id: 'usuario1', nombre: 'Ana' }, process.env.JWT_SECRET);
const auth = { Authorization: 'Bearer ' + token };
const datosValidos = { nombre: 'Laptop', precio: 15000, stock: 5 };

beforeEach(() => jest.clearAllMocks());

describe('Protección con JWT', () => {
  test('sin token responde 401', async () => {
    const res = await request(app).get('/api/productos');
    expect(res.status).toBe(401);
  });

  test('con token falso responde 401', async () => {
    const res = await request(app).get('/api/productos').set('Authorization', 'Bearer falso');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/productos', () => {
  test('lista los productos', async () => {
    const sort = jest.fn().mockResolvedValue([{ nombre: 'Laptop' }]);
    Producto.find.mockReturnValue({ populate: () => ({ sort }) });

    const res = await request(app).get('/api/productos').set(auth);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });
});

describe('GET /api/productos/:id', () => {
  test('id inválido responde 400', async () => {
    const res = await request(app).get('/api/productos/abc').set(auth);
    expect(res.status).toBe(400);
  });

  test('producto inexistente responde 404', async () => {
    Producto.findById.mockReturnValue({ populate: () => Promise.resolve(null) });
    const res = await request(app).get('/api/productos/' + ID).set(auth);
    expect(res.status).toBe(404);
  });

  test('producto existente responde 200', async () => {
    Producto.findById.mockReturnValue({ populate: () => Promise.resolve({ nombre: 'Laptop' }) });
    const res = await request(app).get('/api/productos/' + ID).set(auth);
    expect(res.status).toBe(200);
    expect(res.body.nombre).toBe('Laptop');
  });
});

describe('POST /api/productos', () => {
  test('crea un producto (201) y lo liga al usuario', async () => {
    Producto.create.mockImplementation(async (datos) => datos);
    const res = await request(app).post('/api/productos').set(auth).send(datosValidos);

    expect(res.status).toBe(201);
    expect(Producto.create.mock.calls[0][0].creadoPor).toBe('usuario1');
  });

  test('rechaza un precio negativo (400)', async () => {
    const res = await request(app).post('/api/productos').set(auth).send({ nombre: 'X', precio: -1 });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/productos/:id', () => {
  test('el dueño actualiza su producto (200)', async () => {
    const producto = { creadoPor: 'usuario1', set: jest.fn(), save: jest.fn() };
    Producto.findById.mockResolvedValue(producto);

    const res = await request(app).put('/api/productos/' + ID).set(auth).send(datosValidos);

    expect(res.status).toBe(200);
    expect(producto.save).toHaveBeenCalled();
  });

  test('otro usuario recibe 403', async () => {
    Producto.findById.mockResolvedValue({ creadoPor: 'otro', set: jest.fn(), save: jest.fn() });
    const res = await request(app).put('/api/productos/' + ID).set(auth).send(datosValidos);
    expect(res.status).toBe(403);
  });

  test('producto inexistente responde 404', async () => {
    Producto.findById.mockResolvedValue(null);
    const res = await request(app).put('/api/productos/' + ID).set(auth).send(datosValidos);
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/productos/:id', () => {
  test('el dueño elimina su producto (200)', async () => {
    const producto = { creadoPor: 'usuario1', deleteOne: jest.fn() };
    Producto.findById.mockResolvedValue(producto);

    const res = await request(app).delete('/api/productos/' + ID).set(auth);

    expect(res.status).toBe(200);
    expect(producto.deleteOne).toHaveBeenCalled();
  });

  test('otro usuario recibe 403', async () => {
    Producto.findById.mockResolvedValue({ creadoPor: 'otro', deleteOne: jest.fn() });
    const res = await request(app).delete('/api/productos/' + ID).set(auth);
    expect(res.status).toBe(403);
  });
});

describe('Errores generales', () => {
  test('ruta inexistente responde 404', async () => {
    const res = await request(app).get('/api/no-existe').set(auth);
    expect(res.status).toBe(404);
  });

  test('error de base de datos responde 500 sin detalles', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    Producto.find.mockImplementation(() => { throw new Error('fallo interno'); });

    const res = await request(app).get('/api/productos').set(auth);

    expect(res.status).toBe(500);
    expect(res.body.mensaje).toBe('Error interno del servidor');
  });
});
