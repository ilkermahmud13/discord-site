// server.js
require("dotenv").config(); // .env dosyasını okumak için
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();

// Ortam değişkenleri
const PORT = process.env.PORT || 3000;
const INVITE = process.env.DISCORD_INVITE || "https://discord.gg/your-invite-code";

// --- Veritabanı kurulumu (click log tutmak için) ---
const dbPath = path.join(__dirname, "clicks.db");
const db = new sqlite3.Database(dbPath);
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS join_clicks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ts DATETIME DEFAULT CURRENT_TIMESTAMP,
      ip TEXT,
      referrer TEXT
    )
  `);
});

// --- Statik dosyaları (HTML, CSS vs) servis et ---
app.use(express.static(path.join(__dirname, "public")));

// --- /join rotası: tıklamayı kaydet ve yönlendir ---
app.get("/join", (req, res) => {
  const ip =
    req.headers["x-forwarded-for"] ||
    req.socket.remoteAddress ||
    "unknown";
  const ref = req.get("referer") || "direct";

  db.run(
    "INSERT INTO join_clicks (ip, referrer) VALUES (?, ?)",
    [ip, ref],
    (err) => {
      if (err) console.error("DB insert error:", err.message);
      res.redirect(INVITE);
    }
  );
});

// (Opsiyonel) admin logları görmek için
app.get("/admin/stats", (req, res) => {
  db.all("SELECT * FROM join_clicks ORDER BY ts DESC LIMIT 50", (err, rows) => {
    if (err) return res.status(500).send("DB error");
    res.json(rows);
  });
});

// --- Sunucuyu başlat ---
app.listen(PORT, () => {
  console.log(`🚀 Sunucu çalışıyor: http://localhost:${PORT}`);
});
