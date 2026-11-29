const token = localStorage.getItem('token');
const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

if (!token || !usuario) {
  window.location.href = '/index.html';
}

const mensaje = document.getElementById('mensaje');
const tabla = document.getElementById('tabla');
const form = document.getElementById('form-producto');
const campoId = document.getElementById('producto-id');
const btnCancelar = document.getElementById('btn-cancelar');

document.getElementById('usuario').textContent = usuario ? 'Hola, ' + usuario.nombre : '';

function mostrar(texto, ok) {
  mensaje.textContent = texto;
  mensaje.className = ok ? 'mensaje ok' : 'mensaje';
}

function cerrarLocal() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = '/index.html';
}

// Envía la petición con el token; si el token ya no sirve, regresa al login
async function pedir(url, opciones = {}) {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }
  });
  const json = await respuesta.json();
  if (respuesta.status === 401) cerrarLocal();
  return { ok: respuesta.ok, json };
}

async function cargar() {
  const { ok, json } = await pedir('/api/productos');
  if (!ok) return mostrar(json.mensaje);

  tabla.innerHTML = '';
  json.forEach((p) => {
    const fila = document.createElement('tr');
    const celdas = [p.nombre, p.descripcion, '$' + p.precio.toFixed(2), p.stock, p.categoria, p.creadoPor ? p.creadoPor.nombre : '-'];
    celdas.forEach((texto, i) => {
      const td = document.createElement('td');
      td.textContent = texto;
      td.dataset.titulo = ['Nombre', 'Descripción', 'Precio', 'Stock', 'Categoría', 'Creado por'][i];
      fila.appendChild(td);
    });

    const acciones = document.createElement('td');
    acciones.dataset.titulo = 'Acciones';
    if (p.creadoPor && p.creadoPor._id === usuario.id) {
      acciones.innerHTML = '<button data-accion="editar">Editar</button> <button data-accion="eliminar" class="rojo">Eliminar</button>';
    } else {
      acciones.textContent = 'Solo lectura';
    }
    fila.appendChild(acciones);
    fila.dataset.id = p._id;
    fila._producto = p;
    tabla.appendChild(fila);
  });
}

function limpiarForm() {
  form.reset();
  campoId.value = '';
  document.getElementById('categoria').value = 'General';
  document.getElementById('stock').value = 0;
  document.getElementById('titulo-form').textContent = 'Nuevo producto';
  btnCancelar.hidden = true;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const datos = {
    nombre: document.getElementById('nombre').value,
    descripcion: document.getElementById('descripcion').value,
    precio: document.getElementById('precio').value,
    stock: document.getElementById('stock').value,
    categoria: document.getElementById('categoria').value
  };
  const id = campoId.value;
  const { ok, json } = await pedir(id ? '/api/productos/' + id : '/api/productos', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(datos)
  });
  if (!ok) return mostrar(json.mensaje);

  mostrar(id ? 'Producto actualizado' : 'Producto creado', true);
  limpiarForm();
  cargar();
});

btnCancelar.addEventListener('click', limpiarForm);

tabla.addEventListener('click', async (e) => {
  const boton = e.target.closest('button');
  if (!boton) return;
  const fila = boton.closest('tr');
  const p = fila._producto;

  if (boton.dataset.accion === 'editar') {
    campoId.value = p._id;
    document.getElementById('nombre').value = p.nombre;
    document.getElementById('descripcion').value = p.descripcion;
    document.getElementById('precio').value = p.precio;
    document.getElementById('stock').value = p.stock;
    document.getElementById('categoria').value = p.categoria;
    document.getElementById('titulo-form').textContent = 'Editar producto';
    btnCancelar.hidden = false;
    window.scrollTo(0, 0);
  }

  if (boton.dataset.accion === 'eliminar') {
    if (!confirm('¿Eliminar "' + p.nombre + '"?')) return;
    const { ok, json } = await pedir('/api/productos/' + p._id, { method: 'DELETE' });
    mostrar(json.mensaje, ok);
    if (ok) cargar();
  }
});

document.getElementById('btn-salir').addEventListener('click', async () => {
  await pedir('/api/auth/logout', { method: 'POST' });
  cerrarLocal();
});

cargar();
