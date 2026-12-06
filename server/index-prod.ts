import fs from "node:fs";
import path from "node:path";
import { type Server } from "node:http";

import express, { type Express } from "express";
import runApp from "./app";

export async function serveStatic(app: Express, _server: Server) {
  const distPath = path.resolve(import.meta.dirname, "public");

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(express.static(distPath));

  // The build output is immutable while the process runs: read the SPA shell
  // once, so the fallback below does no file I/O per request.
  const indexHtml = fs.readFileSync(path.resolve(distPath, "index.html"), "utf-8");

  // fall through to index.html if the file doesn't exist
  app.use((_req, res) => {
    res.status(200).type("html").send(indexHtml);
  });
}

(async () => {
  await runApp(serveStatic);
})();
