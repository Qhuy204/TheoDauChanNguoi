import test from 'node:test';
import assert from 'node:assert/strict';
import {handleCms,validatePost,postSlug,pageNumber} from '../lib/cms-api.mjs';
import {publicRequest} from '../lib/request-origin.mjs';
const env={NEXT_PUBLIC_SUPABASE_URL:'https://test.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'test-public-key'};
const uid='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222',pid='33333333-3333-4333-8333-333333333333';
const profile={id:uid,display_name:'Test teacher',role:'teacher',active:true};
const post={id:pid,author_id:uid,title:'Hoạt động ở trường',slug:'hoat-dong-o-truong',body:'Một bài viết đủ dài để kiểm tra việc đăng bài công khai trên website của trường.',summary:'',cover_alt:'',status:'draft',updated_at:'2026-11-17T00:00:00Z'};
const response=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json'}});
function request(path,method='GET',body,headers={}){return new Request('https://school.test/api/cms/'+path,{method,headers:{Origin:'https://school.test','X-Requested-With':'cms',...headers},...(body?{body:JSON.stringify(body)}:{})});}
async function mock(fn,run){const original=globalThis.fetch;globalThis.fetch=fn;try{await run();}finally{globalThis.fetch=original;}}
function auth(url){if(url.endsWith('/auth/v1/user'))return response({id:uid,email:'teacher@example.test'});if(url.includes('/cms_profiles?'))return response([profile]);throw new Error('Unexpected fetch '+url);}
test('anonymous visitors cannot read or write management routes',async()=>{for(const [path,method,body] of [['manage','GET'],['manage','POST',post],['members','GET'],['content','GET'],['content','PATCH',{}],['content/publish','POST',{}],['uploads','POST',{}]])assert.equal((await handleCms(request(path,method,body),env)).status,401);});
test('cross-origin mutations are rejected',async()=>assert.equal((await handleCms(request('login','POST',{email:'x',password:'x'},{Origin:'https://evil.test'}),env)).status,403));

test('Next request URLs retain the public origin and body without trusting arbitrary proxy headers',async()=>{
 const incoming=new Request('http://localhost:3000/api/cms/login?check=1',{method:'POST',headers:{Host:'school.vercel.app',Origin:'https://school.vercel.app','X-Forwarded-Proto':'https','X-Requested-With':'cms'},body:'{"email":"teacher@example.test","password":"test"}'});
 const normalized=publicRequest(incoming,{trustProxy:true});assert.equal(new URL(normalized.url).origin,'https://school.vercel.app');assert.equal(new URL(normalized.url).search,'?check=1');assert.equal((await normalized.json()).email,'teacher@example.test');
 const local=publicRequest(new Request('http://localhost:3000/',{headers:{Host:'127.0.0.1:3000','X-Forwarded-Proto':'https'}}));assert.equal(new URL(local.url).origin,'http://127.0.0.1:3000');
 const foreign=publicRequest(request('login','POST',{email:'x',password:'x'},{Host:'school.test',Origin:'https://evil.test'}),{trustProxy:true});assert.equal((await handleCms(foreign,env)).status,403);
});
test('public lists query published posts only and do not send an invalid bearer key',async()=>{await mock(async(url,options)=>{assert.equal(new URL(url).searchParams.get('status'),'eq.published');assert(!options.headers.Authorization);return response([]);},async()=>assert.equal((await handleCms(request('posts'),env)).status,200));});
test('server delegates authorship to authenticated RPC and generates the slug',async()=>{await mock(async(url,options)=>{if(url.endsWith('/rpc/cms_save_post')){const value=JSON.parse(options.body);assert.equal(value.p_slug_base,'hoat-dong-o-truong');assert.equal(value.author_id,undefined);assert.equal(value.p_id,null);assert.equal(options.headers.Authorization,'Bearer verified');return response(post);}return auth(url);},async()=>assert.equal((await handleCms(request('manage','POST',{...post,slug:'malicious-override',author_id:other},{cookie:'cms-access=verified'}),env)).status,201));});
test('teachers cannot edit other authors or manage account roles',async()=>{await mock(async(url)=>url.includes('/cms_posts?')?response([{...post,author_id:other}]):auth(url),async()=>{assert.equal((await handleCms(request('manage/'+pid,'PATCH',post,{cookie:'cms-access=verified'}),env)).status,403);assert.equal((await handleCms(request('members/'+other,'PATCH',{role:'admin',active:true},{cookie:'cms-access=verified'}),env)).status,404);});});
test('optimistic conflict does not overwrite another edit',async()=>{await mock(async(url,options)=>{if(url.endsWith('/rpc/cms_save_post')){assert.equal(JSON.parse(options.body).p_updated_at,post.updated_at);return response({},409);}if(url.includes('/cms_posts?'))return response([post]);return auth(url);},async()=>assert.equal((await handleCms(request('manage/'+pid,'PATCH',post,{cookie:'cms-access=verified'}),env)).status,409));});
test('slugs are generated from Vietnamese titles and cannot be overridden',()=>{assert.throws(()=>validatePost({...post,body:'Ngắn',status:'published'}));assert.equal(validatePost({...post,slug:'../private'}).slug,'hoat-dong-o-truong');assert.equal(postSlug('  Đọc sách – ngày 20/11! '),'doc-sach-ngay-20-11');assert.equal(postSlug('🌷'),'bai-viet');assert.throws(()=>validatePost({...post,status:'admin'}));});
test('login sets secure HttpOnly cookies without returning tokens to JavaScript',async()=>{await mock(async(url)=>url.includes('/token?')?response({access_token:'access-secret',refresh_token:'refresh-secret',expires_in:3600}):auth(url),async()=>{const r=await handleCms(request('login','POST',{email:'teacher@example.test',password:'test-password'}),env);assert.equal(r.status,200);assert.equal(r.headers.getSetCookie().length,2);for(const c of r.headers.getSetCookie())for(const flag of ['HttpOnly','Secure','SameSite=Lax'])assert(c.includes(flag));assert(!(await r.text()).includes('secret'));});});
test('accounts without a profile cannot obtain a CMS session',async()=>{await mock(async(url)=>url.includes('/token?')?response({access_token:'unapproved'}):url.includes('/auth/v1/user')?response({id:uid}):response([]),async()=>{const r=await handleCms(request('login','POST',{email:'x@example.test',password:'pass'}),env);assert.equal(r.status,403);assert.equal(r.headers.get('set-cookie'),null);});});
test('refresh token rotation updates cookies',async()=>{await mock(async(url)=>url.includes('grant_type=refresh_token')?response({access_token:'new-access',refresh_token:'new-refresh',user:{id:uid,email:'teacher@example.test'}}):url.endsWith('/auth/v1/user')?response({},401):auth(url),async()=>{const r=await handleCms(request('session','GET',null,{cookie:'cms-access=expired; cms-refresh=refresh'}),env);assert.equal(r.status,200);assert.equal(r.headers.getSetCookie().length,2);assert(!(await r.text()).includes('new-access'));});});
test('HTML disguised as a photo is rejected',async()=>{await mock(async(url)=>url.includes('/cms_posts?')?response([post]):auth(url),async()=>assert.equal((await handleCms(new Request('https://school.test/api/cms/manage/'+pid+'/image',{method:'POST',headers:{Origin:'https://school.test','X-Requested-With':'cms',cookie:'cms-access=verified','Content-Type':'image/png'},body:'<script>alert(1)</script>'}),env)).status,400));});

test('oversized images are rejected before reaching storage on either upload route',async()=>{
 await mock(async url=>url.includes('/cms_posts?')?response([post]):auth(url),async()=>{
  for(const path of ['uploads','manage/'+pid+'/image']){
   const bytes=new Uint8Array(4194305);bytes.set([255,216,255]);
   const r=await handleCms(new Request('https://school.test/api/cms/'+path,{method:'POST',headers:{Origin:'https://school.test','X-Requested-With':'cms',cookie:'cms-access=verified','Content-Type':'image/jpeg'},body:bytes}),env);
   assert.equal(r.status,413);
  }
 });
});
test('logout clears both cookies',async()=>{await mock(async()=>response({},401),async()=>{const r=await handleCms(request('logout','POST',null,{cookie:'cms-access=old'}),env);assert.equal(r.status,200);assert(r.headers.getSetCookie().every(c=>c.includes('Max-Age=0')));});});

test('pagination never sends fractional or non-finite offsets to Supabase',()=>{for(const [value,expected]of [['1.5',1],['2.9',2],['Infinity',1],['bad',1],['-5',1],['9999',1000]])assert.equal(pageNumber(value),expected);});
test('malformed JSON values return a client error rather than a server failure',async()=>{for(const value of ['null','[]','1'])assert.equal((await handleCms(new Request('https://school.test/api/cms/login',{method:'POST',headers:{Origin:'https://school.test','X-Requested-With':'cms'},body:value}),env)).status,400);});
