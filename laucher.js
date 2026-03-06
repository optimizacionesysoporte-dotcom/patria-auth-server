const axios = require("axios");
const os = require("os");
const { exec } = require("child_process"); // Para abrir el juego

function generarHWID() {
  const cpu = os.cpus()[0].model.replace(/\s+/g, '');
  const arch = os.arch();
  const interfaces = os.networkInterfaces();
  let mac = "00:00:00:00:00:00";

  if (interfaces["Wi-Fi"]) mac = interfaces["Wi-Fi"][0].mac;
  else {
    const firstInterface = Object.values(interfaces)[0];
    if (firstInterface) mac = firstInterface[0].mac;
  }

  return `${cpu}-${arch}-${mac}`;
}

async function iniciarJuego(claveGuardada) {
  const hwid = generarHWID();
  let clave = claveGuardada;

  try {
    if (!clave) {
      const gen = await axios.post("http://localhost:3000/generate");
      if (gen.data.status === "success") clave = gen.data.license;
      else return console.log("Error generando clave:", gen.data);
    }

    const res = await axios.post("http://localhost:3000/verify", {
      license: clave,
      hwid: hwid
    });

    switch(res.data.status) {
      case "activated":
      case "ok":
        console.log("Licencia OK ✅ Iniciando juego...");
        exec('"C:\\RUTA_DEL_JUEGO\\FC26.exe"', (err) => {
          if (err) console.log("Error al abrir el juego:", err);
        });
        break;
      case "different_pc":
        console.log("Esta clave ya se activó en otra PC ❌");
        break;
      case "invalid":
        console.log("Clave inválida ❌");
        break;
      default:
        console.log("Error validando licencia ⚠️");
    }
  } catch (err) {
    console.log("Error de conexión:", err);
  }
}

module.exports = { iniciarJuego };