import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createReadStream} from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const run=promisify(execFile),write=process.argv.includes('--write'),root=process.cwd();
const inventoryFile=path.join(root,'assets/processed/video-inventory.json');
const approvedFile=path.join(root,'src/data/approved-videos.json');
const sourceDir=path.resolve(process.env.GOFOR_VIDEO_SOURCE||'assets/source/GOFOR ');
const outDir=path.join(root,'public/media/video');
if(process.platform!=='darwin')throw Error('Video encoding requires the existing macOS avconvert utility.');
const inventory=JSON.parse(await fs.readFile(inventoryFile,'utf8'));
const approved=JSON.parse(await fs.readFile(approvedFile,'utf8'));
const items=inventory.items.filter(x=>x.publishStatus==='approved');
console.log(`${write?'WRITE':'DRY RUN'} · ${items.length} approved / ${inventory.items.length} inventoried videos`);
let inputBytes=0;
for(const item of items){const st=await fs.stat(path.join(sourceDir,item.source));inputBytes+=st.size;console.log(`${item.filename} · ${item.width}×${item.height} · ${(st.size/1048576).toFixed(1)} MB · planned MP4 1080p master + 720p mobile variants`)}
if(!items.length){console.log('Nothing encoded. Unapproved videos remain local drafts.');process.exit(0)}
if(!write){console.log(`Approved input total ${(inputBytes/1e9).toFixed(2)} GB. No files written; pass --write to encode.`);process.exit(0)}
await fs.mkdir(outDir,{recursive:true});
async function sha256(file){const hash=crypto.createHash('sha256');for await(const chunk of createReadStream(file))hash.update(chunk);return hash.digest('hex')}
for(const item of items){
 const source=path.join(sourceDir,item.source),id=item.id;
 const master=path.join(outDir,`${id}-1080.mp4`),mobile=path.join(outDir,`${id}-720.mp4`),hash=await sha256(source);
 for(const [dest,preset] of [[master,'PresetAppleM4V1080pHD'],[mobile,'PresetAppleM4V720pHD']]){
  let exists=false;try{await fs.access(dest);exists=true}catch{}
  if(!exists||item.optimization?.sourceSha256!==hash)await run('/usr/bin/avconvert',['--source',source,'--output',dest,'--preset',preset,'--replace']);
 }
 const masterStat=await fs.stat(master),mobileStat=await fs.stat(mobile);
 item.optimization={sourceSha256:hash,masterBytes:masterStat.size,mobileBytes:mobileStat.size,master:`/media/video/${id}-1080.mp4`,mobile:`/media/video/${id}-720.mp4`,metadataFilter:'avconvert default metadata filtering'};
 const record=approved.find(x=>x.id===id);if(record){record.src=item.optimization.master;record.mobileSrc=item.optimization.mobile;record.optimization=item.optimization}
}
await fs.writeFile(inventoryFile,JSON.stringify(inventory,null,2));
await fs.writeFile(approvedFile,JSON.stringify(approved,null,2));
console.log('Encoded approved videos. Output file sizes are recorded. Originals were read only.');
