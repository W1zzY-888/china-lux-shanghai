import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig(({mode})=>({base:mode==='pages'?'/china-lux-shanghai/':'/',build:{target:'esnext',rollupOptions:{input:mode==='pages'?{site:resolve('index.html')}:{site:resolve('index.html'),admin:resolve('admin/index.html')}}}}));
