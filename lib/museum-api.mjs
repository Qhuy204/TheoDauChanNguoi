import {createHmac} from 'node:crypto';
import sharp from 'sharp';
import {config, identity} from './cms-api.mjs';
import {database, transaction} from './neon-db.mjs';
import {CmsError} from './cms-error.mjs';
import {schoolCategories, shareCategories} from '../public/museum-categories.js';

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const statuses = ['pending','published','archived'];
const fields = 'id, category, display_name, title, body, image_type, video_url, status, created_at, published_at';
const json = (value, status = 200, cache = 'no-store') => Response.json(value,{status,headers:{'Cache-Control':cache}});
const fail = (status, message) => { throw new CmsError(status,message); };

async function formInput(request) {
  const max = 2 * 1024 * 1024 + 16000;
  if (Number(request.headers.get('content-length')) > max) fail(413,'Ảnh quá lớn. Em chọn ảnh nhỏ hơn 2 MB nhé.');
  const reader = request.body?.getReader();
  if (!reader) fail(400,'Chưa có nội dung gửi.');
  const chunks = [];
  let length = 0;
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > max) { await reader.cancel(); fail(413,'Ảnh quá lớn. Em chọn ảnh nhỏ hơn 2 MB nhé.'); }
    chunks.push(value);
  }
  try { return await new Response(Buffer.concat(chunks),{headers:{'Content-Type':request.headers.get('content-type') || ''}}).formData(); }
  catch { return fail(400,'Không đọc được nội dung gửi.'); }
}

async function entryInput(request, staff) {
  const form = await formInput(request);
  const text = key => typeof form.get(key) === 'string' ? form.get(key).trim() : '';
  const category = text('category');
  const displayName = text('displayName');
  const title = text('title');
  const body = text('body');
  const id = text('id');
  const categoryAllowed = Object.hasOwn(shareCategories,category) || (staff && Object.hasOwn(schoolCategories,category));
  if (!categoryAllowed || !uuid.test(id) || !displayName || displayName.length>40 || !title || title.length>100 || body.length<10 || body.length>2000) {
    fail(400,'Kiểm tra loại bài, bút danh, tiêu đề và nội dung (10–2.000 ký tự).');
  }
  if (text('website') || text('consent') !== 'on') fail(400,'Cần xác nhận quyền chia sẻ trước khi gửi.');
  let videoUrl = null;
  if (text('videoUrl')) {
    try {
      const url = new URL(text('videoUrl'));
      const short = url.hostname === 'youtu.be' && /^\/[\w-]{11}$/.test(url.pathname);
      const videoId = short ? url.pathname.slice(1) : url.searchParams.get('v');
      if (url.protocol !== 'https:' || !/^[\w-]{11}$/.test(videoId || '') ||
          (!short && (!['youtube.com','www.youtube.com'].includes(url.hostname) || url.pathname !== '/watch'))) throw new Error();
      videoUrl = 'https://www.youtube.com/watch?v=' + videoId;
    } catch { fail(400,'Dùng liên kết xem video trên YouTube.'); }
  }
  const file = form.get('image');
  let image = null;
  let imageType = null;
  if (file instanceof File && file.size) {
    if (file.size > 2097152) fail(413,'Ảnh quá lớn. Em chọn ảnh nhỏ hơn 2 MB nhé.');
    image = Buffer.from(await file.arrayBuffer());
    if (image.subarray(0,3).equals(Buffer.from([255,216,255]))) imageType = 'image/jpeg';
    if (image.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) imageType = 'image/png';
    if (image.toString('ascii',0,4)==='RIFF' && image.toString('ascii',8,12)==='WEBP') imageType = 'image/webp';
    if (!imageType) fail(400,'Chọn ảnh JPG, PNG hoặc WebP.');
    try {
      image = await sharp(image,{limitInputPixels:16000000})
        .rotate().resize({width:1280,height:1280,fit:'inside',withoutEnlargement:true})
        .webp({quality:80}).toBuffer();
      imageType = 'image/webp';
    } catch { fail(400,'Không đọc được ảnh. Em hãy chọn ảnh khác.'); }
    if (image.length > 2097152) fail(413,'Ảnh quá lớn. Em chọn ảnh nhỏ hơn 2 MB nhé.');
  }
  if (category === 'tranh-ve' && !image) fail(400,'Em hãy đính kèm tranh vẽ.');
  if (category === 'video' && !videoUrl) fail(400,'Em hãy thêm liên kết video.');
  return {id,category,displayName,title,body,image,imageType,videoUrl};
}

async function limit(db, key, ceiling) {
  const result = await db.query(`insert into cms.museum_rate(day,key,total)
    values(current_date,$1,1) on conflict(day,key) do update set total=cms.museum_rate.total+1
    where cms.museum_rate.total<$2 returning total`,[key,ceiling]);
  if (!result.rowCount) fail(429,'Hôm nay đã đạt giới hạn gửi bài. Em có thể thử lại ngày mai.');
}

async function clearOldLimits(db) {
  await db.query('delete from cms.museum_rate where day < current_date - 1');
}

export async function handleMuseum(request, env) {
  let cookies = [];
  const send = (value, status, cache) => {
    const response = json(value,status,cache);
    for (const cookie of cookies) response.headers.append('Set-Cookie',cookie);
    return response;
  };
  try {
    const url = new URL(request.url);
    const route = url.pathname.slice('/api/museum/'.length);
    if (!['GET','HEAD'].includes(request.method) && (request.headers.get('Origin') !== url.origin || request.headers.get('X-Requested-With') !== 'museum')) {
      fail(403,'Yêu cầu này chỉ dùng trên website của trường.');
    }
    if (!env.DATABASE_URL) fail(503,'Chưa kết nối được cơ sở dữ liệu.');
    const db = database(env.DATABASE_URL);
    const clientAddress = env.VERCEL === '1' ? (request.headers.get('x-vercel-forwarded-for') || 'unknown').split(',')[0] : 'local';
    const key = createHmac('sha256',env.DATABASE_URL).update(clientAddress).digest('hex');
    if (route === 'entries' && request.method === 'GET') {
      const {rows} = await db.query(`select ${fields} from cms.museum_entries where status='published' order by published_at desc limit 120`);
      // An archived student submission must stop appearing on the next request.
      return send({items:rows});
    }
    if (route === 'visit' && request.method === 'POST') {
      await transaction(db,async client=>{
        await limit(client,'visit:'+key,300);
        await clearOldLimits(client);
        await client.query(`insert into cms.museum_views(day,total) values((now() at time zone 'Asia/Ho_Chi_Minh')::date,1)
          on conflict(day) do update set total=cms.museum_views.total+1`);
      });
      return send({ok:true});
    }
    if (route === 'entries' && request.method === 'POST') {
      const entry = await entryInput(request,false);
      await transaction(db,async client=>{
        const inserted = await client.query(`insert into cms.museum_entries(id,category,display_name,title,body,image,image_type,video_url)
          values($1,$2,$3,$4,$5,$6,$7,$8) on conflict(id) do nothing returning id`,
          [entry.id,entry.category,entry.displayName,entry.title,entry.body,entry.image,entry.imageType,entry.videoUrl]);
        if (!inserted.rowCount) return;
        await limit(client,'submission:'+key,6);
        await limit(client,'total-submissions',40);
        await clearOldLimits(client);
      });
      return send({ok:true},201);
    }
    const imageId = route.startsWith('image/') ? route.slice(6) : null;
    if (imageId && uuid.test(imageId) && request.method === 'GET') {
      const result = await db.query("select image,image_type from cms.museum_entries where status='published' and id=$1 and image is not null",[imageId]);
      if (result.rowCount) return imageResponse(result.rows[0],'no-store');
    }
    if (!route.startsWith('staff/') && !imageId) fail(404,'Không tìm thấy nội dung.');
    const who = await identity(request,config(env));
    cookies = who.setCookies;
    if (imageId && uuid.test(imageId) && request.method === 'GET') {
      const result = await db.query('select image,image_type from cms.museum_entries where id=$1 and image is not null',[imageId]);
      if (!result.rowCount) fail(404,'Không tìm thấy ảnh.');
      const response = imageResponse(result.rows[0],'private, no-store');
      for (const cookie of cookies) response.headers.append('Set-Cookie',cookie);
      return response;
    }
    if (route === 'staff/entries' && request.method === 'GET') {
      const status = url.searchParams.get('status') || 'pending';
      if (!statuses.includes(status)) fail(400,'Trạng thái không hợp lệ.');
      const page = Math.max(0,Math.min(1000,Math.floor(Number(url.searchParams.get('page')) || 0)));
      const {rows} = await db.query(`select ${fields} from cms.museum_entries where status=$1 order by created_at desc,id desc limit 26 offset $2`,[status,page*25]);
      return send({items:rows.slice(0,25),hasMore:rows.length>25});
    }
    if (route === 'staff/entries' && request.method === 'POST') {
      const entry = await entryInput(request,true);
      await db.query(`insert into cms.museum_entries(id,category,display_name,title,body,image,image_type,video_url,status,published_at,reviewed_by)
       values($1,$2,$3,$4,$5,$6,$7,$8,'published',now(),$9) on conflict(id) do nothing`,
       [entry.id,entry.category,entry.displayName,entry.title,entry.body,entry.image,entry.imageType,entry.videoUrl,who.profile.id]);
      return send({ok:true},201);
    }
    if (route === 'staff/review' && request.method === 'POST') {
      const form = await formInput(request);
      const id = form.get('id'), status = form.get('status'), previous = form.get('previous');
      if (typeof id !== 'string' || !uuid.test(id) || !['published','archived'].includes(status) ||
          (previous !== null && !statuses.includes(previous))) fail(400,'Không thể cập nhật bài này.');
      const result = await db.query(`update cms.museum_entries set status=$2, reviewed_by=$3,
        published_at=case when $2='published' then coalesce(published_at,now()) else published_at end
        where id=$1 and ($4::text is null or status=$4)`,[id,status,who.profile.id,previous]);
      if (!result.rowCount) fail(409,'Bài đã thay đổi. Hãy tải lại danh sách trước khi duyệt.');
      return send({ok:true});
    }
    if (route === 'staff/stats' && request.method === 'GET') {
      const {rows} = await db.query(`select coalesce(sum(total),0)::text as total,
        coalesce(sum(total) filter(where day >= (now() at time zone 'Asia/Ho_Chi_Minh')::date - 6),0)::text as week
        from cms.museum_views`);
      return send(rows[0]);
    }
    fail(404,'Không tìm thấy nội dung.');
  } catch (error) {
    if (error instanceof CmsError) return send({error:error.message},error.status);
    console.error('Museum API failed',error?.code || error?.name);
    return send({error:'Chưa xử lý được yêu cầu. Vui lòng thử lại.'},503);
  }
}

function imageResponse(row,cache) {
  return new Response(row.image,{headers:{'Content-Type':row.image_type,'Cache-Control':cache,'X-Content-Type-Options':'nosniff'}});
}
