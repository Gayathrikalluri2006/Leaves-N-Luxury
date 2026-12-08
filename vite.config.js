import { defineConfig } from "vite";
import fs from "node:fs";
import path from "node:path";

function copyStaticAssetsPlugin() {
  let outDir = "dist";
  return {
    name: "copy-static-assets",
    apply: "build",
    configResolved(config) {
      outDir = config.build.outDir || "dist";
    },
    closeBundle() {
      const srcDir = path.resolve("assets");
      const destDir = path.resolve(outDir, "assets");
      if (fs.existsSync(srcDir)) {
        fs.cpSync(srcDir, destDir, { recursive: true });
      }
    },
  };
}

function stripDevImportMapPlugin() {
  return {
    name: "strip-dev-importmap",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        /\s*<script type="importmap">[\s\S]*?<\/script>/i,
        ""
      );
    },
  };
}

export default defineConfig({
  plugins: [stripDevImportMapPlugin(), copyStaticAssetsPlugin()],
  server: {
    allowedHosts: true,
  },
  preview: {
    allowedHosts: true,
  },
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
          gsap: ["gsap"],
        },
      },
    },
  },
});
