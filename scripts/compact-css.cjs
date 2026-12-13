// Compact only the staged stylesheets. Keep comments, values, selectors and order intact.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {gzipSync}=require('node:zlib');
const postcss=require('postcss');
const folder=path.resolve(process.argv[2]||'public');
assert.notEqual(fs.realpathSync(folder),fs.realpathSync(process.cwd()));
const size=s=>[Buffer.byteLength(s),gzipSync(s).length];
const hashes={};
const digest=s=>require('node:crypto').createHash('sha256').update(s.replace(/\r\n/g,'\n')).digest('hex');
const totals=[0,0,0,0];
const signature=root=>JSON.stringify(root.toJSON(),(key,value)=>
  ['raws','source','inputs','sourceIndex'].includes(key)?undefined:value);
for(const name of fs.readdirSync(folder).filter(n=>n.endsWith('.css'))){
  const file=path.join(folder,name);
  assert.ok(fs.lstatSync(file).isFile());
  const original=fs.readFileSync(file,'utf8');
  const ast=postcss.parse(original,{from:file});
  const before=signature(ast);
  ast.walk(node=>{
    node.raws.before='';
    if(node.type==='decl'){
      if(!node.prop.startsWith('--'))node.raws.between=':';
    }else if(node.type==='rule'||node.type==='atrule'){
      node.raws.between='';
      node.raws.after='';
    }
  });
  const result=ast.toString();
  assert.equal(signature(postcss.parse(result,{from:file})),before,name);
  const [bytes,gz]=size(original);
  const [after,compressed]=size(result);
  const use=after<bytes&&compressed<=gz;
  hashes[name]={source:digest(original),published:digest(use?result:original)};
  if(use)fs.writeFileSync(file,result);
  [bytes,gz,use?after:bytes,use?compressed:gz].forEach((v,i)=>totals[i]+=v);
}
const manifest=path.join(__dirname,'css-release.json');
if(process.argv.includes('--write-manifest'))fs.writeFileSync(manifest,JSON.stringify(hashes,null,2)+'\n');
else assert.deepEqual(hashes,require(manifest),'Regenere o manifesto do CSS com --write-manifest em uma cópia limpa das folhas de estilo.');
console.log('CSS em bytes [original, gzip original, final, gzip final]',totals);
