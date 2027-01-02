import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {service,feedbackSchema,version} from './common.js';
// 0.7.6 shipped a page that sent 0.7.5 with feedback, and the server accepts only its own version.
// The page therefore takes the version from /api/settings.
test('The page shows and sends the server version, and feedback with it is accepted',async()=>{
 const page=readFileSync(new URL('../web/main.tsx',import.meta.url),'utf8');
 const release=/^[01]\.\d+\.\d+(-beta\.\d+)?$/;
 for(const v of ['0.7.7','0.8.0-beta.1','1.0.0','1.2.3-beta.12'])assert.match(v,release);
 for(const v of ['1.0','1.0.0-beta','2.0.0','v1.0.0'])assert.doesNotMatch(v,release);
 assert.match(version,release);
 assert.equal(page.match(/(?<![\d.])[01]\.\d+\.\d+(?!\.?\d)/),null,'the page must not carry a literal version');
 assert.equal([...page.matchAll(/version:settings\.version\b/g)].length,2);
 assert.match(readFileSync(new URL('../src/server.ts',import.meta.url),'utf8'),/app\.get\('\/api\/settings',[^\n]*?,version\}\)\)/);
 const app=service();app.post('/f',{schema:{body:feedbackSchema}},async()=>({ok:true}));
 assert.equal((await app.inject({method:'POST',url:'/f',payload:{comment:'Layout feedback',version,screen:'bench'}})).statusCode,200);
 assert.equal((await app.inject({method:'POST',url:'/f',payload:{comment:'Layout feedback',version:'0.0.1',screen:'bench'}})).statusCode,400);
 await app.close();
});
