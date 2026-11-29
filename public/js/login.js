const mensaje = document.getElementById('mensaje');
const seccionLogin = document.getElementById('seccion-login');
const seccionRegistro = document.getElementById('seccion-registro');

// Si ya hay sesión, ir directo a los productos
if (localStorage.getItem('token')) {
  window.location.href = '/productos.html';
}

function mostrar(texto, ok) {
  mensaje.textContent = texto;
  mensaje.className = ok ? 'mensaje ok' : 'mensaje';
}

async function enviar(url, datos) {
  const respuesta = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  const json = await respuesta.json();
  return { ok: respuesta.ok, json };
}

document.getElementById('ir-registro').addEventListener('click', (e) => {
  e.preventDefault();
  seccionLogin.hidden = true;
  seccionRegistro.hidden = false;
  mostrar('');
});

document.getElementById('ir-login').addEventListener('click', (e) => {
  e.preventDefault();
  seccionRegistro.hidden = true;
  seccionLogin.hidden = false;
  mostrar('');
});

document.getElementById('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { ok, json } = await enviar('/api/auth/login', {
    correo: document.getElementById('login-correo').value,
    password: document.getElementById('login-password').value
  });
  if (!ok) return mostrar(json.mensaje);

  localStorage.setItem('token', json.token);
  localStorage.setItem('usuario', JSON.stringify(json.usuario));
  window.location.href = '/productos.html';
});

document.getElementById('form-registro').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { ok, json } = await enviar('/api/auth/register', {
    nombre: document.getElementById('reg-nombre').value,
    correo: document.getElementById('reg-correo').value,
    password: document.getElementById('reg-password').value
  });
  if (!ok) return mostrar(json.mensaje);

  seccionRegistro.hidden = true;
  seccionLogin.hidden = false;
  mostrar('Cuenta creada. Ahora inicia sesión.', true);
});
