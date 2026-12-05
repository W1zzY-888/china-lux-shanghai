import {upgradeSettings} from '../contact-settings.js';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash,randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {defaults} from './defaults.mjs';
const root=path.resolve(new URL('..',import.meta.url).pathname);
export const dataDir=path.resolve(process.env.DATA_DIR||path.join(os.homedir(),'.local','share','china-lux-shanghai',createHash('sha256').update(root).digest('hex').slice(0,12)));
fs.mkdirSync(dataDir,{recursive:true,mode:0o700});
fs.mkdirSync(path.join(dataDir,'uploads'),{recursive:true,mode:0o700});
fs.mkdirSync(path.join(dataDir,'backups'),{recursive:true,mode:0o700});
export const credentialsPath=path.join(dataDir,'credentials.json');
const statePath=path.join(dataDir,'state.json');
export function atomic(file,value){const temp=file+'.'+randomBytes(8).toString('hex')+'.tmp';fs.writeFileSync(temp,JSON.stringify(value,null,2),{mode:0o600});fs.renameSync(temp,file);}
export function hashPassword(password){const salt=randomBytes(16).toString('hex');return {salt,hash:scryptSync(password,salt,64).toString('hex')};}
export function credentials(){return JSON.parse(fs.readFileSync(credentialsPath,'utf8'));}
export function verify(password,record){if(typeof password!=='string'||password.length>256)return false;return timingSafeEqual(Buffer.from(record.hash,'hex'),scryptSync(password,record.salt,64));}
export function readState(){if(!fs.existsSync(statePath))atomic(statePath,{...defaults(),revision:1,updatedAt:new Date().toISOString()});const state=JSON.parse(fs.readFileSync(statePath,'utf8'));state.settings=upgradeSettings(state.settings);return state;}
export function saveState(value,expected){const previous=readState();if(previous.revision!==expected){const err=new Error('Сайт уже изменён в другой вкладке. Сохраните свой текст и перезагрузите страницу.');err.status=409;throw err;}const backup=String(previous.revision).padStart(10,'0')+'.json';atomic(path.join(dataDir,'backups',backup),previous);const result={...value,revision:previous.revision+1,updatedAt:new Date().toISOString()};atomic(statePath,result);const files=fs.readdirSync(path.join(dataDir,'backups')).sort();for(const f of files.slice(0,-20))fs.unlinkSync(path.join(dataDir,'backups',f));return result;}
