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

// Render real HTML for crawlers and visitors before JavaScript loads.
const {createRenderer}=await import('../site-render.js');
const {pages,seo,rewriteUrl,ORIGIN}=await import('../site-seo.js');
const render=createRenderer(site);
const template=fs.readFileSync('dist/index.html','utf8');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const page of pages(site)){
 const p=page.params,m=seo(site,p);
 const body=p.has('tour')?render.tourPage(site.content.tours.find(t=>t.id===p.get('tour'))):p.has('transfer')?render.transferPage(site.content.transfers.find(t=>t.id===p.get('transfer'))):p.get('page')==='about'?render.aboutPage():p.get('page')==='guide'?render.guidePage():p.has('collection')?render.collectionPage(p.get('collection')):render.home();
 const metas=`<link rel="canonical" href="${esc(m.url)}"/><meta name="robots" content="${m.noindex?'noindex,follow':'index,follow,max-image-preview:large'}"/><meta property="og:type" content="website"/><meta property="og:site_name" content="China Lux Shanghai"/><meta property="og:locale" content="ru_RU"/>`+Object.entries({title:m.title,description:m.description,url:m.url,image:m.image}).map(([k,v])=>`<meta property="og:${k}" content="${esc(v)}"/>`).join('')+`<meta name="twitter:card" content="summary_large_image"/><script type="application/ld+json" id="seo-data">${JSON.stringify(m.structured).replaceAll('<','\\u003c')}</script>`;
 let html=template.replace(/<title>.*?<\/title>/,`<title>${esc(m.title)}</title>`).replace(/<meta name="description"[^>]*\/>/,`<meta name="description" content="${esc(m.description)}"/>`).replace('</head>',metas+'</head>').replace(/<main id="main-content">[\s\S]*?<\/main>/,`<main id="main-content">${body}</main>`).replace('<body>',`<body${p.size?' class="detail-page"':''}>`).replace(/href="(\/\?[^" ]+)"/g,(_,url)=>`href="${esc(rewriteUrl(url))}"`);
 const file=path.join('dist',page.path,'index.html');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);
}
fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${ORIGIN}/sitemap.xml\n`);
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages(site).filter(p=>!seo(site,p.params).noindex).map(p=>`<url><loc>${ORIGIN}${p.path}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync('dist/404.html',`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Страница не найдена</title></head><body><h1>Страница не найдена</h1><a href="/">China Lux Shanghai — на главную</a></body></html>`);
console.log(`SEO: ${pages(site).length} static pages, sitemap and robots.txt generated.`);
