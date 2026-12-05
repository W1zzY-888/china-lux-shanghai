import {createRenderer} from './site-render.js';
import {routeParams, rewriteLinks, applySeo} from './site-seo.js';
import { applyTheme } from './site-theme.js';
let site;
try {const response=await fetch(import.meta.env.MODE==='pages' ? `${import.meta.env.BASE_URL}site.json` : '/api/site');if(!response.ok)throw new Error();site=await response.json();}
catch {document.querySelector('main').innerHTML='<section class="section wrap"><h1>Не удалось загрузить сайт</h1><p>Обновите страницу через несколько секунд.</p></section>';throw new Error('Site content unavailable');}
const {content,settings}=site;
const {contactUrl,instagramUrl}=settings.links;
const instagramHandle=instagramUrl ? new URL(instagramUrl).pathname.split('/').filter(Boolean)[0] : '';
const instagramChat=instagramHandle ? `https://ig.me/m/${encodeURIComponent(instagramHandle)}` : '';
const instagramIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor"/></svg>';
applyTheme(settings);
import { icon, cityArt } from './icons.js';

const {home,tourPage,transferPage,aboutPage,guidePage,collectionPage,tourLabel,arrow}=createRenderer(site);
const params=routeParams(location.pathname,location.search);
let html, title;
if(params.has('tour')){const t=content.tours.find(t=>t.id===params.get('tour'));if(t){html=tourPage(t);title=t.title;}}
else if(params.has('transfer')){const t=content.transfers.find(t=>t.id===params.get('transfer'));if(t){html=transferPage(t);title=t.title;}}
else if(params.get('page')==='about'){html=aboutPage();title='О нас';}
else if(params.get('page')==='guide'){html=guidePage();title=content.guide.pageTitle;}
else if(params.has('collection')){html=collectionPage(params.get('collection'));title='Подборки для вашего отдыха';}
const isDetail=Boolean(html);
if(!html && [...params.keys()].some(k=>['tour','transfer','page','collection'].includes(k))){html=`<section class="detail-hero wrap"><p class="eyebrow">CHINA LUX SHANGHAI</p><h1>Страница не найдена</h1><a class="button gold" href="/">На главную ${arrow()}</a></section>`;document.body.classList.add('detail-page');title='Страница не найдена';}
if(isDetail)document.body.classList.add('detail-page');
document.querySelector('main').innerHTML=html||home();
if(instagramChat){const sticky=document.createElement('a');sticky.className='mobile-chat';sticky.href=instagramChat;sticky.target='_blank';sticky.rel='noopener noreferrer';sticky.innerHTML=icon('support')+'<span>Обсудить поездку</span>'+arrow();document.body.append(sticky);}

applySeo(site, params);
if(import.meta.env.MODE==='pages')rewriteLinks(document);
document.querySelector('#year').textContent=new Date().getFullYear();
document.querySelector('.footer-description').textContent=settings.home.footerDescription;
if(settings.links.instagramUrl){const a=document.createElement('a');a.innerHTML=instagramIcon+'<span>Instagram</span>'+arrow();a.className='footer-instagram';a.href=settings.links.instagramUrl;a.target='_blank';a.rel='noopener noreferrer';document.querySelector('.footer-top').append(a);}

const nav=document.querySelector('#navigation'), menu=document.querySelector('.menu-toggle');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const dialog=document.querySelector('#contact-dialog'), form=document.querySelector('#contact-form');
const options=['Индивидуальный маршрут',...content.tours.map(tourLabel),...content.transfers.map(t=>t.title)];
form.elements.tour.replaceChildren(...options.map(label=>new Option(label,label)));
let returnFocus;
function openContact(tour){returnFocus=document.activeElement;form.elements.tour.value=options.includes(tour)?tour:'Индивидуальный маршрут';document.querySelector('.form-feedback').textContent='';dialog.showModal();document.body.classList.add('modal-open');}
document.querySelectorAll('[data-contact]').forEach(button=>button.addEventListener('click',()=>openContact(button.dataset.contact)));
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');returnFocus?.focus();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
const now=new Date();form.elements.date.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
const configured=typeof contactUrl==='string' && /^https:\/\/(t\.me|wa\.me|api\.whatsapp\.com)\//.test(contactUrl);
if(configured){document.querySelector('#contact-status').textContent='Выберите формат и расскажите о планах. Сообщение откроется в личном чате с Катей.';document.querySelector('#contact-submit').innerHTML=`Перейти в чат с Катей ${arrow()}`;}
else{document.querySelector('#contact-status').textContent='Обсудите даты и пожелания в личном чате с Катей.';document.querySelector('#contact-submit').disabled=true;}
form.addEventListener('submit',e=>{e.preventDefault();if(!configured)return;const data=new FormData(form);const message=`Катя, здравствуйте! Интересует: ${data.get('tour')}. Дата: ${data.get('date')}. Гостей: ${data.get('guests')}. ${data.get('message')||''}`;const url=new URL(contactUrl);url.searchParams.set('text',message);window.open(url.href,'_blank','noopener,noreferrer');document.querySelector('.form-feedback').textContent='Отправьте сообщение в чате с Катей, чтобы обсудить поездку.';});
// Instagram booking links go straight to Direct, without collecting unsendable form data.
if(instagramChat&&!contactUrl){document.querySelectorAll('a[href="/#contact"]').forEach(a=>{a.href=instagramChat;a.target='_blank';a.rel='noopener noreferrer';});dialog.remove();}
// Content is mounted synchronously; restore deep section links after layout is ready.
if(location.hash){requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'}));}

// Resolve site-relative navigation and media for project hosting.
if(import.meta.env.BASE_URL!=='/'){document.querySelectorAll('[href],[src]').forEach(el=>{for(const attr of ['href','src']){const value=el.getAttribute(attr);if(value?.startsWith('/')&&!value.startsWith('//')&&!value.startsWith(import.meta.env.BASE_URL))el.setAttribute(attr,import.meta.env.BASE_URL+value.slice(1));}});}

if(!isDetail&&!params.size){const homeMenu=document.querySelector('.service-strip');if(homeMenu){const updateHomeChat=()=>document.body.classList.toggle('home-at-top',homeMenu.getBoundingClientRect().bottom>0);updateHomeChat();window.addEventListener('scroll',updateHomeChat,{passive:true});window.addEventListener('resize',updateHomeChat);}}
