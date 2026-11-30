// One-time, non-destructive transfer. Credentials and password hashes stay in memory.
import pg from 'pg';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {connectionOptions} from '../lib/neon-db.mjs';
import {hiddenInput} from './hidden-input.mjs';
const settings=await hiddenInput();
const source=new pg.Client({host:settings.sourceHost,port:5432,database:'postgres',user:'postgres',password:settings.sourcePassword,
 ssl:{rejectUnauthorized:true,ca:await readFile(settings.sourceCaPath,'utf8')},connectionTimeoutMillis:15000});
const target=new pg.Client(connectionOptions(settings.databaseUrl));
const tables=['cms_profiles','cms_posts','cms_assets','cms_post_assets','cms_content_documents','cms_site_assets'];
const sha=value=>createHash('sha256').update(value).digest('hex');
try{
 await source.connect();await target.connect();
 await source.query('begin isolation level repeatable read read only');
 const data={};for(const table of tables)data[table]=(await source.query('select * from public.'+table)).rows;
 const ids=new Set([...data.cms_profiles.map(r=>r.id),...data.cms_posts.map(r=>r.author_id),...data.cms_assets.map(r=>r.owner_id),...data.cms_content_documents.map(r=>r.updated_by).filter(Boolean)]);
 const accounts=(await source.query('select id,email,encrypted_password as password_hash,created_at from auth.users where id=any($1::uuid[])',[[...ids]])).rows;
 if(accounts.length!==ids.size||accounts.some(a=>!/^\$2[aby]\$/.test(a.password_hash)))throw Error('SOURCE_ACCOUNT_HASH_UNAVAILABLE');
 const paths=new Set([...data.cms_assets.map(a=>a.storage_path),...data.cms_posts.map(p=>p.cover_path).filter(Boolean)]);
 const objects=(await source.query("select name as storage_path,owner_id,metadata,created_at from storage.objects where bucket_id='cms-media' and name=any($1::text[])",[[...paths]])).rows;
 if(objects.length!==paths.size)throw Error('SOURCE_MEDIA_MISSING');
 const auth=await fetch(settings.sourceUrl+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:settings.sourceKey,'Content-Type':'application/json'},body:JSON.stringify({email:settings.adminEmail,password:settings.adminPassword}),signal:AbortSignal.timeout(15000)});
 if(!auth.ok)throw Error('SOURCE_MEDIA_AUTH_FAILED');const session=await auth.json();
 const media=[];
 for(const object of objects){
  const r=await fetch(settings.sourceUrl+'/storage/v1/object/authenticated/cms-media/'+object.storage_path,{headers:{apikey:settings.sourceKey,Authorization:'Bearer '+session.access_token},signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw Error('SOURCE_MEDIA_DOWNLOAD_FAILED');const bytes=Buffer.from(await r.arrayBuffer());
  const asset=data.cms_assets.find(a=>a.storage_path===object.storage_path);
  if(asset&&bytes.length!==asset.size_bytes)throw Error('SOURCE_MEDIA_SIZE_MISMATCH');
  media.push({storage_path:object.storage_path,owner_id:object.owner_id||object.storage_path.split('/')[0],mime_type:asset?.mime_type||r.headers.get('Content-Type')?.split(';')[0],bytes,created_at:object.created_at});
 }
 await source.query('commit');
 await target.query('begin');
 await target.query(await readFile(new URL('../db/neon/001_cms.sql',import.meta.url),'utf8'));
 const existing=await target.query('select (select count(*) from cms.accounts)+(select count(*) from cms.cms_posts)+(select count(*) from cms.cms_content_documents) as count');
 if(Number(existing.rows[0].count)!==0)throw Error('DESTINATION_NOT_EMPTY');
 async function insert(table,records){
  for(const record of records){const columns=Object.keys(record);await target.query(`insert into cms.${table}(${columns.join(',')}) values(${columns.map((_,i)=>'$'+(i+1)).join(',')})`,columns.map(c=>c==='content'?JSON.stringify(record[c]):record[c]));}
 }
 await insert('accounts',accounts);await insert('cms_profiles',data.cms_profiles);await insert('media_objects',media);
 for(const table of tables.filter(t=>t!=='cms_profiles'))await insert(table,data[table]);
 for(const table of tables){
  const count=await target.query('select count(*)::int as count from cms.'+table);if(count.rows[0].count!==data[table].length)throw Error('DESTINATION_COUNT_MISMATCH');
 }
 const imported=(await target.query('select storage_path,bytes from cms.media_objects')).rows;
 if(imported.some(row=>sha(row.bytes)!==sha(media.find(m=>m.storage_path===row.storage_path).bytes)))throw Error('DESTINATION_MEDIA_HASH_MISMATCH');
 for(const document of data.cms_content_documents){
  const result=(await target.query('select content from cms.cms_content_documents where id=$1',[document.id])).rows[0];
  function stable(value){return Array.isArray(value)?value.map(stable):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])])):value;}
  if(JSON.stringify(stable(result.content))!==JSON.stringify(stable(document.content)))throw Error('DESTINATION_CONTENT_MISMATCH');
 }
 await target.query('commit');
 // This temporary migration login is not used by the new runtime.
 await fetch(settings.sourceUrl+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:settings.sourceKey,Authorization:'Bearer '+session.access_token}}).catch(()=>{});
 console.log(JSON.stringify({migrated:true,accounts:accounts.length,records:Object.fromEntries(tables.map(t=>[t,data[t].length])),images:media.length,imageBytes:media.reduce((n,m)=>n+m.bytes.length,0),imagesVerified:true,contentVerified:true,sourceUnchanged:true}));
}catch(error){
 await target.query('rollback').catch(()=>{});await source.query('rollback').catch(()=>{});
 console.error(JSON.stringify({migrated:false,code:error.code||error.message}));process.exitCode=1;
}finally{await source.end();await target.end();}
