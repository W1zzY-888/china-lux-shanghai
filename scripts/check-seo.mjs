import fs from 'node:fs';
import assert from 'node:assert/strict';
import {pages,seo,routeParams} from '../site-seo.js';
const site=JSON.parse(fs.readFileSync('published-site.json'));
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
for(const page of pages(site)){
 const html=fs.readFileSync('dist'+page.path+'index.html','utf8'),meta=seo(site,page.params);
 assert(html.includes('<h1>'),page.path);
 assert(html.includes('href="'+meta.url+'"'),page.path);
 assert.equal(routeParams(page.path).toString(),page.params.toString());
 assert.equal(sitemap.includes('<loc>'+meta.url+'</loc>'),!meta.noindex);
 const ld=JSON.parse(html.match(/id="seo-data">(.*?)<\/script>/s)[1]);
 assert.equal(ld['@graph'][2].url,meta.url);
 for(const match of html.matchAll(/(?:src|href)="(\/(?:assets|images|media)\/[^"#?]+)"/g))assert(fs.existsSync('dist'+match[1]),match[1]);
 for(const match of html.matchAll(/href="(\/(?:tours|transfers|collections|about|guide)\/[^"#?]*)"/g))assert(fs.existsSync('dist'+match[1]+'index.html'),match[1]);
}
assert(!fs.existsSync('dist/admin'));
console.log('SEO passed: rendered content, route mapping, canonicals, structured data, sitemap, assets and internal links.');
