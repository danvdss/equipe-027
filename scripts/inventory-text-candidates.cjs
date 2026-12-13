/** Static index of candidate text locations; no literal contents or clinical data exported. */
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const cp = require("node:child_process");
const { JSDOM } = require("jsdom");
const ts = require(process.env.E027_TS || "typescript");
const git = process.env.E027_GIT || "git";
const arg = name => process.argv.find(x => x.startsWith(name+"="))?.slice(name.length+1);
const to = arg("--to-source");
const out = arg("--out");
if (!to || !out) throw Error("Use --to-source=<checkout> --out=<new directory>");
if (fs.existsSync(out)) throw Error("Output directory must not exist");
const manifest = JSON.parse(fs.readFileSync("ot-embedded/bundle-manifest.json","utf8"));
const toHead = cp.execFileSync(git,["-C",to,"rev-parse","HEAD"],{encoding:"utf8"}).trim();
if (manifest.commit !== toHead) throw Error("TO source does not match manifest");
const dirty = cp.execFileSync(git,["-C",to,"status","--porcelain"],{encoding:"utf8"}).trim();
if(dirty) throw Error("TO source must be clean");
const sources = [];
const rows = [];
const tracked = cp.execFileSync(git,["-C",to,"ls-files","-z"],{encoding:"utf8"}).split("\0").filter(f=>/^src\/.+\.(tsx?|jsx?)$/.test(f)).sort();
const hostHtml = ["index.html","receituario.html","controlados.html"];
const js = new Set();
const labelAttributes = new Set(["title","aria-label","aria-description","placeholder","alt","label"]);
const humanCandidate = s => /\p{L}/u.test(s) && !/^\s*$/.test(s) && !/^data:/i.test(s.trim());
const hash = s => crypto.createHash("sha256").update(s).digest("hex");
function source(root,file,prefix,kind) {
  const bytes=fs.readFileSync(path.join(root,file));
  const normalized=bytes.toString("utf8").replace(/\r\n/g,"\n");
  const id=prefix+file;
  sources.push({file:id,kind,normalizedSha256:hash(normalized),bytesNormalized:Buffer.byteLength(normalized)});
  return {id,code:normalized};
}
function category(scope,kind,raw) {
  if (kind==="json") return "structured-text-candidate";
  if (/^jsx|^html/.test(kind)|| /<\/?[a-z][\s>]/i.test(raw)) return "interface-candidate";
  if (/compose|opening|narrativ|evolution|format|buildtext|describe/i.test(scope)) return "narrative-candidate";
  if (/error|issue|warning|validat|notice|message/i.test(scope)) return "feedback-candidate";
  return "unclassified-literal";
}
function add(file,line,column,scope,kind,raw,condition=null,location=null) {
  if (!humanCandidate(raw)) return;
  rows.push({id:file+":"+line+":"+column+":"+kind+(location?":"+location:""),file,line,column,scope,kind,category:category(scope,kind,raw),condition,location,expectedOutput:null,technicalReview:"pending",professionalReview:"pending",test:null});
}
function scopeOf(node) {
  const names=[];
  for(let n=node.parent;n;n=n.parent) {
    if((ts.isFunctionDeclaration(n)||ts.isMethodDeclaration(n)||ts.isClassDeclaration(n)||ts.isVariableDeclaration(n)) && n.name && ts.isIdentifier(n.name)) names.unshift(n.name.text);
  }
  return names.join(".")||"(module)";
}
function parseJs(file,code,offset=0,fullCode=code) {
  const ast=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true,file.endsWith(".tsx")?ts.ScriptKind.TSX:file.endsWith(".ts")?ts.ScriptKind.TS:ts.ScriptKind.JSX);
  if(ast.parseDiagnostics.length) throw Error("Parse diagnostic in "+file+" ("+ast.parseDiagnostics.length+")");
  const lineCol = pos => {
    const before=fullCode.slice(0,pos+offset);
    return [before.split("\n").length,pos+offset-before.lastIndexOf("\n")];
  };
  function walk(node) {
    let kind=null,raw=null;
    if(ts.isStringLiteral(node)){kind="js-string";raw=node.text;}
    else if(ts.isNoSubstitutionTemplateLiteral(node)||ts.isTemplateHead(node)||ts.isTemplateMiddle(node)||ts.isTemplateTail(node)){kind="js-template";raw=node.text;}
    else if(ts.isJsxText(node)){kind="jsx-text";raw=node.getText(ast);}
    if(kind) {
      const [line,column]=lineCol(node.getStart(ast));
      let condition=null;
      for(let n=node.parent;n;n=n.parent)if(ts.isIfStatement(n)||ts.isConditionalExpression(n)||ts.isCaseClause(n)||ts.isDefaultClause(n)){
        const [l,c]=lineCol(n.getStart(ast));condition={kind:ts.SyntaxKind[n.kind],line:l,column:c};break;
      }
      add(file,line,column,scopeOf(node),kind,raw,condition);
    }
    ts.forEachChild(node,walk);
  }
  walk(ast);
}
for (const name of hostHtml) {
  const {id,code}=source(".",name,"host/","html");
  const dom=new JSDOM(code,{includeNodeLocations:true});
  const d=dom.window.document;
  for(const element of d.querySelectorAll("script[src],script[data-growth-src]")){
    const f=(element.getAttribute("src")||element.dataset.growthSrc).split(/[?#]/)[0];
    if(!f.endsWith(".min.js")&&!/^https?:/.test(f)&&fs.existsSync(f))js.add(f);
  }
  for(const element of d.querySelectorAll("*")){
    const loc=dom.nodeLocation(element);
    if(!loc)continue;
    if(element.tagName==="SCRIPT"&&!element.src&&(!element.type||element.type==="module"||element.type==="text/javascript")){
      parseJs(id,element.textContent,loc.startTag.endOffset,code);
      continue;
    }
    if(["SCRIPT","STYLE"].includes(element.tagName))continue;
    for(const attr of element.attributes)if(labelAttributes.has(attr.name)){
      const a=loc.attrs?.[attr.name];if(a)add(id,a.startLine,a.startCol,element.tagName,"html-attribute",attr.value,null,attr.name);
    }
    for(const child of element.childNodes)if(child.nodeType===3){
      const c=dom.nodeLocation(child);if(c)add(id,c.startLine,c.startCol,element.tagName,"html-text",child.textContent);
    }
  }
  dom.window.close();
}
for(const f of [...js].sort()){
  const s=source(".",f,"host/","script");parseJs(s.id,s.code);
}
for(const f of tracked){const s=source(to,f,"to-source/","source");parseJs(s.id,s.code);}
for(const f of ["controlados-dados.json","growth-sources.json"]){
  const s=source(".",f,"host/","data");
  function walk(value,keys){
    if(typeof value==="string")add(s.id,1,1,"data","json",value,null,JSON.stringify(keys));
    else if(value&&typeof value==="object")for(const [k,v] of Object.entries(value))walk(v,[...keys,k]);
  }
  walk(JSON.parse(s.code),[]);
}
const ids=new Set(rows.map(r=>r.id));
if(ids.size!==rows.length)throw Error("Duplicate candidate IDs");
const totals={};
for(const row of rows)totals[row.category]=(totals[row.category]||0)+1;
const summary={schema:1,sourceTO:toHead,sourceFiles:sources.length,candidates:rows.length,hostCandidates:rows.filter(r=>r.file.startsWith("host/")).length,toCandidates:rows.filter(r=>r.file.startsWith("to-source/")).length,categories:totals,sources,limitations:["Static overinclusive candidates, not verified visible text; runtime interpolation, CSS content, accessibility names, dynamic values, rendered conditions and external content require separate review.","Private-source literal contents are deliberately omitted; no instrument reproduction or credential values.","JSON locations are keys, not source line numbers; TO source includes tracked src files regardless of reachability in the embedded build.","No clinical approval or completeness claim; expected output and test links remain pending until each variant is reviewed."]};
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"candidate-index.jsonl"),rows.map(JSON.stringify).join("\n")+"\n");
fs.writeFileSync(path.join(out,"inventory-summary.json"),JSON.stringify(summary,null,2)+"\n");
// Public host evidence contains locations only. The detailed private-source index stays local.
const host=rows.filter(r=>r.file.startsWith("host/"));
const fields=["id","file","line","column","scope","kind","category","condition","location","expectedOutput","technicalReview","professionalReview","test"];
const cell=value=>value==null?"—":typeof value==="object"?JSON.stringify(value):String(value).replace(/\t/g,"\\t").replace(/\r?\n/g,"\\n");
const tsv=fields.join("\t")+"\n"+host.map(row=>fields.map(k=>cell(row[k])).join("\t")).join("\n")+"\n";
fs.writeFileSync(path.join(out,"candidate-index-host.tsv"),tsv);
const publicSummary={...summary,fullIndexSha256:hash(rows.map(JSON.stringify).join("\n")+"\n"),hostIndexSha256:hash(tsv),sources:sources.filter(s=>s.file.startsWith("host/")).map(s=>({...s,candidates:host.filter(row=>row.file===s.file).length})),privateSourceFileCount:sources.filter(s=>s.file.startsWith("to-source/")).length};
fs.writeFileSync(path.join(out,"inventory-public-summary.json"),JSON.stringify(publicSummary,null,2)+"\n");
console.log(JSON.stringify({sourceFiles:sources.length,candidates:rows.length,hostCandidates:summary.hostCandidates,toCandidates:summary.toCandidates,categories:totals}));
