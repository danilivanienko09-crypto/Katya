const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const PORT = process.env.PORT || 10000;
const PASSWORD = process.env.SITE_PASSWORD || "";
const SESSION_SECRET = process.env.SESSION_SECRET || PASSWORD;
const COOKIE_NAME = "katya_access";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

const types = {
  ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".js":"application/javascript; charset=utf-8", ".json":"application/json; charset=utf-8",
  ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".png":"image/png",
  ".webp":"image/webp", ".gif":"image/gif", ".svg":"image/svg+xml",
  ".mp4":"video/mp4", ".mp3":"audio/mpeg", ".ico":"image/x-icon",
  ".woff":"font/woff", ".woff2":"font/woff2"
};

const loginPage = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#09090d"><title></title>
<style>
*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#09090d}
body{min-height:100svh;display:grid;place-items:center;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#fff}
body:before,body:after{content:"";position:fixed;border-radius:50%;filter:blur(75px);pointer-events:none;opacity:.34}
body:before{width:280px;height:280px;background:#693c79;top:-100px;left:-100px}
body:after{width:260px;height:260px;background:#8b345c;right:-110px;bottom:-90px}
.stars{position:fixed;inset:0;pointer-events:none;background-image:radial-gradient(1px 1px at 12% 18%,#ffffffaa 99%,transparent),radial-gradient(1px 1px at 78% 22%,#ffffff88 99%,transparent),radial-gradient(1px 1px at 35% 76%,#ffffff77 99%,transparent),radial-gradient(1px 1px at 88% 81%,#ffffff99 99%,transparent),radial-gradient(1px 1px at 56% 48%,#ffffff66 99%,transparent);background-size:310px 290px}
.panel{position:relative;width:min(88vw,390px);padding:34px 28px;border:1px solid #ffffff20;border-radius:30px;background:linear-gradient(145deg,#ffffff12,#ffffff05);box-shadow:0 24px 90px #0009,inset 0 1px #ffffff18;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px)}
form{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 20px;border:1px solid #ffffff25;border-radius:18px;background:#05050888;transition:border-color .2s,box-shadow .2s}
form:focus-within{border-color:#d6a5c9aa;box-shadow:0 0 0 4px #d6a5c91c}
input{min-width:0;flex:1;border:0;outline:0;background:transparent;color:#fff;font-size:18px;letter-spacing:.18em;padding:12px 0}input.secret{-webkit-text-security:disc;text-security:disc}
input::placeholder{color:#ffffff38;letter-spacing:.25em}
button{width:48px;height:48px;flex:none;border:0;border-radius:14px;display:grid;place-items:center;cursor:pointer;transition:transform .18s,filter .18s}
button:active{transform:scale(.94)}button:disabled{opacity:.65}
button svg{width:22px;height:22px}
.toggle-visibility{width:38px;height:42px;border-radius:12px;background:transparent;color:#ffffff99;box-shadow:none;padding:0}
.toggle-visibility:hover{color:#fff;background:#ffffff0d}
.submit-btn{color:#21131e;background:linear-gradient(135deg,#f3d9eb,#c99abf);box-shadow:0 5px 20px #d9a8cc30}
form.shake{animation:shake .34s;border-color:#e98a9b}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head>
<body><div class="stars"></div><main class="panel"><form id="gate" autocomplete="on">
<input id="pass" class="secret" type="text" autocapitalize="off" spellcheck="false" autocomplete="current-password" aria-label="Пароль" placeholder="••••••••" required>
<button class="toggle-visibility" id="togglePass" type="button" aria-label="Показать пароль" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/></svg></button>
<button class="submit-btn" type="submit" aria-label="Войти"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M12 6l6 6-6 6"/></svg></button>
</form></main>
<script>
const form=document.getElementById("gate"),input=document.getElementById("pass"),button=form.querySelector(".submit-btn"),toggle=document.getElementById("togglePass");
toggle.addEventListener("pointerdown",e=>e.preventDefault());toggle.addEventListener("click",()=>{const show=input.classList.contains("secret");const start=input.selectionStart,end=input.selectionEnd;input.classList.toggle("secret",!show);toggle.setAttribute("aria-label",show?"Скрыть пароль":"Показать пароль");toggle.setAttribute("aria-pressed",String(show));toggle.innerHTML=show?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 6.2A10.8 10.8 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3 3.5"/><path d="M6.2 6.2C3.8 7.8 2.5 12 2.5 12s3.5 6 9.5 6c1.2 0 2.3-.3 3.3-.7"/></svg>';input.focus({preventScroll:true});if(start!==null&&end!==null)input.setSelectionRange(start,end);});
async function resume(token){const r=await fetch("/resume",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token})});if(r.ok){location.replace("/?open=1");return true}sessionStorage.removeItem("katya_tab_token");return false}
const saved=sessionStorage.getItem("katya_tab_token");if(saved)resume(saved).catch(()=>sessionStorage.removeItem("katya_tab_token"));
form.addEventListener("submit",async e=>{e.preventDefault();button.disabled=true;try{const r=await fetch("/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:input.value})});if(r.ok){const data=await r.json();sessionStorage.setItem("katya_tab_token",data.token);await resume(data.token);return}form.classList.remove("shake");void form.offsetWidth;form.classList.add("shake");input.value="";input.focus()}catch{form.classList.remove("shake");void form.offsetWidth;form.classList.add("shake")}finally{button.disabled=false}});
</script></body></html>`;

function sign(value) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
}
function makeSession() {
  const payload = String(Date.now() + SESSION_SECONDS * 1000);
  return payload + "." + sign(payload);
}
function validSessionToken(token) {
  if (!SESSION_SECRET) return false;
  const parts = String(token).split(".");
  if (parts.length !== 2 || !/^\d+$/.test(parts[0])) return false;
  const expected = sign(parts[0]), a = Buffer.from(parts[1]), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a,b) && Number(parts[0]) > Date.now();
}
function hasSession(req) {
  const item = (req.headers.cookie || "").split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE_NAME + "="));
  if (!item) return false;
  try { return validSessionToken(decodeURIComponent(item.slice(COOKIE_NAME.length + 1))); } catch { return false; }
}
function send(res,status,body,headers={}) {
  res.writeHead(status,{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...headers});
  res.end(body);
}
const attempts = new Map();

const server = http.createServer((req,res) => {
  const url = new URL(req.url,"http://localhost");
  if (url.pathname === "/resume" && req.method === "POST") {
    let body = "";
    req.on("data",chunk => { body += chunk; if (body.length > 4096) req.destroy(); });
    req.on("end",() => {
      let token = "";
      try { token = JSON.parse(body).token || ""; } catch {}
      if (!validSessionToken(token)) return send(res,401,"");
      return send(res,200,"",{"Set-Cookie":COOKIE_NAME+"="+encodeURIComponent(token)+"; HttpOnly; Secure; SameSite=Lax; Path=/"});
    });
    return;
  }
  if (url.pathname === "/login" && req.method === "POST") {
    if (!PASSWORD) return send(res,503,"");
    const ip = req.socket.remoteAddress || "unknown", now = Date.now();
    const recent = (attempts.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
    if (recent.length >= 12) return send(res,429,"");
    let body = "";
    req.on("data",chunk => { body += chunk; if (body.length > 4096) req.destroy(); });
    req.on("end",() => {
      let supplied = "";
      try { supplied = JSON.parse(body).password || ""; } catch {}
      const a = Buffer.from(String(supplied)), b = Buffer.from(PASSWORD);
      const ok = a.length === b.length && crypto.timingSafeEqual(a,b);
      if (!ok) { recent.push(now); attempts.set(ip,recent); return send(res,401,""); }
      attempts.delete(ip);
      return send(res,200,JSON.stringify({token:makeSession()}),{"Content-Type":"application/json; charset=utf-8"});
    });
    return;
  }

  if (!PASSWORD || !SESSION_SECRET) return send(res,503,"Site password is not configured.");
  if ((url.pathname === "/" || url.pathname === "/index.html") && url.searchParams.get("open") !== "1") {
    return send(res,200,loginPage,{"Content-Type":"text/html; charset=utf-8"});
  }
  if (!hasSession(req)) {
    if (req.method !== "GET" && req.method !== "HEAD") return send(res,401,"");
    return send(res,200,loginPage,{"Content-Type":"text/html; charset=utf-8"});
  }

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return send(res,400,"Bad request"); }
  if (pathname === "/") pathname = "/index.html";
  const filePath = path.resolve(ROOT,"."+pathname);
  if (!filePath.startsWith(ROOT + path.sep)) return send(res,403,"Forbidden");
  fs.stat(filePath,(err,stat) => {
    if (err || !stat.isFile()) return send(res,404,"Not found");
    res.writeHead(200,{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Type":types[path.extname(filePath).toLowerCase()] || "application/octet-stream"});
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT,"0.0.0.0",() => console.log("Protected site listening on "+PORT));
