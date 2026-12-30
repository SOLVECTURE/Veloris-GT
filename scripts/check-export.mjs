import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const routes = ["", "gt", "engineering", "atelier", "gallery", "angles", "contact", "configure", "viewing"];
for (const route of routes) {
  const dir = join("out", route);
  const html = readFileSync(join(dir,"index.html"),"utf8");
  assert.match(html, /<h1\b/);
  const segment = route ? "__next." + route + ".__PAGE__.txt" : "__next.__PAGE__.txt";
  assert.ok(existsSync(join(dir,segment)), "Missing prefetch segment " + route);
  for (const [,url] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
    const file = decodeURIComponent(url.split(/[?#]/)[0]);
    assert.ok(existsSync(join("out", file)), "Missing target " + file);
  }
}
console.log("Checked all nine routes, local links, prefetch segments and vehicle images.");

for(const shot of ["coast","front","profile","drive","tail","dial","cockpit","wheel","pearl","obsidian","garnet"])
  for(const size of ["","-800"]) assert.ok(existsSync("out/stills/"+shot+size+".webp"));
const model=readFileSync("out/models/veloris.glb");
const asset=JSON.parse(model.subarray(20,20+model.readUInt32LE(12)));
assert.equal(asset.meshes.length,95);
assert.equal(asset.images.length,4);
assert.ok(!asset.nodes.some(n=>/steeringemblem|license plate/i.test(n.name)));
assert.ok(existsSync("out/models/LICENSE.md"));
console.log("Checked V3 stills, model structure and attribution file.");

for(let i=0;i<=90;i++)assert.ok(existsSync("out/motion/"+i+".webp"));
for(const name of ["cockpit","wheel","seats","dashboard","metal"])
 for(const combo of ["00","01","10","11"])for(const size of ["","-800"])
  assert.ok(existsSync("out/cabin/"+name+"-"+combo+size+".webp"));
console.log("Checked V3 motion and all 40 interior render files.");

for(const angle of ["front","drive","profile"])for(const suffix of ["","-1","-2","-3"])
  for(const size of ["","-800"])assert.ok(existsSync("out/stills/"+angle+suffix+size+".webp"));
for(const name of ["coast","garnet","obsidian","pearl","lamp"])
  for(const size of ["","-800"])assert.ok(existsSync("out/stills/"+name+size+".webp"));
console.log("Checked gallery angles, paints and headlamp detail.");


