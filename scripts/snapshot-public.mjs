import fs from 'node:fs';
import path from 'node:path';
import {readState,dataDir} from '../server/storage.mjs';
const {content,settings}=readState();
function copyMedia(value){if(typeof value==='string'&&value.startsWith('/media/')){const name=path.basename(value);fs.mkdirSync('public/media',{recursive:true});fs.copyFileSync(path.join(dataDir,'uploads',name),path.join('public/media',name));}else if(value&&typeof value==='object')Object.values(value).forEach(copyMedia);}
copyMedia(settings);
fs.writeFileSync('published-site.json',JSON.stringify({content,settings},null,2)+'\n');
console.log('Public content snapshot updated; no credentials included.');
