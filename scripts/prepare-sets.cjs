const fs=require('node:fs'), path=require('node:path');
const sharp=require('C:/Users/Ara/rain-website/node_modules/sharp');
(async()=>{
 const file='C:/Users/Ara/.codex/generated_images/01a07106-e588-7402-bfc9-38313d31c2ab/exec-72be0a06-dfbd-45d0-a1ed-19f5c68fa793.png';
 const {width,height}=await sharp(file).metadata();
 fs.mkdirSync('public/assets/sets',{recursive:true});
 const names=['sojourn','world','feast','cosmos','seasons','after'];
 for(const [i,name] of names.entries()){
  const left=Math.round((i%3)*width/3),top=Math.round(Math.floor(i/3)*height/2);
  const right=Math.round((i%3+1)*width/3),bottom=Math.round((Math.floor(i/3)+1)*height/2);
  await sharp(file).extract({left:left+2,top:top+2,width:right-left-4,height:bottom-top-4}).webp({quality:94}).toFile('public/assets/sets/'+name+'.webp');
 }
 console.log({width,height,sets:names});
})();
