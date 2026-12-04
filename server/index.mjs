import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes,randomUUID,createHash,timingSafeEqual} from 'node:crypto';
import {dataDir,credentialsPath,credentials,verify,hashPassword,atomic,readState,saveState} from './storage.mjs';
import {validateState} from './validate.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),prod=process.env.NODE_ENV==='production';
if(!fs.existsSync(credentialsPath))throw new Error('Создайте администратора: npm run admin:init');
const app=express();app.disable('x-powered-by');app.enable('strict routing');
const sessions=new Map(),attempts=new Map();const cookieName='china_lux_session';const hours=8*60*60*1000;
app.use((req,res,next)=>{res.set('X-Content-Type-Options','nosniff');res.set('Referrer-Policy','same-origin');res.set('X-Frame-Options','DENY');if(req.path.startsWith('/admin')){res.set('X-Robots-Tag','noindex, nofollow');res.set('Cache-Control','no-store');}next();});
app.use('/api',express.json({limit:'2mb'}));
app.use('/api',(req,res,next)=>{res.set('Cache-Control','no-store');next();});
const tokenHash=s=>createHash('sha256').update(s).digest('hex');
function session(req){let token;try{token=req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);}catch{return null;}if(!token)return null;const key=tokenHash(token),s=sessions.get(key);if(!s||s.expires<Date.now()){sessions.delete(key);return null;}return {...s,key};}
function auth(req,res,next){req.session=session(req);if(!req.session)return res.status(401).json({error:'Войдите в админку.'});next();}
function sameOrigin(req,res,next){const expected=process.env.APP_ORIGIN||`${req.protocol}://${req.get('host')}`;if(req.get('origin')!==expected)return res.status(403).json({error:'Запрос с другого сайта запрещён.'});next();}
function csrf(req,res,next){const given=req.get('x-csrf-token')||'';const wanted=req.session.csrf;if(given.length!==wanted.length||!timingSafeEqual(Buffer.from(given),Buffer.from(wanted)))return res.status(403).json({error:'Обновите страницу и повторите действие.'});next();}
const secureCookie=()=>prod&&!(process.env.APP_ORIGIN||'').startsWith('http://localhost');
function setCookie(res,token,maxAge){res.cookie(cookieName,token,{httpOnly:true,sameSite:'strict',secure:secureCookie(),path:'/api/admin',maxAge});}
app.get('/api/site',(_req,res)=>{const s=readState();res.json({content:s.content,settings:s.settings,revision:s.revision});});
app.post('/api/admin/login',sameOrigin,(req,res)=>{const key=req.ip,now=Date.now();let limit=attempts.get(key);if(!limit||limit.until<now){limit={count:0,until:now+15*60*1000};attempts.set(key,limit);}if(limit.count>=8){res.set('Retry-After',String(Math.ceil((limit.until-now)/1000)));return res.status(429).json({error:'Слишком много попыток. Попробуйте через 15 минут.'});}limit.count++;const record=credentials();const valid=verify(req.body?.password,record);if(req.body?.username!==record.username||!valid)return res.status(401).json({error:'Неверный логин или пароль.'});attempts.delete(key);const old=session(req);if(old)sessions.delete(old.key);const token=randomBytes(32).toString('hex'),csrfToken=randomBytes(24).toString('hex');sessions.set(tokenHash(token),{csrf:csrfToken,expires:now+hours});setCookie(res,token,hours);res.json({csrf:csrfToken,username:record.username});});
app.get('/api/admin/session',auth,(req,res)=>res.json({csrf:req.session.csrf,username:credentials().username}));
app.get('/api/admin/state',auth,(_req,res)=>res.json(readState()));
app.put('/api/admin/state',auth,sameOrigin,csrf,(req,res)=>res.json(saveState(validateState(req.body),req.body.revision)));
app.post('/api/admin/logout',auth,sameOrigin,csrf,(req,res)=>{sessions.delete(req.session.key);setCookie(res,'',0);res.json({ok:true});});
app.post('/api/admin/password',auth,sameOrigin,csrf,(req,res)=>{const record=credentials();if(!verify(req.body?.current,record))return res.status(400).json({error:'Текущий пароль указан неверно.'});const password=req.body?.password;if(typeof password!=='string'||password.length<12||password.length>128)return res.status(400).json({error:'Новый пароль должен содержать от 12 до 128 символов.'});atomic(credentialsPath,{username:record.username,...hashPassword(password)});sessions.clear();setCookie(res,'',0);res.json({ok:true});});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:8*1024*1024,files:1,fields:1}});
function fileType(b){if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'png';if(b[0]===255&&b[1]===216&&b[2]===255)return 'jpg';if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')return 'webp';if(/^GIF8[79]a$/.test(b.toString('ascii',0,6)))return 'gif';if(b.toString('ascii',0,5)==='%PDF-')return 'pdf';return null;}
app.post('/api/admin/upload',auth,sameOrigin,csrf,upload.single('file'),(req,res)=>{if(!req.file)return res.status(400).json({error:'Выберите файл.'});const ext=fileType(req.file.buffer);if(!ext)return res.status(400).json({error:'Поддерживаются JPG, PNG, WebP, GIF и PDF.'});const name=randomUUID()+'.'+ext;fs.writeFileSync(path.join(dataDir,'uploads',name),req.file.buffer,{mode:0o600});res.json({url:'/media/'+name,type:ext});});
app.get('/api/admin/media',auth,(_req,res)=>res.json(fs.readdirSync(path.join(dataDir,'uploads')).filter(f=>/^[a-f0-9-]+\.(png|jpg|webp|gif|pdf)$/.test(f)).map(f=>({url:'/media/'+f,type:path.extname(f).slice(1)}))));
app.get('/api/admin/backups',auth,(_req,res)=>res.json(fs.readdirSync(path.join(dataDir,'backups')).sort().reverse().map(f=>{const b=JSON.parse(fs.readFileSync(path.join(dataDir,'backups',f)));return {id:f,revision:b.revision,updatedAt:b.updatedAt};})));
app.post('/api/admin/restore',auth,sameOrigin,csrf,(req,res)=>{const id=req.body?.id;if(typeof id!=='string'||!/^\d{10}\.json$/.test(id))return res.status(400).json({error:'Некорректная копия.'});const file=path.join(dataDir,'backups',id);if(!fs.existsSync(file))return res.status(404).json({error:'Копия не найдена.'});res.json(saveState(validateState(JSON.parse(fs.readFileSync(file))),req.body.revision));});
app.use('/api',(_req,res)=>res.status(404).json({error:'Не найдено.'}));
app.use('/media',(_req,res,next)=>{res.set('Content-Security-Policy',"default-src 'none'; sandbox");next();},express.static(path.join(dataDir,'uploads'),{dotfiles:'deny',immutable:true,maxAge:'1y',index:false}));
if(prod){app.use(express.static(path.join(root,'dist'),{index:false,dotfiles:'deny'}));app.get(['/admin','/admin/'],(_req,res)=>res.sendFile(path.join(root,'dist/admin/index.html')));app.get('/',(_req,res)=>res.sendFile(path.join(root,'dist/index.html')));}else{app.use((req,res,next)=>{let p;try{p=decodeURIComponent(req.path);}catch{return res.sendStatus(400);}if(/(?:^|\/)(?:server|tests|scripts|\.env[^/]*|\.git)(?:\/|$)/.test(p))return res.sendStatus(404);next();});const {createServer}=await import('vite');const vite=await createServer({root,server:{middlewareMode:true,fs:{strict:true,deny:['**/server/**','**/tests/**','**/.env*','**/.git/**']}},appType:'mpa'});app.get('/admin',(req,res)=>res.redirect('/admin/'));app.use(vite.middlewares);}
app.use((err,req,res,_next)=>{const status=err.code==='LIMIT_FILE_SIZE'?413:err.status||500;res.status(status).json({error:status===413?'Файл больше 8 МБ.':status<500?err.message:'Не удалось сохранить данные. Повторите попытку.'});if(status>=500)console.error(err.message);});
setInterval(()=>{const now=Date.now();for(const[k,v]of sessions)if(v.expires<now)sessions.delete(k);for(const[k,v]of attempts)if(v.until<now)attempts.delete(k);},60000).unref();
const port=Number(process.env.PORT)||5173;app.listen(port,process.env.HOST||'0.0.0.0',()=>console.log(`China Lux: http://localhost:${port}`));
