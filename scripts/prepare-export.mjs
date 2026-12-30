import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

// On Windows the static segment writer can keep a directory separator
// where the App Router's prefetch URL uses a dot. Keep both paths valid.
for (const route of readdirSync("out", {withFileTypes:true})) {
  if (!route.isDirectory()) continue;
  const dir = join("out",route.name);
  const segment = "__next." + route.name;
  const original = join(dir,segment,"__PAGE__.txt");
  const url = join(dir,segment+".__PAGE__.txt");
  if (existsSync(original) && !existsSync(url)) copyFileSync(original,url);
}
