import { build } from "esbuild";
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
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

// Keep the hosted page light and include the soundtrack in the offline edition.
const track = "music/discovery-in-the-deep.mp3";
mkdirSync("dist/music", { recursive: true });
copyFileSync(track, "dist/" + track);
writeFileSync(
  "dist/The-Nook.html",
  readFileSync("dist/index.html", "utf8").replace(
    track,
    () => "data:audio/mpeg;base64," + readFileSync(track, "base64"),
  ),
);
