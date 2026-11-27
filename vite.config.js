import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));
const partialsDir = path.join(root, "partials");

/**
 * Tiny HTML partial system.
 * Usage: <!-- include:header services --> or <!-- include:footer -->
 * The optional argument marks the matching nav link as the current page.
 */
function htmlPartials() {
  return {
    name: "sahora-html-partials",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html.replace(
          /<!--\s*include:([a-z0-9-]+)(?:\s+([a-z0-9-]+))?\s*-->/gi,
          (_match, name, active) => {
            const file = path.join(partialsDir, `${name}.html`);
            if (!fs.existsSync(file)) {
              this.error(`Missing partial: ${file}`);
            }

            let out = fs.readFileSync(file, "utf8");

            if (active) {
              const re = new RegExp(
                `(<a\\b[^>]*\\bdata-page="${active}"[^>]*)>`,
                "g"
              );
              out = out.replace(re, '$1 aria-current="page">');
            }

            return out;
          }
        );
      },
    },
  };
}

const page = (file) => path.join(root, file);

export default defineConfig({
  appType: "mpa",
  plugins: [htmlPartials()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    target: "es2020",
    cssMinify: true,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        home: page("index.html"),
        services: page("services.html"),
        packages: page("packages.html"),
        work: page("work.html"),
        about: page("about.html"),
        contact: page("contact.html"),
        "service-social-media": page("services/social-media.html"),
        "service-website-development": page("services/website-development.html"),
        "service-custom-systems": page("services/custom-systems.html"),
        "service-all-in-one": page("services/all-in-one.html"),
        "service-academy": page("services/academy.html"),
        "service-enterprise-it": page("services/enterprise-it.html"),
      },
    },
  },
});
