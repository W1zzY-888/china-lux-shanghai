import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://localhost:5177/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const site=JSON.parse(fs.readFileSync('published-site.json'));
for(const width of [1440,390,320]){await page.setViewportSize({width,height:900});for(const route of ['',...site.content.tours.map(t=>'?tour='+t.id),'?transfer=airport','?page=about','?page=guide']){await page.goto(base+route,{waitUntil:'domcontentloaded'});await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route);const broken=await page.locator('img').evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));return imgs.filter(i=>!i.naturalWidth).map(i=>i.src)});assert.deepEqual(broken,[]);const bad=await page.locator('a[href^="/"]').evaluateAll(as=>as.filter(a=>!a.pathname.startsWith(new URL(base).pathname)).map(a=>a.href));assert.deepEqual(bad,[]);}}
await page.goto(base);await page.locator('.contact-hub').waitFor();assert.equal(await page.locator('.contact-hub .messenger-instagram').getAttribute('href'),'https://ig.me/m/chinaluxsh');await page.locator('.contact-hub').scrollIntoViewIfNeeded();await page.screenshot({path:'artifacts/instagram-mobile.png'});assert.deepEqual(errors,[]);await browser.close();console.log('Pages: domain navigation, photos, Instagram and responsive routes passed.');
