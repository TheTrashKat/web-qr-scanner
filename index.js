const express = require("express");
const https = require("https");
const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const app = express();


app.use(cors());
app.use(express.json());
app.use(express.static("public"));


// Crear / conectar base de datos
const db = new sqlite3.Database("./qr_database.db", (err) => {
  if (err) {
    console.error("Error conectando a SQLite:", err.message);
  } else {
    console.log("Base de datos SQLite creada/conectada");
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS qrs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contenido TEXT NOT NULL,
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error("Error creando tabla:", err.message);
    } else {
      console.log("Tabla qrs lista");
    }
  });
});

app.post("/api/qrs", (req, res) => {
  const { contenido } = req.body;

  if (!contenido) {
    return res.status(400).json({
      error: "El campo contenido es obligatorio"
    });
  }

  db.run(
    "INSERT INTO qrs (contenido) VALUES (?)",
    [contenido],
    function (err) {
      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.status(201).json({
        message: "QR guardado correctamente",
        id: this.lastID,
        contenido
      });
    }
  );
});


app.post("/user/add", (req, res) => {
  var contenido  = req.body;
  console.log(contenido,req.body)

  if (!contenido) {
    return res.status(400).json({
      error: "El campo contenido es obligatorio"
    });
  }

  db.run(
    "INSERT INTO persona (name) VALUES (?)",
    [contenido.name],
    function (err) {
      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.status(201).json({
        message: "QR guardado correctamente",
        id: this.lastID,
        contenido
      });
    }
  );
});

app.get("/users", (req, res) => {

  db.run(
    "select * from persona",
    "",
    function (err, ress) {
      if (err) {
        return res.status(500).json({
          error: err.message
        });
        
      }

      console.log(ress)
      res.status(200).json({
        message: "QR guardado correctamente",
        id: this.lastID,
        b:ress.json(rows)
      });
    }
  );
});

// Listar QRs
app.get("/api/qrs", (req, res) => {
  console.log("Here")
  db.all(
    "SELECT * FROM qrs ORDER BY id DESC",
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json(rows);
    }
  );
});



// Servicio API
app.get("/status", (req, res) => {
  res.json({
    ok: true,
    message: "Servicio expuesto correctamente"
  });
});

const options = {
  key: fs.readFileSync(path.join(__dirname, "localhost+5-key.pem")),
  cert: fs.readFileSync(path.join(__dirname, "localhost+5.pem")),
};

https.createServer(options, app).listen(3000, "0.0.0.0", () => {
  console.log("Servidor HTTPS en https://TU-IP-LOCAL:3000");
});

