/**
 * File khởi động cho hosting có Node.js (cPanel, hosting dùng chung qua proxy, VPS).
 * Chạy sau khi đã `npm run build`:  NODE_ENV=production node server.js
 *
 * Biến môi trường:
 *   PORT   cổng lắng nghe (mặc định 3000)
 *   HOST   địa chỉ lắng nghe, ví dụ 127.0.0.1 khi đứng sau proxy của web server
 *   NEXT_PUBLIC_SITE_URL  tên miền thật; khi chạy sau proxy, mọi request được coi là tới tên miền này
 *                         để chuyển hướng và Server Actions dùng đúng địa chỉ
 */
const { createServer } = require("node:http");
const next = require("next");

const port = parseInt(process.env.PORT || "3000", 10);
const host = process.env.HOST || undefined;
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    // Next nạp .env.local trong prepare(), nên đọc tên miền sau bước này.
    const site = !dev && host && process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : null;
    createServer((req, res) => {
      if (site) {
        req.headers.host = site.host;
        req.headers["x-forwarded-host"] = site.host;
        req.headers["x-forwarded-proto"] = site.protocol.replace(":", "");
      }
      handle(req, res);
    }).listen(port, host, () => {
      console.log(`> DoTiHome chạy tại ${host ?? "*"}:${port} (${dev ? "development" : "production"})`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
