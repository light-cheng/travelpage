import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [destination, ...extra] = process.argv.slice(2);
if (!destination || destination.startsWith("-") || extra.length)
  throw new Error("Usage: node create.mjs <new-project-directory>");

const target = path.resolve(destination);
if (fs.existsSync(target))
  throw new Error(
    "Destination already exists; use update.mjs for an existing trip",
  );

const template = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../assets/template",
);
fs.cpSync(template, target, {
  recursive: true,
  filter: (source) =>
    !path.relative(template, source)
      .split(path.sep)
      .some((x) =>
        [
          "node_modules",
          ".wrangler",
          "dist",
          ".build-backups",
          ".trip-backups",
          ".dev.vars",
          "private",
          ".DS_Store",
        ].includes(x) ||
        x.startsWith(".env") ||
        x.startsWith(".dist-stage-"),
      ),
});
console.log(
  `Created ${target}. Fill trip-data.json, npm ci, then npm run build. Cloudflare setup is described in references/deployment.md.`,
);
