import fs from 'node:fs';
import path from 'node:path';
import {build} from 'vite';
await build({mode:'pages'});
const site=JSON.parse(fs.readFileSync('published-site.json','utf8'));
fs.writeFileSync('dist/site.json',JSON.stringify(site));
fs.writeFileSync('dist/.nojekyll','');
// Only visitor assets are exported; server and admin are never published to Pages.
if(fs.existsSync('dist/admin'))fs.rmSync('dist/admin',{recursive:true});
console.log('Public visitor site exported to dist.');
