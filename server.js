const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

// ===== CONEXION MYSQL LOCAL =====
const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "PatriaMod2026!",
  database: "patria_auth",
  port: 3306
});

db.connect((err) => {
  if (err) {
    console.log("❌ Error conectando a MySQL");
    console.log(err);
    return;
  }

  console.log("✅ Conectado a MySQL");
});

// ===== PAGINA PRINCIPAL =====
app.get("/", (req, res) => {
  res.send("Patria Auth Server funcionando 🚀");
});

// ===== VERIFICAR LICENCIA =====
app.post("/verify", (req, res) => {

  const { license, hwid } = req.body;

  if (!license) {
    return res.json({ status: "no_license" });
  }

  db.query(
    "SELECT * FROM licenses WHERE license_key = ?",
    [license],
    (err, results) => {

      if (err) {
        console.log(err);
        return res.json({ status: "db_error" });
      }

      if (results.length === 0) {
        return res.json({ status: "invalid" });
      }

      const user = results[0];

      // Primera activación
      if (!user.Hwid) {

        db.query(
          "UPDATE licenses SET Hwid=? WHERE license_key=?",
          [hwid, license]
        );

        return res.json({ status: "activated" });
      }

      // Licencia usada en otra PC
      if (user.Hwid !== hwid) {
        return res.json({ status: "different_pc" });
      }

      // Licencia válida
      return res.json({ status: "ok" });

    }
  );
});

// ===== GENERAR LICENCIA =====
app.post("/generate", (req, res) => {

  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let key = "PATRIAMOD-";

  for (let i = 0; i < 12; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  db.query(
    "INSERT INTO licenses (license_key, Hwid) VALUES (?, NULL)",
    [key],
    (err) => {

      if (err) {
        console.log(err);
        return res.json({ status: "db_error" });
      }

      res.json({
        status: "success",
        license: key
      });

    }
  );
});

// ===== PUERTO =====
const PORT = 3000;

app.listen(PORT, () => {
  console.log("🚀 Patria Auth Server corriendo en puerto 3000");
});