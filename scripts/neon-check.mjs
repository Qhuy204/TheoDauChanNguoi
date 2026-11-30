// Integration checks use isolated fixture IDs and remove only those records.
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {hash} from 'bcryptjs';
import {handleCms} from '../lib/cms-api.mjs';
import {database,closeDatabases} from '../lib/neon-db.mjs';
import {clearPublicMemory} from '../lib/public-cache.mjs';
const db=database(process.env.DATABASE_URL),env={DATABASE_URL:process.env.DATABASE_URL};
const ids=[randomUUID(),randomUUID()],prefix='neon-check-'+randomUUID(),password=randomUUID();
const emails=ids.map((_,i)=>prefix+'-'+i+'@example.test');
const postIds=[],mediaKeys=[];let checks=0;
const check=(condition,message)=>{assert(condition,message);checks++;};
function req(path,{method='GET',body,cookie='',raw=false}={}){return new Request('https://school.test/api/cms/'+path,{method,headers:{Origin:'https://school.test','X-Requested-With':'cms',cookie,...(raw?{'Content-Type':'image/png'}:{'Content-Type':'application/json'})},...(body!==undefined?{body:raw?body:JSON.stringify(body)}:{})});}
async function api(path,options){return handleCms(req(path,options),env);}
async function login(index){const r=await api('login',{method:'POST',body:{email:emails[index],password}});check(r.status===200,'fixture login');const cookie=r.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');check(r.headers.getSetCookie().every(v=>v.includes('HttpOnly')&&v.includes('Secure')),'secure session cookies');check(!(await r.text()).includes('access_token'),'tokens stay out of JSON');return cookie;}
async function counts(){return (await db.query("select (select count(*) from cms.accounts)::int as accounts,(select count(*) from cms.cms_posts)::int as posts,(select count(*) from cms.media_objects)::int as images,(select count(*) from cms.cms_assets)::int as assets")).rows[0];}
const before=await counts();
try{
 const passwordHash=await hash(password,12);
 for(let i=0;i<2;i++){
  await db.query('insert into cms.accounts(id,email,password_hash) values($1,$2,$3)',[ids[i],emails[i],passwordHash]);
  await db.query("insert into cms.cms_profiles(id,display_name,role) values($1,'Integration fixture','teacher')",[ids[i]]);
 }
 const cookie=await login(0),other=await login(1);
 check((await api('manage')).status===401,'anonymous management denied');
 check((await api('login',{method:'POST',body:{email:emails[0],password:'wrong'}})).status===401,'wrong password denied');
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF1sAAAAASUVORK5CYII=','base64');
 const upload=await api('uploads',{method:'POST',body:png,raw:true,cookie});check(upload.status===201,'inline upload');const asset=(await upload.json()).asset;
 mediaKeys.push((await db.query('select storage_path from cms.cms_assets where id=$1',[asset.id])).rows[0].storage_path);
 check((await api('assets/'+asset.id)).status===401,'draft image hidden from visitors');
 check((await api('assets/'+asset.id,{cookie:other})).status===404,'draft image hidden from another teacher');
 const own=await api('assets/'+asset.id,{cookie});check(own.status===200&&own.headers.get('Cache-Control')==='private, no-store','owner can see draft image privately');
 check(Buffer.from(await own.arrayBuffer()).equals(png),'image bytes survive storage');
 const body='richtext:v1:'+JSON.stringify({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Nội dung kiểm tra riêng cho việc chuyển database; các bản ghi này sẽ được dọn ngay sau khi hoàn tất.'}]},{type:'image',attrs:{assetId:asset.id,alt:'Test',caption:'Test'}}]});
 let fields={title:prefix,summary:'',body,status:'draft'};
 let r=await api('manage',{method:'POST',body:fields,cookie});check(r.status===201,'save draft');let post=(await r.json()).post;postIds.push(post.id);
 check((await api('manage/'+post.id,{cookie:other})).status===404,'another teacher cannot read private draft');
 const attempt=await api('manage/'+post.id,{method:'PATCH',body:{...fields,status:'published',updated_at:post.updated_at},cookie:other});check([403,404].includes(attempt.status),'another teacher cannot publish');
 r=await api('manage/'+post.id,{method:'PATCH',body:{...fields,status:'published',updated_at:post.updated_at},cookie});check(r.status===200,'publish own post');post=(await r.json()).post;
 const stale=await api('manage/'+post.id,{method:'PATCH',body:{...fields,updated_at:'2000-01-01T00:00:00Z'},cookie});check(stale.status===409,'stale save rejected');
 const image=await api('assets/'+asset.id);check(image.status===200&&image.headers.get('Cache-Control').startsWith('public'),'published image visible');
 const second=await api('manage',{method:'POST',body:fields,cookie});check(second.status===201,'duplicate title allowed');const duplicate=(await second.json()).post;postIds.push(duplicate.id);check(duplicate.slug!==post.slug,'duplicate slugs are unique');
 const session=await api('session',{cookie});check(session.status===200&&session.headers.get('Cache-Control')==='no-store','verified session is private');
 const refresh=cookie.split('; ').find(v=>v.startsWith('cms-refresh='));
 const rotated=await api('session',{cookie:refresh});check(rotated.status===200&&rotated.headers.getSetCookie().length===2,'refresh token rotates');
 const newCookie=rotated.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');
 check((await api('session',{cookie})).status===401,'old access token invalidated after rotation');
 check((await api('logout',{method:'POST',cookie:newCookie})).status===200,'logout succeeds');
 check((await api('session',{cookie:newCookie})).status===401,'logout revokes session');
 const doc=await api('site-content');check(doc.status===200,'migrated published content loads');
 const noEdit=await api('content',{method:'PATCH',body:{content:{},revision:1}});check(noEdit.status===401,'anonymous content edit denied');
 check((await api('members',{cookie:other})).status===404,'teacher cannot list or change roles');
 console.log(JSON.stringify({neonChecksPassed:checks}));
}finally{
 await db.query('delete from cms.cms_posts where author_id=any($1::uuid[])',[ids]);
 await db.query('delete from cms.cms_assets where owner_id=any($1::uuid[])',[ids]);
 await db.query('delete from cms.media_objects where owner_id=any($1::uuid[])',[ids]);
 await db.query('delete from cms.sessions where account_id=any($1::uuid[])',[ids]);
 await db.query('delete from cms.cms_profiles where id=any($1::uuid[])',[ids]);
 await db.query('delete from cms.accounts where id=any($1::uuid[])',[ids]);
 for(const email of emails)await db.query('delete from cms.login_limits where key_hash=$1',[createHash('sha256').update(email).digest('hex')]);
 clearPublicMemory();const after=await counts();assert.deepEqual(after,before,'all fixture records removed');
 await closeDatabases();console.log(JSON.stringify({fixtureCleanupVerified:true}));
}
