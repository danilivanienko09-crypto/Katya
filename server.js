const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const PORT = process.env.PORT || 10000;
const PASSWORD = process.env.SITE_PASSWORD || "";

const types = {
  ".html":"text/html; charset=utf-8",
  ".css":"text/css; charset=utf-8",
  ".js":"application/javascript; charset=utf-8",
  ".json":"application/json; charset=utf-8",
  ".jpg":"image/jpeg",
  ".jpeg":"image/jpeg",
  ".png":"image/png",
  ".webp":"image/webp",
  ".gif":"image/gif",
  ".svg":"image/svg+xml",
  ".mp4":"video/mp4",
  ".mp3":"audio/mpeg",
  ".ico":"image/x-icon",
  ".woff":"font/woff",
  ".woff2":"font/woff2"
};

function authorized(req) {
  if (!PASSWORD) return false;
  const header = req.headers.authorization || "";
  if (!header.startsWith("Basic ")) return false;
  let decoded;
  try { decoded = Buffer.from(header.slice(6), "base64").toString("utf8"); }
  catch { return false; }
  const split = decoded.indexOf(":");
  if (split < 0) return false;
  const supplied = Buffer.from(decoded.slice(split + 1));
  const expected = Buffer.from(PASSWORD);
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}

const server = http.createServer((req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (!PASSWORD) {
    res.writeHead(503, { "Content-Type":"text/plain; charset=utf-8" });
    return res.end("Site password is not configured. Set SITE_PASSWORD in Render environment variables.");
  }

  if (!authorized(req)) {
    res.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="Private site", charset="UTF-8"',
      "Content-Type":"text/plain; charset=utf-8"
    });
    return res.end("Для просмотра сайта нужен пароль.");
  }

  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
  catch { res.writeHead(400); return res.end("Bad request"); }

  if (pathname === "/") pathname = "/index.html";
  const filePath = path.resolve(ROOT, "." + pathname);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT, "index.html")) {
    res.writeHead(403); return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": types[path.extname(filePath).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, "0.0.0.0", () => console.log("Protected site listening on " + PORT));
