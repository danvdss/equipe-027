const fs = require("node:fs");
const { createHash } = require("node:crypto");
const assert = require("node:assert/strict");

const base = "https://danvdss.github.io/equipe-027/";
const entries = ["index.html", "receituario.html", "controlados.html"];
const resources = ["equipe-027.svg", "manrope.woff2", "MANROPE-OFL.txt"];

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
  for (const file of [...entries, ...resources]) {
    const response = await fetch(new URL(file, base), {
      signal: AbortSignal.timeout(20000), headers: { "cache-control": "no-cache" }
    });
    assert.equal(response.status, 200, "Arquivo não publicado: " + file);
    const content = Buffer.from(await response.arrayBuffer());
    const local = fs.readFileSync(entries.includes(file) ? "pages/mudanca.html" : file);
    const hash = file.endsWith(".woff2") ? sha : textHash;
    assert.equal(hash(content), hash(local), "Conteúdo publicado divergente: " + file);
  }
  console.log("Aviso e recursos visuais conferidos nos três endereços anteriores.");
}

module.exports={checkStyle};
if(require.main===module)check().catch(error => { console.error(error); process.exitCode = 1; });
