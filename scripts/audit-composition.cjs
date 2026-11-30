// Usage: node scripts/audit-composition.cjs <checkout do Projeto-TO>
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const {createRequire} = require("node:module");
const {pathToFileURL} = require("node:url");
const {JSDOM} = require("jsdom");

async function main() {
  const host = process.cwd();
  if (!process.argv[2]) throw Error("Informe o checkout autorizado do Projeto-TO.");
  const source = path.resolve(process.argv[2]);
  const sourceRequire = createRequire(path.join(source, "package.json"));
  const ts = sourceRequire("typescript");
  const dom = new JSDOM(fs.readFileSync("index.html","utf8"));
  const files = [...dom.window.document.querySelectorAll("script[src]")]
    .map(el => el.getAttribute("src").split("?")[0]).filter(f => !f.endsWith(".min.js"));
  dom.window.close();
  const program = ts.createProgram(files, {allowJs:true, noResolve:true, noLib:true, target:ts.ScriptTarget.Latest});
  const checker = program.getTypeChecker();
  const links = new Set();
  for (const file of files) {
    const unit = program.getSourceFile(file);
    function visit(node) {
      if (ts.isIdentifier(node)) {
        const symbol = ts.isShorthandPropertyAssignment(node.parent)
          ? checker.getShorthandAssignmentValueSymbol(node.parent) : checker.getSymbolAtLocation(node);
        for (const decl of symbol?.declarations || []) {
          const origin = path.relative(host, path.resolve(decl.getSourceFile().fileName)).replaceAll("\\","/");
          if (origin !== file && files.includes(origin)) links.add([file,origin,node.text].join(" → "));
        }
      }
      ts.forEachChild(node,visit);
    }
    visit(unit);
  }

  const manifest = JSON.parse(fs.readFileSync("ot-embedded/bundle-manifest.json","utf8"));
  process.chdir(source);
  const {build} = await import(pathToFileURL(path.join(path.dirname(sourceRequire.resolve("vite/package.json")),"dist/node/index.js")).href);
  const built = await build({root:source,configFile:path.join(source,"vite.embedded.config.ts"),logLevel:"silent",build:{write:false}});
  const chunk = [built].flat().flatMap(result => result.output).find(out => out.fileName === manifest.asset);
  if (!chunk || chunk.type !== "chunk") throw Error("Bundle esperado ausente no build.");
  const bytes = Buffer.byteLength(chunk.code,"utf8");
  const sha256 = crypto.createHash("sha256").update(chunk.code).digest("hex");
  if (sha256 !== manifest.sha256 || bytes !== manifest.bytes) throw Error("O build reproduzido diverge do manifesto; composição não atestada.");
  const packages = {};
  for (const [id, module] of Object.entries(chunk.modules)) {
    const dependency = id.replaceAll("\\","/").split("/node_modules/").pop();
    const parts = dependency.split("/");
    const group = dependency === id.replaceAll("\\","/") ? "origem e módulos virtuais" :
      parts[0].startsWith("@") ? parts.slice(0,2).join("/") : parts[0];
    const entry = packages[group] ||= {modules:0,renderedLength:0};
    entry.modules++;
    entry.renderedLength += module.renderedLength;
  }
  console.log(JSON.stringify({hostScripts:files, resolvedReferences:[...links].sort(), bundle:{sourceCommit:manifest.commit,bytes,sha256,packages}},null,2));
}
main().catch(error => {console.error(error.message);process.exitCode=1;});
