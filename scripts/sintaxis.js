document.addEventListener('DOMContentLoaded', function () {

  /* =======================
     🚦 COMPROBACIÓN DE SESIÓN CON BACKEND (reemplaza localStorage)
  ======================= */
  (async function checkSessionAndRedirect() {
    // Si estamos en el login, comprobamos si ya existe sesión en el servidor:
    const isLoginPage = window.location.href.includes('login.html');

    try {
      const res = await fetch('http://127.0.0.1:3000/api/auth/me', {
        method: 'GET',
        credentials: 'include'
      });

      if (res.ok) {
        // Usuario autenticado en backend
        if (isLoginPage) {
          // Si estamos en la página de login y ya hay sesión, ir al index
          window.location.href = 'index.html';
        }
        // Si no estamos en login, dejamos que continúe la carga normal
        return;
      } else {
        // Si no hay sesión (401) y NO estamos en login, redirigimos a login.html
        if (!isLoginPage) {
          window.location.href = 'login.html';
        }
      }
    } catch (err) {
      // Si ocurrió un error de conexión con el backend:
      // Si estamos en login, permitimos la vista (para no bloquear pruebas locales).
      // Si estamos en otra página, mejor redirigir al login para intentar autenticarse.
      console.debug('Error comprobando sesión:', err);
      if (!isLoginPage) {
        window.location.href = 'login.html';
      }
    }
  })();


  /* =======================
     🚪 CERRAR SESIÓN (logout real)
  ======================= */
  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await fetch("http://127.0.0.1:3000/api/auth/logout", {
          method: "POST",
          credentials: "include"
        });
      } catch (e) {
        console.error("Error cerrando sesión:", e);
      }

      // Después de logout, forzamos volver al login
      window.location.href = "login.html";
    });
  }


  /* =======================
     MENÚ RESPONSIVE
  ======================= */
  const btnMenu = document.getElementById('btnMenu');
  const menuNav = document.getElementById('menuNav');

  if (btnMenu && menuNav) {
    btnMenu.addEventListener('click', function () {
      menuNav.classList.toggle('active');
      btnMenu.classList.toggle('open');
    });
  }

  /* =======================
     SCROLL SUAVE
  ======================= */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });

        if (menuNav && menuNav.classList.contains('active')) {
          menuNav.classList.remove('active');
          btnMenu.classList.remove('open');
        }
      }
    });
  });

  /* =======================
     BOTONES "ARRIBA"
  ======================= */
  const upButtons = document.querySelectorAll('.up');
  upButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* =======================
     VALIDACIÓN FORMULARIO
  ======================= */
  const form = document.getElementById('form');

  if (form) {
    const names = document.getElementById('names');
    const lastNames = document.getElementById('lastNames');
    const mail = document.getElementById('mail');
    const celphone = document.getElementById('celphone');
    const checkPolitica = document.getElementById('checkPolitica');

    const validateEmail = email =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    function setValid(el) { el?.classList.replace('is-invalid', 'is-valid'); }
    function setInvalid(el) { el?.classList.replace('is-valid', 'is-invalid'); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      let ok = true;

      if (!names.value.trim() || names.value.trim().length < 2) { setInvalid(names); ok = false; }
      else setValid(names);

      if (!lastNames.value.trim() || lastNames.value.trim().length < 2) { setInvalid(lastNames); ok = false; }
      else setValid(lastNames);

      if (!validateEmail(mail.value.trim())) { setInvalid(mail); ok = false; }
      else setValid(mail);

      const tel = celphone.value.trim().replace(/\D/g, '');
      if (tel.length < 7) { setInvalid(celphone); ok = false; }
      else setValid(celphone);

      if (!checkPolitica.checked) {
        ok = false;
        document.querySelector('.check').style.boxShadow =
          '0 0 0 3px rgba(163,6,6,0.25)';
        setTimeout(() =>
          document.querySelector('.check').style.boxShadow = '', 2000);
      }

      if (ok) {
        alert(`Formulario enviado correctamente. Gracias ${names.value.trim()}!`);
        form.reset();
        [names, lastNames, mail, celphone].forEach(i =>
          i.classList.remove('is-valid', 'is-invalid')
        );
      } else {
        alert('Por favor completa correctamente los campos en rojo.');
      }
    });

    /* Botón limpiar */
    const btnClear = document.getElementById('btnClear');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        [names, lastNames, mail, celphone].forEach(i =>
          i.classList.remove('is-valid', 'is-invalid')
        );
      });
    }
  }

});
