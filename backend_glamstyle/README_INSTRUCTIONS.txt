Instrucciones rápidas (leer el README detallado en el ZIP):

1) Copia esta carpeta 'backend' dentro de la raíz de tu proyecto en VS Code.
2) Crea un archivo .env en backend/ con la configuración basada en .env.example
   - Cambia DB_USER / DB_PASS / SESSION_SECRET a valores seguros
   - FRONTEND_ORIGIN: la URL desde la que servirás tu frontend (ej: http://127.0.0.1:5500)
3) Instala dependencias: npm install
4) Arranca el servidor: node server.js  (o npx nodemon server.js)
5) Crea la base de datos y tabla en MySQL Workbench (archivo SQL incluido en README)
6) Actualiza tu frontend: pega el login.js y sintaxis.js provistos en la carpeta 'frontend_snippets'.
7) Sirve tu frontend con Live Server (http://127.0.0.1:5500) para que las cookies funcionen correctamente.
8) Inicia tu backend: cd backend_glamstyle && npm run dev (o npm start).
