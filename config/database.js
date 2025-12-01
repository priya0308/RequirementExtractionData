  const mysql = require("mysql2/promise");

  const db = mysql.createPool({
    host: "127.0.0.1",
    user: "root",   // ✅ new MySQL user
    password: "Iziel@12345",    // ✅ same password you set
    database: "requirement_extraction"  // ✅ your new database
  });

  module.exports = db;
