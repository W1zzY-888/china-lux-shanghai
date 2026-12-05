import fs from 'node:fs';
import assert from 'node:assert/strict';
const data=JSON.parse(fs.readFileSync(new URL('../content.json',import.meta.url)));
const reference=JSON.parse(fs.readFileSync(new URL('../tests/copy-reference.json',import.meta.url)));
const flatten=value=>typeof value==='string'?[value]:Array.isArray(value)?value.flatMap(flatten):value&&typeof value==='object'?Object.values(value).flatMap(flatten):[];
// Ignore PDF line wrapping and typographic list separators; wording, numbers and currency remain significant.
const normalize=text=>text.replace(/[\s•·:]/g,'');
const corpus=normalize(flatten(data).join(' ')+fs.readFileSync(new URL('../main.js',import.meta.url),'utf8')+fs.readFileSync(new URL('../site-render.js',import.meta.url),'utf8'));
const fragments=reference.flatMap(text=>text.split(' · ')).flatMap(text=>text.split(/\s*•\s*/)).flatMap(text=>text.split(/(?=Экскурсия 6 часов \+ автомобиль)/)).filter(Boolean);
const missing=fragments.filter(text=>!corpus.includes(normalize(text)));
assert.deepEqual(missing,[],`Missing source copy:\n${missing.join('\n')}`);
assert.equal(data.tours.length,8);
assert.equal(data.transfers.length,3);
assert.deepEqual(data.tours.map(t=>t.price),['1 400 RMB','2 000 RMB','2 000 RMB','1 400 RMB','2 000 RMB','2 000 RMB','3 000 RMB','3 000 RMB']);
console.log(`Copy audit passed: ${fragments.length} source fragments, 8 tour variants, 3 transfer services.`);
