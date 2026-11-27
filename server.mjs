// Servidor local: entrega os arquivos do site e encaminha /api para o motor
// oficial do Simples Nacional (porta 8082), evitando CORS.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const PORTA = Number(process.env.PORT || 8081);
const API_HOST = process.env.API_HOST || "127.0.0.1";
const API_PORTA = Number(process.env.API_PORTA || 8082);

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function estatico(req, res) {
  let caminho = decodeURIComponent((req.url || "/").split("?")[0]);
  if (caminho === "/") caminho = "/index.html";
  const arquivo = path.resolve(RAIZ, "." + caminho);
  if (!arquivo.startsWith(RAIZ + path.sep) || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Não encontrado");
    return;
  }
  res.writeHead(200, {
    "Content-Type": TIPOS[path.extname(arquivo).toLowerCase()] || "application/octet-stream",
    "Cache-Control": "no-store",
  });
  fs.createReadStream(arquivo).pipe(res);
}

const servidor = http.createServer((req, res) => {
  if ((req.url || "").startsWith("/api/")) {
    const proxy = http.request(
      { hostname: API_HOST, port: API_PORTA, path: req.url, method: req.method, headers: { ...req.headers, host: `${API_HOST}:${API_PORTA}` } },
      (resposta) => {
        res.writeHead(resposta.statusCode || 502, { ...resposta.headers, "Cache-Control": "no-store" });
        resposta.pipe(res);
      },
    );
    proxy.on("error", () => {
      if (!res.headersSent) {
        res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ erro: "Motor indisponível. Inicie a API local ou use ?api=<base>." }));
      } else {
        res.end();
      }
    });
    req.pipe(proxy);
    return;
  }
  estatico(req, res);
});

servidor.listen(PORTA, () => {
  console.log(`Site:  http://localhost:${PORTA}`);
  console.log(`Motor: http://${API_HOST}:${API_PORTA}/api (via proxy)`);
});
