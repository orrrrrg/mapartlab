// Prüft die Kartenschattierung im Flach-Modus: Ton aus Export-Geometrie = Ton der Vorschau
const fs=require('fs');const M=require('./core.js');const B=JSON.parse(fs.readFileSync('blocks.json'));
const W=256,H=256,rgba=new Uint8ClampedArray(W*H*4);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4;const t=(x>>7)+2*(y>>7);
 rgba[p]=(x*3+t*60)%256; rgba[p+1]=(y*2+t*90)%256; rgba[p+2]=((x^y)+t*40)%256; rgba[p+3]=255;
 if(((x>>4)+(y>>4))%3===0){rgba[p]=75;rgba[p+1]=79;rgba[p+2]=79;}} // viele Mud-Flächen
const q=M.processImage(rgba,W,H,W,H,B,B.map(()=>true),{dither:process.env.D||'floyd',serpentine:true});
fs.writeFileSync('expected_shading.json',JSON.stringify({W,indices:Array.from(q.indices),tones:Array.from(q.tones),rgba:Array.from(q.rgba),nbt:B.map(b=>b.nbt),cs:B.map(b=>b.cs),tonesRGB:M.TONES}));
M.exportSplitZip(q.indices,2,2,B,'shade',null).then(async b=>fs.writeFileSync('shade_split.zip',Buffer.from(await b.arrayBuffer())));
