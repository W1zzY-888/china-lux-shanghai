export const ORIGIN='https://chinaluxsh.com';
export const routePath=(kind,id)=>kind==='page'?`/${id}/`:`/${kind==='tour'?'tours':kind==='transfer'?'transfers':'collections'}/${id}/`;
export function routeParams(path,search=''){
 const p=new URLSearchParams(search);if([...p.keys()].some(k=>['tour','transfer','page','collection'].includes(k)))return p;
 const parts=path.split('/').filter(Boolean);const kind={tours:'tour',transfers:'transfer',collections:'collection'}[parts[0]];
 if(kind&&parts[1])p.set(kind,parts[1]);else if(['about','guide'].includes(parts[0]))p.set('page',parts[0]);return p;
}
export function pages(site){return [{path:'/',params:new URLSearchParams()},...site.content.tours.map(t=>({path:routePath('tour',t.id),params:new URLSearchParams({tour:t.id})})),...site.content.transfers.map(t=>({path:routePath('transfer',t.id),params:new URLSearchParams({transfer:t.id})})),...['about','guide'].map(id=>({path:routePath('page',id),params:new URLSearchParams({page:id})})),...['restaurants','bars','clubs','shopping'].map(id=>({path:routePath('collection',id),params:new URLSearchParams({collection:id})}))];}
export function seo(site,p){
 let title='Экскурсии в Шанхае на русском языке — China Lux Shanghai';
 let description='Индивидуальные экскурсии в Шанхае с русскоговорящим гидом, поездки в Сучжоу, Ханчжоу и Чжуцзяцзяо. Маршруты по Китаю и трансферы с China Lux Shanghai.';
 let path='/',image=site.settings.media.hero,noindex=false;
 const kind=['tour','transfer','page','collection'].find(k=>p.has(k));const id=p.get(kind);
 if(kind){path=routePath(kind,id);const item=kind==='tour'?site.content.tours.find(t=>t.id===id):kind==='transfer'?site.content.transfers.find(t=>t.id===id):null;
 if(item){title=`${item.title} — China Lux Shanghai`;description=[item.subtitle,item.price,item.duration,'Индивидуальная поездка с China Lux Shanghai.'].filter(Boolean).join(' ').slice(0,240);image=site.settings.media.tours[id]||image;}
 else if(kind==='page'&&id==='about'){title='Русскоговорящие гиды в Шанхае — о China Lux Shanghai';description=site.content.about.intro;}
 else if(kind==='page'&&id==='guide'){title='Гайд по Шанхаю — China Lux Shanghai';description=site.content.guide.subtitle;}
 else if(kind==='collection'){const i=['restaurants','bars','clubs','shopping'].indexOf(id);title=`${site.content.collections.items[i]||'Подборки'} — China Lux Shanghai`;noindex=!site.content.collections.pages[i];}
 else noindex=true;
 }
 const url=ORIGIN+path;const absolute=v=>new URL(v,ORIGIN).href;
 const graph=[{'@type':'Organization','@id':ORIGIN+'/#organization',name:'China Lux Shanghai',url:ORIGIN+'/',logo:absolute(site.settings.media.logo),sameAs:[site.settings.links.instagramUrl].filter(Boolean)},{'@type':'WebSite','@id':ORIGIN+'/#website',url:ORIGIN+'/',name:'China Lux Shanghai',alternateName:'China Lux',inLanguage:'ru',publisher:{'@id':ORIGIN+'/#organization'}},{'@type':'WebPage','@id':url,url,name:title,description,inLanguage:'ru',isPartOf:{'@id':ORIGIN+'/#website'}}];
 if(kind)graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Главная',item:ORIGIN+'/'},{'@type':'ListItem',position:2,name:title.split(' — ')[0],item:url}]});
 return {title,description,url,image:absolute(image),noindex,structured:{'@context':'https://schema.org','@graph':graph}};
}
export function rewriteUrl(href){if(!href.startsWith('/?'))return href;const u=new URL(href,ORIGIN);const kind=['tour','transfer','page','collection'].find(k=>u.searchParams.has(k));return kind?routePath(kind,u.searchParams.get(kind))+u.hash:href;}
export function rewriteLinks(root){root.querySelectorAll('a[href]').forEach(a=>a.setAttribute('href',rewriteUrl(a.getAttribute('href'))));}
export function applySeo(site,params){const m=seo(site,params);document.title=m.title;
 const meta=(attr,key,value)=>{let el=document.head.querySelector(`meta[${attr}="${key}"]`);if(!el){el=document.createElement('meta');el.setAttribute(attr,key);document.head.append(el);}el.content=value;};
 meta('name','description',m.description);meta('name','robots',m.noindex?'noindex,follow':'index,follow,max-image-preview:large');
 let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical);}canonical.href=m.url;
 for(const [k,v] of Object.entries({title:m.title,description:m.description,url:m.url,image:m.image,type:'website',site_name:'China Lux Shanghai',locale:'ru_RU'}))meta('property','og:'+k,v);
 meta('name','twitter:card','summary_large_image');meta('name','twitter:title',m.title);meta('name','twitter:description',m.description);meta('name','twitter:image',m.image);
 let ld=document.getElementById('seo-data');if(!ld){ld=document.createElement('script');ld.type='application/ld+json';ld.id='seo-data';document.head.append(ld);}ld.textContent=JSON.stringify(m.structured);
}
