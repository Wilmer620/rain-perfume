const fs=require('fs');
const f='scripts/prepare-specimens.cjs';
let code=fs.readFileSync(f,'utf8');
code=code.replace("const {data, info} = await sharp(source)",`let pixels = source;
   const sourceLayers=[];
   if(p.group==='world' && !p.collection) {
     const prefix=source.replace(/\\.png$/,'');
     const shell=prefix+'-shell.png', liquid=prefix+'-liquid.png';
     pixels=await sharp(shell).composite([{input:liquid}]).png().toBuffer();
     sourceLayers.push(path.relative(assetRoot,shell),path.relative(assetRoot,liquid));
   }
   const {data, info} = await sharp(pixels)`);
code=code.replace("await sharp(source).extract","await sharp(pixels).extract").replace("source:entry.src,width","source:entry.src,sourceLayers,width");
fs.writeFileSync(f,code);
