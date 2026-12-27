import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createBuildInfo, shortCommit } from "./scripts/build-info.mjs";

function buildInfoPlugin() {
  const info = createBuildInfo();
  const payload = `${JSON.stringify(info, null, 2)}\n`;

  return {
    name: "chord-explorer-build-info",
    config() {
      return {
        define: {
          __BUILD_COMMIT__: JSON.stringify(info.commit),
          __BUILD_SHORT_COMMIT__: JSON.stringify(shortCommit(info.commit)),
        },
      };
    },
    transformIndexHtml(html) {
      const tags = [
        `    <meta name="chord-explorer-commit" content="${info.commit}" />`,
        `    <meta name="chord-explorer-built-at" content="${info.builtAt}" />`,
      ].join("\n");
      return html.replace("</head>", `${tags}\n  </head>`);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] === "/version.json") {
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.end(payload);
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: payload,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), buildInfoPlugin()],
});
