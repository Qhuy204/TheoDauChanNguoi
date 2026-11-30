import {createHash,randomBytes} from 'node:crypto';
import {compare,hash} from 'bcryptjs';
import {database,transaction} from './neon-db.mjs';
import {CmsError} from './cms-error.mjs';

const digest=value=>createHash('sha256').update(value).digest('hex');
const fail=(status=403,message='Tài khoản chưa được cấp quyền thực hiện thao tác này.')=>{throw new CmsError(status,message);};
const clean=value=>JSON.parse(JSON.stringify(value));
const dummyHash=hash(randomBytes(32).toString('hex'),12);
const publicAsset=`exists(select 1 from cms.cms_site_assets sa where sa.asset_id=a.id) or exists(select 1 from cms.cms_post_assets pa join cms.cms_posts p on p.id=pa.post_id where pa.asset_id=a.id and p.status='published')`;

async function accountForToken(db,token,required=false){
 if(!token){if(required)fail(401,'Vui lòng đăng nhập để quản lý bài viết.');return null;}
 const {rows}=await db.query(`select p.*,a.email from cms.sessions s join cms.accounts a on a.id=s.account_id join cms.cms_profiles p on p.id=a.id
  where s.access_hash=$1 and s.expires_at>now() and p.active`,[digest(token)]);
 if(!rows[0])fail(401,'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');return rows[0];
}
async function issueSession(db,accountId,id){
 const access=randomBytes(32).toString('base64url'),refresh=randomBytes(32).toString('base64url');
 if(id)await db.query("update cms.sessions set access_hash=$1,refresh_hash=$2,expires_at=now()+interval '1 hour',refresh_expires_at=now()+interval '30 days' where id=$3",[digest(access),digest(refresh),id]);
 else await db.query("insert into cms.sessions(account_id,access_hash,refresh_hash,expires_at,refresh_expires_at) values($1,$2,$3,now()+interval '1 hour',now()+interval '30 days')",[accountId,digest(access),digest(refresh)]);
 return {access_token:access,refresh_token:refresh,expires_in:3600,user:{id:accountId}};
}
async function authenticate(db,url,options){
 const body=typeof options.body==='string'?JSON.parse(options.body):{};
 if(url.pathname==='/auth/v1/user'){
  const who=await accountForToken(db,options.token,true);return {id:who.id,email:who.email};
 }
 if(url.pathname==='/auth/v1/logout'){
  if(options.token)await db.query('delete from cms.sessions where access_hash=$1',[digest(options.token)]);return null;
 }
 if(url.pathname!=='/auth/v1/token'||options.method!=='POST')fail(404);
 if(url.searchParams.get('grant_type')==='refresh_token')return transaction(db,async client=>{
  const {rows}=await client.query(`select s.id,s.account_id,a.email from cms.sessions s join cms.accounts a on a.id=s.account_id
   join cms.cms_profiles p on p.id=a.id where s.refresh_hash=$1 and s.refresh_expires_at>now() and p.active for update of s`,[digest(body.refresh_token||'')]);
  if(!rows[0])fail(401,'Phiên đăng nhập đã hết hạn.');
  const result=await issueSession(client,rows[0].account_id,rows[0].id);result.user.email=rows[0].email;return result;
 });
 if(url.searchParams.get('grant_type')!=='password')fail(400);
 const email=String(body.email||'').trim().toLowerCase(),key=digest(email);
 // Shared across function instances; unknown accounts have the same hashing work.
 const limit=await db.query(`insert into cms.login_limits(key_hash,attempts,reset_at) values($1,1,now()+interval '15 minutes')
  on conflict(key_hash) do update set attempts=case when cms.login_limits.reset_at<now() then 1 else cms.login_limits.attempts+1 end,
  reset_at=case when cms.login_limits.reset_at<now() then now()+interval '15 minutes' else cms.login_limits.reset_at end returning attempts`,[key]);
 if(limit.rows[0].attempts>10)fail(429,'Bạn đã thử đăng nhập nhiều lần. Vui lòng đợi 15 phút rồi thử lại.');
 const {rows}=await db.query('select a.* from cms.accounts a join cms.cms_profiles p on p.id=a.id where lower(a.email)=$1 and p.active',[email]);
 const valid=await compare(String(body.password||''),rows[0]?.password_hash||await dummyHash);
 if(!rows[0]||!valid)fail(401,'Email hoặc mật khẩu chưa đúng.');
 await db.query('delete from cms.login_limits where key_hash=$1 or reset_at<now()',[key]);
 await db.query('delete from cms.sessions where account_id=$1 and refresh_expires_at<now()',[rows[0].id]);
 const result=await issueSession(db,rows[0].id);result.user.email=rows[0].email;return result;
}

const tableColumns={
 cms_profiles:['id','display_name','role','active','created_at'],
 cms_posts:['id','author_id','author_name','title','slug','summary','body','cover_path','cover_alt','status','published_at','created_at','updated_at'],
 cms_assets:['id','owner_id','scope','storage_path','mime_type','size_bytes','created_at'],
 cms_content_documents:['id','content','revision','updated_at','updated_by']
};
function whereQuery(table,params,who){
 const args=[],where=[],bind=value=>{args.push(value);return '$'+args.length;};
 for(const [key,value] of params){
  if(['select','order','limit','offset'].includes(key))continue;
  if(!tableColumns[table].includes(key)||!value.startsWith('eq.'))fail(400,'Truy vấn không hợp lệ.');
  where.push(`a.${key}=${bind(value.slice(3))}`);
 }
 if(table==='cms_posts')where.push(`(a.status='published'${who?` or a.author_id=${bind(who.id)}${who.role==='admin'?' or true':''}`:''})`);
 if(table==='cms_profiles'){if(!who)fail(401);if(who.role!=='admin')where.push(`a.id=${bind(who.id)}`);}
 if(table==='cms_assets')where.push(`(${publicAsset}${who?` or a.owner_id=${bind(who.id)}${who.role==='admin'?' or true':''}`:''})`);
 if(table==='cms_content_documents'&&!who)where.push("a.id='published'");
 return {args,where,bind};
}
async function rowsQuery(db,table,params,who){
 const fields=params.get('select')||'*';
 if(fields!=='*'&&fields.split(',').some(f=>!tableColumns[table].includes(f)))fail(400);
 const {args,where}=whereQuery(table,params,who);
 const limit=Math.max(1,Math.min(100,Number(params.get('limit')||100))),offset=Math.max(0,Math.min(20000,Number(params.get('offset')||0)));
 if(!Number.isInteger(limit)||!Number.isInteger(offset))fail(400);
 const order=(params.get('order')||'id.asc').split(',').map(v=>{const [col,dir='asc']=v.split('.');if(!tableColumns[table].includes(col)||!['asc','desc'].includes(dir))fail(400);return 'a.'+col+' '+dir;}).join(',');
 const selected=fields==='*'?'a.*':fields.split(',').map(f=>'a.'+f).join(',');
 return (await db.query(`select ${selected} from cms.${table} a where ${where.join(' and ')||'true'} order by ${order} limit ${limit} offset ${offset}`,args)).rows;
}
async function patchRow(db,table,params,who,body){
 if(!who)fail(401);
 const id=params.get('id')?.replace(/^eq\./,'');if(!id)fail(400);
 let allowed,guard,args=[id];
 if(table==='cms_profiles'){
  if(who.role!=='admin'||id===who.id)fail();allowed=['role','active'];guard='true';
 }else if(table==='cms_posts'){
  allowed=['cover_path','cover_alt'];args.push(who.id);guard="(author_id=$2 or $3='admin')";args.push(who.role);
  if(body.cover_path){const media=await db.query("select 1 from cms.media_objects where storage_path=$1 and (owner_id=$2 or $3='admin')",[body.cover_path,who.id,who.role]);if(!media.rowCount)fail();}
 }else if(table==='cms_content_documents'){
  if(id!=='draft')fail();allowed=['content','revision','updated_at','updated_by'];args.push(Number(params.get('revision')?.replace(/^eq\./,'')));guard='revision=$2';
 }else fail(404);
 const keys=Object.keys(body);if(!keys.length||keys.some(k=>!allowed.includes(k)))fail(400);
 const set=keys.map(k=>{args.push(k==='content'?JSON.stringify(body[k]):body[k]);return `${k}=$${args.length}`;});
 if(table==='cms_posts')set.push("updated_at=greatest(date_trunc('milliseconds',clock_timestamp()),updated_at+interval '1 millisecond')");
 return (await db.query(`update cms.${table} set ${set.join(',')} where id=$1 and ${guard} returning *`,args)).rows;
}
async function savePost(db,who,body){
 if(!who)fail(401);
 return transaction(db,async client=>{
  const ids=body.p_asset_ids||[];if(!Array.isArray(ids)||ids.length>50)fail(400);
  const {rows:assets}=await client.query("select id,storage_path from cms.cms_assets where id=any($1::uuid[]) and scope='post' and (owner_id=$2 or $3='admin')",[ids,who.id,who.role]);
  if(new Set(ids).size!==assets.length)fail();
  const first=assets.find(a=>a.id===ids[0])?.storage_path||null;let saved;
  if(body.p_id){
   const {rows}=await client.query('select * from cms.cms_posts where id=$1 for update',[body.p_id]);const before=rows[0];
   if(!before||(before.author_id!==who.id&&who.role!=='admin'))fail();
   if(!body.p_updated_at||new Date(before.updated_at).getTime()!==new Date(body.p_updated_at).getTime())fail(409,'Bài viết vừa được sửa ở nơi khác. Hãy tải lại trước khi lưu.');
   const linked=await client.query('select 1 from cms.cms_post_assets where post_id=$1 limit 1',[before.id]);
   saved=(await client.query(`update cms.cms_posts set title=$1,summary=$2,body=$3,status=$4,cover_path=$5,
    cover_alt=$6,published_at=case when $4='published' then coalesce(published_at,now()) else published_at end,
    updated_at=greatest(date_trunc('milliseconds',clock_timestamp()),updated_at+interval '1 millisecond') where id=$7 returning *`,
    [body.p_title,body.p_summary,body.p_body,body.p_status,first||(linked.rowCount?null:before.cover_path),first?'':before.cover_alt,before.id])).rows[0];
  }else{
   for(let suffix=1;!saved&&suffix<=1000;suffix++){
    const slug=body.p_slug_base+(suffix===1?'':'-'+suffix);
    saved=(await client.query(`insert into cms.cms_posts(author_id,author_name,title,slug,summary,body,status,cover_path,published_at)
     values($1,$2,$3,$4,$5,$6,$7,$8,case when $7='published' then now() else null end) on conflict(slug) do nothing returning *`,
     [who.id,who.display_name,body.p_title,slug,body.p_summary,body.p_body,body.p_status,first])).rows[0];
   }
   if(!saved)fail(409,'Chưa tạo được đường dẫn bài viết. Vui lòng đổi tiêu đề.');
  }
  await client.query('delete from cms.cms_post_assets where post_id=$1',[saved.id]);
  await client.query('insert into cms.cms_post_assets(post_id,asset_id) select $1,unnest($2::uuid[]) on conflict do nothing',[saved.id,ids]);
  return saved;
 });
}
async function publishContent(db,who,body){
 if(!who)fail(401);
 return transaction(db,async client=>{
  const {rows}=await client.query("select * from cms.cms_content_documents where id='draft' for update");const draft=rows[0];
  if(!draft||draft.revision!==body.p_revision)fail(409,'Nội dung đã thay đổi. Hãy tải lại trước khi xuất bản.');
  const ids=body.p_asset_ids;if(!Array.isArray(ids))fail(400);
  const assets=await client.query("select id from cms.cms_assets where id=any($1::uuid[]) and scope='site'",[ids]);if(assets.rowCount!==new Set(ids).size)fail();
  await client.query('delete from cms.cms_site_assets where not(asset_id=any($1::uuid[]))',[ids]);
  await client.query('insert into cms.cms_site_assets(asset_id) select distinct unnest($1::uuid[]) on conflict do nothing',[ids]);
  return (await client.query("update cms.cms_content_documents set content=$1,revision=$2,updated_at=clock_timestamp(),updated_by=$3 where id='published' returning *",[JSON.stringify(draft.content),draft.revision,who.id])).rows[0];
 });
}
async function storage(db,url,who,options){
 const key=decodeURIComponent(url.pathname.replace(/^\/storage\/v1\/object\/(?:authenticated\/)?cms-media\/?/,''));
 if(options.method==='GET'){
  const args=[key];let privateGuard='false';if(who){args.push(who.id,who.role);privateGuard="(m.owner_id=$2 or $3='admin')";}
  const {rows}=await db.query(`select m.bytes,m.mime_type from cms.media_objects m where m.storage_path=$1 and (${privateGuard}
   or exists(select 1 from cms.cms_assets a where a.storage_path=m.storage_path and (${publicAsset}))
   or exists(select 1 from cms.cms_posts p where p.cover_path=m.storage_path and p.status='published'))`,args);
  if(!rows[0])fail(404,'Không tìm thấy ảnh.');return new Response(rows[0].bytes,{headers:{'Content-Type':rows[0].mime_type}});
 }
 if(!who)fail(401);
 if(options.method==='POST'){
  if(!key.startsWith(who.id+'/')||!(options.body instanceof Uint8Array)||options.body.length>4194304)fail(400);
  await db.query('insert into cms.media_objects(storage_path,owner_id,mime_type,bytes) values($1,$2,$3,$4)',[key,who.id,options.headers['Content-Type'],Buffer.from(options.body)]);
  return new Response(null,{status:201});
 }
 if(options.method==='DELETE'){
  const keys=JSON.parse(options.body).prefixes;if(!Array.isArray(keys)||keys.length>50)fail(400);
  await db.query("delete from cms.media_objects m where storage_path=any($1::text[]) and (owner_id=$2 or $3='admin') and not exists(select 1 from cms.cms_assets a where a.storage_path=m.storage_path) and not exists(select 1 from cms.cms_posts p where p.cover_path=m.storage_path)",[keys,who.id,who.role]);
  return new Response(null,{status:204});
 }
 fail(404);
}
export async function neonCall(settings,path,options={}){
 const db=database(settings.databaseUrl),url=new URL(path,'https://cms.internal'),opts={method:'GET',headers:{},...options};
 try{
  if(url.pathname.startsWith('/auth/'))return clean(await authenticate(db,url,opts));
  const who=await accountForToken(db,opts.token);
  if(url.pathname.startsWith('/storage/'))return storage(db,url,who,opts);
  const body=typeof opts.body==='string'?JSON.parse(opts.body):opts.body;
  if(url.pathname==='/rest/v1/rpc/cms_save_post')return clean(await savePost(db,who,body));
  if(url.pathname==='/rest/v1/rpc/cms_publish_content')return clean(await publishContent(db,who,body));
  const table=url.pathname.replace('/rest/v1/','');if(!Object.hasOwn(tableColumns,table))fail(404);
  if(opts.method==='GET')return clean(await rowsQuery(db,table,url.searchParams,who));
  if(opts.method==='PATCH')return clean(await patchRow(db,table,url.searchParams,who,body));
  if(table==='cms_assets'&&opts.method==='POST'){
   if(!who||body.owner_id!==who.id)fail();
   const exists=await db.query('select 1 from cms.media_objects where storage_path=$1 and owner_id=$2',[body.storage_path,who.id]);if(!exists.rowCount)fail();
   await db.query('insert into cms.cms_assets(id,owner_id,scope,storage_path,mime_type,size_bytes) values($1,$2,$3,$4,$5,$6)',[body.id,who.id,body.scope,body.storage_path,body.mime_type,body.size_bytes]);return null;
  }
  fail(404);
 }catch(error){
  if(error instanceof CmsError)throw error;
  if(['23505','40001','40P01'].includes(error.code))fail(409,'Nội dung vừa thay đổi. Vui lòng tải lại trước khi lưu.');
  if(['23514','22P02','23503'].includes(error.code))fail(400,'Dữ liệu chưa hợp lệ. Vui lòng kiểm tra lại.');
  throw error;
 }
}
