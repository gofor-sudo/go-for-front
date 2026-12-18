import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import os from 'node:os';
import {execFileSync} from 'node:child_process';

const args=process.argv.slice(2),arg=(n,d)=>args.find(x=>x.startsWith(`--${n}=`))?.split('=').slice(1).join('=')??d;
const write=args.includes('--write'),source=path.resolve(arg('source','assets/source')),output=path.resolve(arg('output','assets/processed'));
const categories=['aircraft-interiors','flight-deck-cabin','exterior-detailing','brightwork-polishing','airstair-detailing','professional-equipment','before-after','unassigned'];
const category=arg('category','unassigned');if(!categories.includes(category))throw Error(`Invalid category ${category}`);
const imageExt=/\.(jpe?g|png|webp|tiff?|heic|heif|avif)$/i;
async function walk(dir){const out=[];for(const ent of await fs.readdir(dir,{withFileTypes:true})){const full=path.join(dir,ent.name);if(ent.isDirectory())out.push(...await walk(full));else if(ent.isFile())out.push(full)}return out.sort()}
let files;try{files=await walk(source)}catch(e){if(e.code==='ENOENT'){console.log(`Source directory not found: ${source}`);process.exit(0)}throw e}
const imageFiles=files.filter(f=>imageExt.test(f)),unsupported=files.filter(f=>!imageExt.test(f)&&!path.basename(f).startsWith('.'));
const priorPath=path.join(output,'media-manifest.json');let prior={items:[]};try{prior=JSON.parse(await fs.readFile(priorPath,'utf8'))}catch{}
const exact=new Map(),hashes=[],items=[],bad=[];let sourceBytes=0,estimatedBytes=0;
function distance(a,b){let n=0;for(let v=a^b;v;v&=v-1n)n++;return n}
const scratch=await fs.mkdtemp(path.join(os.tmpdir(),'gofor-media-'));
function readImage(file){if(!/\.heif?$/i.test(file))return fs.readFile(file);if(process.platform!=='darwin')throw Error('HEIC requires macOS sips on this system; source is untouched.');const jpg=path.join(scratch,crypto.randomUUID()+'.jpg');execFileSync('sips',['-s','format','jpeg',file,'--out',jpg],{stdio:'ignore'});return fs.readFile(jpg)}
for(const [sortOrder,file] of imageFiles.entries()){
 const rel=path.relative(source,file),st=await fs.stat(file);sourceBytes+=st.size;let bytes;try{bytes=await readImage(file)}catch(e){bad.push({source:rel,error:String(e.message||e)});continue}const sha=crypto.createHash('sha256').update(bytes).digest('hex');
 const duplicateOf=exact.get(sha);if(duplicateOf){items.push({id:path.basename(file),source:rel,duplicateOf,sha256:sha,publishStatus:'excluded'});continue}exact.set(sha,rel);
 try{
  const img=sharp(bytes).rotate(),meta=await img.metadata();await img.clone().resize({width:320,withoutEnlargement:true}).webp({quality:82}).toBuffer();
  const {data}=await sharp(bytes).rotate().resize(9,8,{fit:'fill'}).greyscale().raw().toBuffer({resolveWithObject:true});let ah=0n;for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(data[y*9+x]>data[y*9+x+1])ah|=1n<<BigInt(y*8+x);
  const near=hashes.find(x=>distance(ah,x.ah)<=5);hashes.push({source:rel,ah});
  const old=prior.items.find(x=>x.source===rel&&x.sha256===sha);const id=(rel.replace(/\.[^.]+$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||`photo-${sortOrder+1}`);
  const row={...old,id,source:rel,sha256:sha,width:meta.width,height:meta.height,category:old?.category??category,title:old?.title??'',caption:old?.caption??'',description:old?.description??'',alt:old?.alt??'Editorial review required',sortOrder,publishStatus:old?.publishStatus??'draft',beforeAfterGroup:old?.beforeAfterGroup??null,featured:old?.featured??false,nearDuplicateOf:near?.source??null,similarityReview:near?'required':'clear'};items.push(row);
  const factors=[320,640,960,1600].map(w=>Math.min(1,w/(meta.width||1)));estimatedBytes+=Math.round(st.size*factors.reduce((a,x)=>a+x*x,0)*.42);
 }catch(e){bad.push({source:rel,error:String(e.message||e)});}
}
const movies=unsupported.filter(f=>/\.(mov|mp4|m4v|avi)$/i.test(f)),docs=unsupported.filter(f=>/\.(pdf)$/i.test(f)),other=unsupported.filter(f=>!movies.includes(f)&&!docs.includes(f));
console.log(`${write?'WRITE':'DRY RUN'} ${source}`);console.log(`Images discovered: ${imageFiles.length}; decodable: ${items.filter(x=>!x.duplicateOf).length}; invalid: ${bad.length}; exact duplicates: ${items.filter(x=>x.duplicateOf).length}; near-duplicate candidates: ${items.filter(x=>x.nearDuplicateOf).length}`);console.log(`Source image bytes: ${(sourceBytes/1e9).toFixed(2)} GB; rough derivatives estimate: ${(estimatedBytes/1e9).toFixed(2)} GB (estimate only)`);console.log(`Non-image files: ${unsupported.length} total (${movies.length} video, ${docs.length} PDF, ${other.length} other)`);if(bad.length)console.log('Decode errors:',JSON.stringify(bad,null,2));if(unsupported.length)console.log('Unsupported files:',JSON.stringify(unsupported.map(f=>path.relative(source,f))));
if(bad.length)process.exitCode=2;
if(!write){console.log('No files written. Add --write after reviewing this report.');await fs.rm(scratch,{recursive:true,force:true});process.exit();}
if(bad.length){await fs.rm(scratch,{recursive:true,force:true});throw Error('Refusing to write derivatives while one or more images failed validation.');}
await fs.mkdir(output,{recursive:true});
const manifest={version:2,generatedAt:new Date().toISOString(),sourceDirectory:path.relative(process.cwd(),source),policy:'All imports are drafts. Manually approve and publish only after privacy and rights review.',categories,items};await fs.writeFile(priorPath,JSON.stringify(manifest,null,2));
for(const row of items){if(row.duplicateOf)continue;let from=path.join(source,row.source),base=path.join(output,row.id);if(/\.heif?$/i.test(from)){const jpg=path.join(scratch,crypto.randomUUID()+'.jpg');execFileSync('sips',['-s','format','jpeg',from,'--out',jpg],{stdio:'ignore'});from=jpg}for(const width of [320,640,960,1600]){const dest=`${base}-${width}.webp`;try{await fs.access(dest);if(prior.items.some(x=>x.source===row.source&&x.sha256===row.sha256))continue}catch{}await sharp(from).rotate().resize({width,withoutEnlargement:true}).webp({quality:82,effort:5}).toFile(dest)}}
await fs.writeFile(priorPath,JSON.stringify(manifest,null,2));console.log(`Wrote derivatives and manifest to ${output}. Originals were read only.`);await fs.rm(scratch,{recursive:true,force:true});
