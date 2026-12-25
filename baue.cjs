// Die archivierten CDN-Dateien werden beim Bauen geprüft. Im Spiel bleibt der Einzelmodus offline.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto'),esbuild=require('esbuild');
process.chdir(__dirname);
const read=name=>fs.readFileSync(name,'utf8');
const digest=(bytes,enc='hex')=>createHash('sha256').update(bytes).digest(enc);
// https://cdn.jsdelivr.net/npm/three@0.180.0/ mit build/three.{core,module}.min.js und LICENSE
for(const [file,expected] of Object.entries({
  'three/three.core.min.js':'61ba0df005b05991361d040d8ff670e1aadfd0ce7aeebd1fdb0725957a8957de',
  'three/three.module.min.js':'e2b5ee6bccd38fd6d8a2428546b83c5f2426d84b152ef82be8055556e3b40eb6',
  'three/LICENSE':'bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601',
  'pq.min.js':'c67db9ce7f5ddc8628dcbacebfb27810827779ae0d303d2594e246493ad0a1b9'
})){
  if(digest(fs.readFileSync('vendor/'+file))!==expected)throw Error('Unerwartete Datei in vendor • '+file);
}
const bundle=esbuild.buildSync({
  entryPoints:['src/spiel.js'],charset:'utf8',bundle:true,treeShaking:true,
  target:'es2022',write:false,format:'esm',minify:true,legalComments:'none',
  alias:{three:'./vendor/three/three.module.min.js'}
}).outputFiles[0].text;
const js='/*! Three.js 0.180.0\n'+read('vendor/three/LICENSE')+'\n*/\n'+bundle;
const modules='<script>\n'+read('vendor/pq.min.js')+'</script>\n<script type="module">\n'+js.replaceAll('</script','<\\/script')+'</script>';
let page=read('src/rahmen.txt').replace('%%SCRIPT%%',()=>modules);
const scripts=[...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
const hashes=scripts.map(m=>"'sha256-"+digest(m[1],'base64')+"'").join(' ');
const policy="default-src 'none'; script-src "+hashes+"; style-src 'unsafe-inline'; img-src data: blob:; connect-src wss://0.peerjs.com; base-uri 'none'; form-action 'none'; object-src 'none'";
page=page.replace('<meta charset="utf-8">',s=>s+'\n<meta http-equiv="Content-Security-Policy" content="'+policy+'">');
if(!page.includes(policy)||scripts.length<2||/%%[A-Z]+%%/.test(page))throw Error('Vorlage unvollständig');
if(process.argv.includes('--check')){
  if(page!==read('index.html'))throw Error('Bitte index.html erneut bauen.');
}else fs.writeFileSync('index.html',page);
console.log(digest(page),Buffer.byteLength(page)+' Bytes');
