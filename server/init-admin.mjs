import fs from 'node:fs';
import {randomBytes} from 'node:crypto';
import {credentialsPath,atomic,hashPassword,dataDir} from './storage.mjs';
if(fs.existsSync(credentialsPath)){console.error('Администратор уже создан. Пароль можно сменить в админке.');process.exit(1);}
const password=randomBytes(18).toString('base64url');
atomic(credentialsPath,{username:'admin',...hashPassword(password)});
console.log(JSON.stringify({username:'admin',password,dataDir},null,2));
