import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const bundle = await build({
  entryPoints: ["main.js"],
  bundle: true,
  loader: { ".webp": "dataurl", ".glb": "dataurl" },
  minify: true,
  write: false,
  legalComments: "inline",
});
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/index.html",
  readFileSync("index.html", "utf8").replace(
    '<script src="dist/game.js"></script>',
    () =>
      "<script>" +
      bundle.outputFiles[0].text.replaceAll("</script", "<\\/script") +
      "</script>",
  ),
);
