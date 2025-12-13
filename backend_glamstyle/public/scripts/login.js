// login.js - Azure compatible
document.addEventListener('DOMContentLoaded', () => {

  // ✅ API relativa (FUNCIONA EN AZURE)
  const API_BASE = '/api/auth';

  const loginForm = document.getElementById('loginForm');
  const loginMsg = document.getElementById('loginMsg');
  const registerForm = document.getElementById('registerForm');
  const registerMsg = document.getElementById('registerMsg');
  const showRegisterBtn = document.getElementById('showRegisterBtn');
  const backToLoginBtn = document.getElementById('backToLoginBtn');
  const registerCard = document.getElementById('registerCard');

  function showRegister() {
    document.body.classList.add('show-register');
    registerCard.classList.remove('visually-hidden');
  }

  function showLogin() {
    document.body.classList.remove('show-register');
    registerCard.classList.add('visually-hidden');
  }

  showRegisterBtn.addEventListener('click', e => {
    e.preventDefault();
    showRegister();
  });

  backToLoginBtn.addEventListener('click', e => {
    e.preventDefault();
    showLogin();
  });

  // LOGIN
  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    loginMsg.textContent = '';

    const username = loginUsername.value.trim();
    const password = loginPassword.value;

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

      // ✅ Redirige a la página principal
      window.location.href = '/index.html';

    } catch {
      loginMsg.textContent = 'Error de conexión con el servidor';
    }
  });

  // REGISTER
  registerForm.addEventListener('submit', async e => {
    e.preventDefault();
    registerMsg.textContent = '';

    const username = regUsername.value.trim();
    const email = regEmail.value.trim();
    const password = regPassword.value;
    const confirm = regConfirm.value;

    if (password !== confirm) {
      registerMsg.textContent = 'Las contraseñas no coinciden';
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
        registerMsg.textContent = data.error || 'Error al registrar';
        return;
      }

      registerMsg.style.color = 'green';
      registerMsg.textContent = 'Registro exitoso';
      registerForm.reset();

      setTimeout(showLogin, 1000);

    } catch {
      registerMsg.textContent = 'Error de conexión';
    }
  });

});
