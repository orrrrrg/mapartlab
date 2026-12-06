const fs=require('fs');const M=require('./core.js');const B=JSON.parse(fs.readFileSync('blocks.json'));
const W=256,H=256,rgba=new Uint8ClampedArray(W*H*4);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4;
 // jedes Tile anders: Farbverlauf + tile-abhängige Tönung
 const t=(x>>7)+2*(y>>7); rgba[p]=(x*3+t*60)%256; rgba[p+1]=(y*2+t*90)%256; rgba[p+2]=((x^y)+t*40)%256; rgba[p+3]=255;
 // Mud-Fläche oben links in jedem Tile (Noobline-Reihe)
 if((x&127)<8&&(y&127)<4){rgba[p]=75;rgba[p+1]=79;rgba[p+2]=79;}}
const q=M.quantize(rgba,W,H,B,B.map(()=>true),true);
const mud=B.findIndex(b=>b.nbt===M.SUPPORT_BLOCK);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const tx=x>>7,ty=y>>7,c=x&127,r=y&127,p=y*W+x;
 // Split 1_1: nur Mud; Split 1_0: freie Kanten links (2 Spalten) und oben (2 Reihen)
 if(tx===1&&ty===1)q.indices[p]=mud;
 else if(tx===1&&ty===0&&(c<2||r<2))q.indices[p]=mud;
 // Split 0_1: rechte Spalte und unterste Reihe ohne Block (NONE)
 else if(tx===0&&ty===1&&(c===127||r===127))q.indices[p]=M.NONE;}
fs.writeFileSync('expected.json',JSON.stringify({W,indices:Array.from(q.indices),nbt:B.map(b=>b.nbt),args:B.map(b=>b.args)}));
M.exportSplitZip(q.indices,2,2,B,'test',null).then(async b=>{fs.writeFileSync('test_split.zip',Buffer.from(await b.arrayBuffer()));console.log('zip',b.size);});
