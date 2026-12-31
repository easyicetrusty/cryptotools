import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {service,feedbackSchema,version} from './common.js';
// 0.7.6 shipped a page that sent 0.7.5 with feedback, and the server accepts only its own version.
test('The page shows and sends the server version, and feedback with it is accepted',async()=>{
 const page=readFileSync(new URL('../web/main.tsx',import.meta.url),'utf8');
 assert.deepEqual([...new Set(page.match(/\b0\.\d+\.\d+\b/g))],[version]);
 const sent=[...page.matchAll(/version:'([^']+)'/g)].map(m=>m[1]);assert.equal(sent.length,2);
 const app=service();app.post('/f',{schema:{body:feedbackSchema}},async()=>({ok:true}));
 for(const v of sent)assert.equal((await app.inject({method:'POST',url:'/f',payload:{comment:'Layout feedback',version:v,screen:'bench'}})).statusCode,200);
 assert.equal((await app.inject({method:'POST',url:'/f',payload:{comment:'Layout feedback',version:'0.0.1',screen:'bench'}})).statusCode,400);
 await app.close();
});
