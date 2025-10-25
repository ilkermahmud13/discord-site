const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

const DISCORD_INVITE = process.env.DISCORD_INVITE || "https://discord.gg/your-invite";

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/join", (req, res) => {
  res.redirect(DISCORD_INVITE);
});

app.use((req, res) => {
  res.status(404).send("Sayfa bulunamadı 😅");
});

app.listen(PORT, () => console.log(`Server çalışıyor: http://localhost:${PORT}`));
