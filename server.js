const http = require("http");
const fs = require("fs");
const path = require("path");

const port = Number(process.env.PORT || 3000);
const rootDir = __dirname;
const entryHtmlPath = path.join(rootDir, "index.html");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function send(res, statusCode, contentType, body) {
  res.writeHead(statusCode, {
    "Content-Type": contentType,
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      send(res, 500, "text/plain; charset=utf-8", "Failed to read requested file.");
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    send(res, 200, mimeTypes[extension] || "application/octet-stream", content);
  });
}

function serveEntryHtml(res) {
  serveFile(res, entryHtmlPath);
}

function getSafeStaticPath(urlPathname) {
  const relativePath = path.normalize(urlPathname).replace(/^([/\\])+/, "");
  const resolvedPath = path.resolve(rootDir, relativePath);

  if (!resolvedPath.startsWith(rootDir)) {
    return null;
  }

  return resolvedPath;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/" || url.pathname === "/index.html" || url.pathname === "/Niro_CODEX.html") {
    serveEntryHtml(res);
    return;
  }

  if (url.pathname === "/app-config.js") {
    const configScript = "window.NIRO_CONFIG = " + JSON.stringify({
      kakaoJavaScriptKey: process.env.NIRO_KAKAO_JAVASCRIPT_KEY || ""
    }) + ";";

    send(res, 200, mimeTypes[".js"], configScript);
    return;
  }

  if (url.pathname === "/favicon.ico") {
    send(res, 204, "image/x-icon", "");
    return;
  }

  const staticPath = getSafeStaticPath(url.pathname);
  if (!staticPath) {
    send(res, 403, "text/plain; charset=utf-8", "Forbidden");
    return;
  }

  fs.stat(staticPath, (error, stats) => {
    if (error || !stats.isFile()) {
      send(res, 404, "text/plain; charset=utf-8", "Not found");
      return;
    }

    serveFile(res, staticPath);
  });
});

server.listen(port, () => {
  console.log(`Niro local server running at http://localhost:${port}`);
  if (!process.env.NIRO_KAKAO_JAVASCRIPT_KEY) {
    console.log("Missing NIRO_KAKAO_JAVASCRIPT_KEY. Kakao Maps will not load until it is set.");
  }
});
