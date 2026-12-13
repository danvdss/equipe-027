const fs = require("node:fs");
const { createHash } = require("node:crypto");
const assert = require("node:assert/strict");

const base = "https://danvdss.github.io/equipe-027/";
const manifestPath = "ot-embedded/bundle-manifest.json";
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const bundlePath = "ot-embedded/" + manifest.asset;
const paths = new Set(["controlados.html","controlados-dados.json","equipe-027.svg", "manrope.woff2", "MANROPE-OFL.txt", "index.html", "receituario.html", manifestPath, bundlePath]);
for (const html of ["index.html", "receituario.html", "controlados.html"]) {
  const source = fs.readFileSync(html, "utf8");
  for (const match of source.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css))(?:\?v=[^"]+)?"/g)) {
    paths.add(match[1]);
  }
}

const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const textHash = bytes => sha(bytes.toString("utf8").replace(/\r\n/g, "\n"));

const styles = require("./scripts/css-release.json");
function checkStyle(file,body) {
  const expected=styles[file];
  assert.ok(expected,"CSS ausente do manifesto: "+file);
  assert.equal(textHash(fs.readFileSync(file)),expected.source,"Fonte CSS alterada: "+file);
  assert.equal(textHash(body),expected.published,"CSS de publicação divergente: "+file);
}

async function check() {
  for (const file of paths) {
    const response = await fetch(new URL(file, base), {
      signal: AbortSignal.timeout(20000), headers: { "cache-control": "no-cache" }
    });
    assert.equal(response.status, 200, "Arquivo não publicado: " + file);
    const body = Buffer.from(await response.arrayBuffer());
    if (file.endsWith(".css")) checkStyle(file,body);
    else if (file === "manrope.woff2") {
      assert.equal(sha(body),sha(fs.readFileSync(file)),file);
    } else if (file === bundlePath) {
      assert.equal(body.length, manifest.bytes);
      assert.equal(sha(body), manifest.sha256, "Pacote publicado diverge do manifesto do Projeto-TO.");
    } else {
      assert.equal(textHash(body), textHash(fs.readFileSync(file)), "Arquivo publicado divergente: " + file);
    }
  }
  console.log(paths.size + " recursos publicados com HTTP 200 e hashes conferidos, incluindo os bytes do Projeto-TO.");
}

module.exports={checkStyle};
if(require.main===module)check().catch(error => { console.error(error); process.exitCode = 1; });
