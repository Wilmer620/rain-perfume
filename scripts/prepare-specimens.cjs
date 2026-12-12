const fs = require('node:fs');
const path = require('node:path');
const assetRoot = 'C:/Users/Ara/rain-website';
const sharp = require(path.join(assetRoot, 'node_modules/sharp'));
async function main() {
 const catalogFile = 'public/assets/catalog.json';
 const catalog = JSON.parse(fs.readFileSync(catalogFile));
 const map = JSON.parse(fs.readFileSync(path.join(assetRoot,'index.html'),'utf8').match(/<script id="perfumeBottleMap"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const manifest = [];
 fs.mkdirSync('public/assets/specimens',{recursive:true});
 for (const p of catalog.products) {
   const entry = map[p.key];
   if (!entry) throw Error('No verified image for ' + p.id);
   const source = path.join(assetRoot, entry.src);
   let pixels = source;
   const sourceLayers=[];
   if(p.group==='world' && !p.collection) {
     const prefix=source.replace(/\.png$/,'');
     const shell=prefix+'-shell.png', liquid=prefix+'-liquid.png';
     pixels=await sharp(shell).composite([{input:liquid}]).png().toBuffer();
     sourceLayers.push(path.relative(assetRoot,shell),path.relative(assetRoot,liquid));
   }
   const {data, info} = await sharp(pixels).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   let l=info.width, t=info.height, r=0, b=0;
   for(let y=0;y<info.height;y++) for(let x=0;x<info.width;x++) {
     if(data[(y*info.width+x)*4+3]<20) continue;
     l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   }
   if(r<=l||b<=t) throw Error('Empty bottle '+p.id);
   const image='assets/specimens/'+p.id+'.webp';
   const output=await sharp(pixels).extract({left:l,top:t,width:r-l+1,height:b-t+1})
     .resize({width:1050,height:1400,fit:'inside',withoutEnlargement:true})
     .webp({quality:94,alphaQuality:100,effort:4}).toFile('public/'+image);
   Object.assign(p,{image,imageKind:'cutout',imageScale:0.86});
   manifest.push({id:p.id,source:entry.src,sourceLayers,width:output.width,height:output.height,bytes:output.size});
 }
 fs.writeFileSync(catalogFile,JSON.stringify(catalog,null,2));
 fs.writeFileSync('docs/specimens.json',JSON.stringify(manifest,null,2));
 console.log('Verified individual specimens:',manifest.length);
}
main().catch(e=>{console.error(e);process.exitCode=1});
