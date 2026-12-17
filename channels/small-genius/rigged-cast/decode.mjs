// meshopt-compressed GLB -> plain GLB (so numpy can read it)
import fs from "fs"; import path from "path"; import { pathToFileURL } from "url";
const { MeshoptDecoder } = await import(pathToFileURL(path.resolve("../pipeline-compare/winklore/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js")).href); await MeshoptDecoder.ready;
for (const dir of ["motion", "motion/bird"]) for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".glb"))) {
  const b = fs.readFileSync(path.join(dir, f)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n); if (!(j.extensionsUsed || []).includes("EXT_meshopt_compression")) continue;
  const out = []; let o = 0;
  for (const v of j.bufferViews) { const e = v.extensions?.EXT_meshopt_compression; let d;
    if (e) { d = new Uint8Array(e.count * e.byteStride); MeshoptDecoder.decodeGltfBuffer(d, e.count, e.byteStride, bin.subarray(e.byteOffset || 0, (e.byteOffset || 0) + e.byteLength), e.mode, e.filter); if (e.mode === "ATTRIBUTES") v.byteStride = e.byteStride; delete v.extensions; }
    else d = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    v.buffer = 0; v.byteOffset = o; v.byteLength = d.length; out.push(Buffer.from(d)); o += d.length; const p = (4 - o % 4) % 4; if (p) { out.push(Buffer.alloc(p)); o += p; } }
  j.buffers = [{ byteLength: o }]; j.extensionsUsed = j.extensionsUsed.filter((x) => x !== "EXT_meshopt_compression"); delete j.extensionsRequired;
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]); const h = Buffer.alloc(20); h.write("glTF", 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + o, 8); h.writeUInt32LE(js.length, 12); h.write("JSON", 16); const h2 = Buffer.alloc(8); h2.writeUInt32LE(o, 0); h2.write("BIN\0", 4);
  fs.writeFileSync(path.join(dir, f), Buffer.concat([h, js, h2, ...out]));
}
