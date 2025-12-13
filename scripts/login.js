// login.js - maneja login, registro y toggle entre vistas
document.addEventListener('DOMContentLoaded', () => {
  const API_BASE = 'http://127.0.0.1:3000/api/auth';

  // Elements
  const loginForm = document.getElementById('loginForm');
  const loginMsg = document.getElementById('loginMsg');
  const registerForm = document.getElementById('registerForm');
  const registerMsg = document.getElementById('registerMsg');
  const showRegisterBtn = document.getElementById('showRegisterBtn');
  const backToLoginBtn = document.getElementById('backToLoginBtn');
  const registerCard = document.getElementById('registerCard');
  const loginCard = document.querySelector('.login-container');

  // --- FIX IMPORTANTE ---
  // Mostrar formulario de registro
  function showRegister() {
    document.body.classList.add('show-register');

    // Quitar el bloqueo visual
    registerCard.classList.remove('visually-hidden');

    // Enfocar el primer campo del formulario
    const first = document.getElementById('regUsername');
    if (first) first.focus();
  }

  // Mostrar formulario de login
  function showLogin() {
    document.body.classList.remove('show-register');

    // Volver a ocultar el formulario de registro
    registerCard.classList.add('visually-hidden');

    // Enfocar primer campo del login
    const first = document.getElementById('loginUsername');
    if (first) first.focus();
  }

  showRegisterBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showRegister();
  });

  backToLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showLogin();
  });

  // LOGIN submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginMsg.style.color = '';
    loginMsg.textContent = '';

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) {
      loginMsg.textContent = 'Completa todos los campos.';
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok) {
        loginMsg.textContent = data.error || 'Credenciales inválidas';
        return;
      }

      // Éxito → redirección
      window.location.href = '/index.html';
    } catch (err) {
      console.error('Login error:', err);
      loginMsg.textContent = 'Error de conexión con el servidor.';
    }
  });

  // REGISTER submit
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    registerMsg.style.color = '';
    registerMsg.textContent = '';

    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm = document.getElementById('regConfirm').value;

    if (!username || !email || !password || !confirm) {
      registerMsg.textContent = 'Completa todos los campos.';
      return;
    }
    if (password.length < 6) {
      registerMsg.textContent = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }
    if (password !== confirm) {
      registerMsg.textContent = 'Las contraseñas no coinciden.';
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        registerMsg.textContent = data.error || 'Error al registrar usuario';
        return;
      }

      registerMsg.style.color = 'green';
      registerMsg.textContent = 'Registro exitoso. Ahora puedes iniciar sesión.';
      registerForm.reset();

      // Volver al login tras un segundo
      setTimeout(() => {
        showLogin();
      }, 900);

    } catch (err) {
      console.error('Register error:', err);
      registerMsg.textContent = 'Error de conexión con el servidor.';
    }
  });

});
