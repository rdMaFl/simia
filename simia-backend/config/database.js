const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
  host:     process.env.DB_HOST     || 'localhost',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || 'root1234',
  database: process.env.DB_NAME     || 'simia_app'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Error conectando a MariaDB:', err);
    return;
  }
  console.log('✅ Conectado a MariaDB correctamente');
});

module.exports = db;