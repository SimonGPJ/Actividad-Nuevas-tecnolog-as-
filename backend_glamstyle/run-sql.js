const fs = require('fs');
const mysql = require('mysql2/promise');

(async () => {
  try {
    console.log("🔵 Leyendo archivo SQL...");
    const sql = fs.readFileSync('SQL_CREATE_DB_TABLE.sql', 'utf8');

    console.log("🔵 Conectando a MySQL...");
    const conn = await mysql.createConnection({
      host: '127.0.0.1',  // OBLIGATORIO en Windows
      user: 'admin',
      password: '123456',       // SIN contraseña en XAMPP
      port: 3306,         // Puerto correcto
      multipleStatements: true
    });

    console.log("🔵 Ejecutando script SQL...");
    await conn.query(sql);

    console.log("✔ SQL ejecutado correctamente");
    await conn.end();

  } catch (err) {
    console.error("❌ ERROR ejecutando el SQL:");
    console.error(err);
  }
})();
