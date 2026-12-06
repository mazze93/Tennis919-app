import fs from "node:fs";
import path from "node:path";
import { type Server } from "node:http";

import { randomUUID } from "node:crypto";
import { type Express } from "express";
import { createServer as createViteServer, createLogger } from "vite";

import viteConfig from "../vite.config";
import runApp from "./app";

export async function setupVite(app: Express, server: Server) {
  const viteLogger = createLogger();
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);

  // Read the template at startup and again whenever Vite's watcher sees it
  // change, instead of on every request: edits still show up, and the
  // request handler does no file I/O.
  const clientTemplate = path.resolve(
    import.meta.dirname,
    "..",
    "client",
    "index.html",
  );
  let cachedTemplate = await fs.promises.readFile(clientTemplate, "utf-8");
  vite.watcher.add(clientTemplate);
  vite.watcher.on("change", async (file) => {
    if (path.resolve(file) === clientTemplate) {
      cachedTemplate = await fs.promises.readFile(clientTemplate, "utf-8");
    }
  });

  app.use(async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const template = cachedTemplate.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${randomUUID()}"`,
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

(async () => {
  await runApp(setupVite);
})();
