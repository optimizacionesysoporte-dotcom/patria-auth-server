const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

// ===== CONEXION INTELIGENTE (Detecta si es tu PC o Railway) =====
const db = mysql.createConnection({
  host: process.env.MYSQLHOST || "127.0.0.1",
  user: process.env.MYSQLUSER || "root",
  password: process.env.MYSQLPASSWORD || "PatriaMod2026!",
  database: process.env.MYSQLDATABASE || "patria_auth",
  port: process.env.MYSQLPORT || 3306
});

db.connect((err) => {
  if (err) {
    console.log("❌ Error de conexión. Detalles:");
    console.log(err.message);
    return;
  }
  console.log("✅ Conectado exitosamente a la base de datos");
});

// ===== PAGINA PRINCIPAL (Para ver si el server está vivo) =====
app.get("/", (req, res) => {
  res.send("<h1>Patria Auth Server Online 🚀</h1>");
});

// ===== VERIFICAR LICENCIA (Lo que usa tu mod) =====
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

      // Si la licencia es nueva y no tiene HWID, se lo asignamos
      if (!user.Hwid) {
        db.query(
          "UPDATE licenses SET Hwid=? WHERE license_key=?",
          [hwid, license]
        );
        return res.json({ status: "activated" });
      }

      // Si el HWID no coincide con el guardado
      if (user.Hwid !== hwid) {
        return res.json({ status: "different_pc" });
      }

      // Todo OK
      return res.json({ status: "ok" });
    }
  );
});

// ===== GENERAR LICENCIA (Lo que usa tu panel web) =====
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

// ===== PUERTO DINÁMICO =====
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en el puerto ${PORT}`);
});