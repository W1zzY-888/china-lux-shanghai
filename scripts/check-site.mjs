import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data=JSON.parse(fs.readFileSync(new URL('../content.json',import.meta.url)));
const executablePath=process.env.CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
const context=await browser.newContext({viewport:{width:1440,height:1000},permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=process.env.TEST_URL||'http://localhost:5173';
const routes=['/',...data.tours.map(t=>`/?tour=${t.id}`),...data.transfers.map(t=>`/?transfer=${t.id}`),'/?page=about','/?page=guide',...['restaurants','bars','clubs','shopping'].map(id=>`/?collection=${id}`)];
fs.mkdirSync('artifacts',{recursive:true});
async function checkLayout(route,width){await page.setViewportSize({width,height:1000});await page.goto(base+route);await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('h1').count(),1,`h1 ${route}`);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Horizontal overflow ${route} ${width}`);assert.equal(await page.locator('main').innerText().then(s=>/Плашка внизу|Кнопка:|Я бы здесь|На мобильной версии я бы|Заголовок блока/.test(s)),false,`Editorial notes leaked ${route}`);}
for(const width of [1440,390,320]){for(const route of routes){await checkLayout(route,width);}console.log(`Checked ${routes.length} pages at ${width}px`);}
await page.setViewportSize({width:390,height:844});await page.goto(base);await page.locator('.menu-toggle').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');await page.locator('#navigation a[href="/#other-cities"]').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
if(await page.locator('a.button[href="https://ig.me/m/chinaluxsh"]').count()){
 for(const route of ['/','/?tour=overview-4','/?transfer=airport']){await page.goto(base+route);await page.locator('h1').waitFor();assert.equal(await page.locator('#contact-dialog').count(),0);assert.ok(await page.locator('a.button[href="https://ig.me/m/chinaluxsh"]').count()>0);assert.equal(await page.getByText('Скопировать сообщение').count(),0);}
}else{
for(const t of data.tours){await page.goto(base+`/?tour=${t.id}`);await page.locator('.booking-card [data-contact]').click();await page.locator('#contact-dialog').waitFor({state:'visible'});const label=t.id==='overview-4'?`${t.title} — 4 часа`:t.title;assert.equal(await page.locator('select').inputValue(),label);await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.body.classList.contains('modal-open'));assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('modal-open')),false);}
await page.goto(base+'/?transfer=airport');await page.locator('.booking-card [data-contact]').click();assert.equal(await page.locator('select').inputValue(),data.transfers[0].title);await page.locator('input[name=date]').fill('2027-06-15');await page.locator('input[name=guests]').fill('3');await page.locator('textarea').fill('Нужна встреча с табличкой');await page.locator('#contact-submit').click();await page.waitForFunction(()=>document.querySelector('.form-feedback').textContent.includes('скопировано'));const clipboard=await page.evaluate(()=>navigator.clipboard.readText());assert.match(clipboard,/Встреча в аэропорту и трансфер в аэропорт/);assert.match(clipboard,/Гостей: 3/);await page.keyboard.press('Escape');
}
for(const [width,name,route] of [[1440,'desktop','/'],[390,'mobile','/'],[390,'tour-mobile','/?tour=overview-4'],[1440,'tour-desktop','/?tour=hangzhou'],[390,'transfer-mobile','/?transfer=airport'],[1440,'about-desktop','/?page=about']]){await checkLayout(route,width);await page.screenshot({path:`artifacts/${name}.png`,fullPage:true});}
await page.goto(base);await page.locator('footer').scrollIntoViewIfNeeded();const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src));assert.deepEqual(broken,[]);assert.equal(await page.locator('.developer-credit').getAttribute('href'),'https://w1zzydev.com');assert.deepEqual(errors,[]);
console.log('Passed: routes, responsive layout, menu, booking/contact flow, images, developer credit, zero JS errors.');
await browser.close();
