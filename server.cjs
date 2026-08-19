const http = require("http");
const fs   = require("fs");
const path = require("path");

const DB_FILE = path.join(__dirname, "db.json");

let db = {};
try { db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")); } catch {}

function persist() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  const key = req.url.replace("/api/", "").replace(/\/+$/, "");

  if (req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(db.hasOwnProperty(key) ? JSON.stringify(db[key]) : "null");
    return;
  }

  if (req.method === "POST") {
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", () => {
      try {
        db[key] = JSON.parse(body);
        persist();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true }));
      } catch {
        res.writeHead(400);
        res.end("Bad Request");
      }
    });
    return;
  }

  res.writeHead(404);
  res.end("Not Found");
});

server.listen(5000, () => {
  console.log("✅ Shared data server running at http://localhost:5000");
  console.log("   Admin   → http://localhost:5174/admin-login");
  console.log("   Student → http://localhost:5173/");
});
