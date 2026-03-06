const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "PatriaMod2026!",
  database: "patria_auth",
  port: 3306
});

function generateKey() {

  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  function part() {
    let result = "";
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  return "PATRIAMOD-" + part() + "-" + part();
}

const newKey = generateKey();

db.query(
  "INSERT INTO licenses (license_key, Hwid, Active) VALUES (?, NULL, 1)",
  [newKey],
  (err) => {

    if (err) {
      console.log("Error guardando key");
      return;
    }

    console.log("✅ Nueva licencia creada:");
    console.log(newKey);

    db.end();
  }
);