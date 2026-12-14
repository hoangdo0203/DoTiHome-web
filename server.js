/**
 * File khởi động cho hosting cPanel (Setup Node.js App / Passenger) hoặc VPS.
 * Chạy sau khi đã `npm run build`:  NODE_ENV=production node server.js
 */
const { createServer } = require("node:http");
const next = require("next");

const port = parseInt(process.env.PORT || "3000", 10);
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => handle(req, res)).listen(port, () => {
      console.log(`> DoTiHome chạy tại cổng ${port} (${dev ? "development" : "production"})`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
