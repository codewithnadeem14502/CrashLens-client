// Verified against crashLens-sdk/README.md and src/index.js's public exports.

export const CODE_SAMPLES = [
  {
    label: "Terminal",
    lang: "sh",
    code: `npm install crashlens`,
  },
  {
    label: "server.js",
    lang: "js",
    code: `const express = require("express");
const crashlens = require("crashlens");
const app = express();

crashlens.init({ dsn: process.env.CRASHLENS_DSN });
crashlens.setupGlobalHandlers();
app.use(crashlens.requestHandler());
// Mount application routes here.
app.use(crashlens.errorHandler());
app.listen(4000);`,
  },
];
