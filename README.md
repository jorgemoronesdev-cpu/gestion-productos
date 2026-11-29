# Gestión de Productos

Aplicación web para administrar productos (crear, ver, editar y eliminar) con registro e inicio de sesión mediante JWT.

**Tecnologías:** Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs, Jest, GitHub Actions y Vercel.

## Cómo ejecutarla en tu computadora

1. Instala Node.js (versión 20 o superior) y ten MongoDB corriendo en tu equipo (o una URL de MongoDB Atlas).
2. Abre la carpeta en VS Code y, en la terminal, ejecuta `npm install`.
3. Copia el archivo `.env.example` y renómbralo `.env`. Ajusta `MONGO_URI` y `JWT_SECRET`.
4. Ejecuta `npm start` y abre http://localhost:3000

## Pruebas

    npm test

## Endpoints

| Método | Ruta | Protegida | Descripción |
|--------|------|-----------|-------------|
| POST | /api/auth/register | No | Registrar usuario |
| POST | /api/auth/login | No | Iniciar sesión (devuelve el token) |
| POST | /api/auth/logout | Sí | Cerrar sesión |
| GET | /api/productos | Sí | Listar productos |
| GET | /api/productos/:id | Sí | Ver un producto |
| POST | /api/productos | Sí | Crear producto |
| PUT | /api/productos/:id | Sí (dueño) | Editar producto |
| DELETE | /api/productos/:id | Sí (dueño) | Eliminar producto |

Las rutas protegidas necesitan el encabezado `Authorization: Bearer <token>`.

## Estructura

    server.js            Servidor Express (se exporta para Vercel y las pruebas)
    src/config/db.js     Conexión a MongoDB
    src/models/          Usuario y Producto (Mongoose)
    src/controllers/     Lógica de cada operación
    src/routes/          Rutas de la API
    src/middleware/      Verificación de token, validaciones y errores
    public/              Vistas estáticas (login y productos)
    tests/               Pruebas con Jest
    .github/workflows/   Pipeline CI/CD (ci.yml)

## Despliegue (Vercel + MongoDB Atlas)

1. Sube el proyecto a GitHub.
2. En MongoDB Atlas crea un clúster gratuito (M0), un usuario de base de datos y en *Network Access* permite `0.0.0.0/0`. Copia la cadena de conexión.
3. En Vercel: *Add New > Project*, importa el repositorio y en *Environment Variables* agrega `MONGO_URI`, `JWT_SECRET` y `JWT_EXPIRES`.
4. Pulsa *Deploy*. Cada `push` a `main` ejecuta las pruebas y vuelve a desplegar.

Para que el pipeline despliegue desde GitHub Actions, agrega en *Settings > Secrets and variables > Actions* los secretos `VERCEL_TOKEN`, `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID`.
