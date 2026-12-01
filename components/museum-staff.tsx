'use client';

import {useEffect,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {getSession} from '../public/auth-session.js';
import {schoolCategories,shareCategories} from '../public/museum-categories.js';
import {museumFormData,museumResponse} from '../public/museum-form.js';

const categories:Record<string,string> = {...schoolCategories,...shareCategories};
const statuses = {pending:'Chờ duyệt',published:'Đã đăng',archived:'Đã lưu trữ'};
type Status = keyof typeof statuses;
type Entry = {id:string;category:string;display_name:string;title:string;body:string;image_type:string|null;video_url:string|null;created_at:string};

async function museumRequest<Result = {ok:boolean}>(path:string, body?:FormData):Promise<Result> {
  const response = await fetch('/api/museum/staff/'+path,{
    cache:'no-store',method:body?'POST':'GET',headers:{'X-Requested-With':'museum'},body,signal:AbortSignal.timeout(25000),
  });
  if (response.status === 401) location.assign('/dang-nhap?next=museum');
  return await museumResponse(response) as Result;
}

function notifyMuseumChange() {
  try { localStorage.setItem('cms:museum-changed',String(Date.now())); } catch {}
}

export function MuseumStaff() {
  const [authorized,setAuthorized] = useState<boolean|null>(null);
  const [status,setStatus] = useState<Status>('pending');
  const [page,setPage] = useState(0);
  const [items,setItems] = useState<Entry[]>([]);
  const [hasMore,setHasMore] = useState(false);
  const [stats,setStats] = useState<{total:string;week:string}|null>(null);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [listError,setListError] = useState('');
  const [revision,setRevision] = useState(0);
  const [category,setCategory] = useState(Object.keys(categories)[0]);
  const postId = useRef<string | undefined>(undefined);
  const processing = useRef(false);

  useEffect(()=>{
    let canceled = false;
    getSession().then((session:{user?:unknown}|null)=>{if (!canceled) setAuthorized(Boolean(session?.user));})
      .catch(()=>{if (!canceled) {setAuthorized(false);setNotice('Chưa kiểm tra được phiên đăng nhập.');}});
    return ()=>{canceled=true;};
  },[]);

  useEffect(()=>{
    if (!authorized) return;
    let canceled = false;
    setLoading(true);
    setListError('');
    museumRequest<{items:Entry[];hasMore:boolean}>(`entries?status=${status}&page=${page}`).then(data=>{
      if (!canceled) {setItems(data.items);setHasMore(Boolean(data.hasMore));}
    }).catch(error=>{if (!canceled) {setItems([]);setHasMore(false);setListError(error.message);}})
      .finally(()=>{if (!canceled) setLoading(false);});
    return ()=>{canceled=true;};
  },[authorized,status,page,revision]);
  useEffect(()=>{
    if (authorized) museumRequest<{total:string;week:string}>('stats').then(setStats).catch(()=>{});
  },[authorized]);

  async function review(id:string, next:Status) {
    if (processing.current) return;
    processing.current = true;
    const data = new FormData();
    data.set('id',id);
    data.set('status',next);
    data.set('previous',status);
    setNotice('');
    setBusy(true);
    try {
      await museumRequest('review',data);
      notifyMuseumChange();
      setNotice(next==='published'?'Đã đăng bài.':status==='published'?'Đã gỡ bài khỏi trang công khai.':'Đã lưu trữ bài.');
      if (items.length===1 && page>0) setPage(page-1);
      setRevision(value=>value+1);
    } catch (error) {
      setNotice((error as Error).message);
      setRevision(value=>value+1);
    }
    finally {processing.current=false;setBusy(false);}
  }
  async function publish(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing.current) return;
    processing.current = true;
    const form = event.currentTarget;
    const preparing = museumFormData(form);
    setBusy(true);
    setNotice('');
    try {
      const data = await preparing;
      postId.current ||= crypto.randomUUID();
      data.set('id',postId.current);
      await museumRequest('entries',data);
      postId.current=undefined;
      notifyMuseumChange();
      form.reset();
      setCategory(Object.keys(categories)[0]);
      setNotice('Đã đăng bài.');
      setStatus('published');
      setPage(0);
      setRevision(value=>value+1);
    } catch (error) {setNotice((error as Error).message);}
    finally {processing.current=false;setBusy(false);}
  }
  return <main className="cms-wrap museum-admin">
    <h1>Quản lý bảo tàng số</h1>
    {authorized===null && <p role="status">Đang kiểm tra phiên đăng nhập…</p>}
    {authorized===false && <p><a href="/dang-nhap?next=museum">Đăng nhập</a> để duyệt và đăng bài.</p>}
    <p role="status">{notice}</p>
    {authorized && <>
      {stats && <p className="museum-note">Lượt mở trang chủ trong 7 ngày: <strong>{stats.week}</strong> · Tổng: <strong>{stats.total}</strong></p>}
      <details className="share-box"><summary>Đăng việc tốt hoặc bài chia sẻ</summary>
        <form method="post" onSubmit={publish} onInput={()=>{postId.current=undefined;}}>
          <fieldset className="museum-form" disabled={busy}>
          <label>Chuyên mục<select name="category" value={category} onChange={event=>setCategory(event.target.value)} required>{Object.entries(categories).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
          <label>Tên tập thể hoặc bút danh<input name="displayName" maxLength={40} required/></label>
          <label className="full-field">Tiêu đề<input name="title" maxLength={100} required/></label>
          <label className="full-field">Nội dung<textarea name="body" minLength={10} maxLength={2000} rows={4} required/></label>
          <label>Ảnh đính kèm<input type="file" name="image" accept="image/*" required={category==='tranh-ve'}/><small>Ảnh gửi lên tối đa 2 MB sau khi thu nhỏ.</small></label>
          <label>Liên kết YouTube<input type="url" name="videoUrl" maxLength={300} required={category==='video'}/></label>
          <label className="consent full-field"><input name="consent" type="checkbox" required/> Tôi đã kiểm tra quyền công khai nội dung, tên và hình ảnh đi kèm.</label>
          <button className="primary-button">{busy?'Đang xử lý…':'Đăng bài'}</button>
          </fieldset>
        </form>
      </details>
      <div className="museum-choices" role="group" aria-label="Trạng thái bài">
        {(Object.keys(statuses) as Status[]).map(key=><button key={key} type="button" disabled={busy} aria-pressed={key===status}
          onClick={()=>{setPage(0);setStatus(key);setNotice('');}}>{statuses[key]}</button>)}
      </div>
      <section className="community-grid" aria-busy={loading} aria-label={statuses[status]}>
        {loading ? <p>Đang tải bài…</p> : listError ? <div role="alert"><p>{listError}</p><button className="secondary-button" type="button" onClick={()=>setRevision(value=>value+1)}>Thử tải lại</button></div> : !items.length ? <p>Chưa có bài trong mục này.</p> : items.map(entry=><article className="community-entry" key={entry.id}>
          <p className="museum-note">{categories[entry.category]} · {entry.display_name} · {new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(entry.created_at))}</p>
          <h2>{entry.title}</h2><p className="community-body">{entry.body}</p>
          {entry.image_type && <img src={'/api/museum/image/'+entry.id} alt={'Ảnh kèm theo '+entry.title} loading="lazy"/>}
          {entry.video_url && <a href={entry.video_url} target="_blank" rel="noopener noreferrer">Xem video ↗</a>}
          <div className="museum-choices">
            {status!=='published' && <button type="button" disabled={busy} onClick={()=>review(entry.id,'published')}>Duyệt và đăng</button>}
            {status!=='archived' && <button type="button" disabled={busy} onClick={()=>review(entry.id,'archived')}>{status==='published'?'Gỡ xuống':'Lưu trữ'}</button>}
          </div>
        </article>)}
      </section>
      <div className="museum-choices">
        {page>0 && <button type="button" disabled={loading||busy} onClick={()=>setPage(page-1)}>Trang trước</button>}
        {hasMore && <button type="button" disabled={loading||busy} onClick={()=>setPage(page+1)}>Trang sau</button>}
      </div>
    </>}
  </main>;
}
