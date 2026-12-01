'use client';
import {useEffect,useState} from 'react';
import {getSession,announceAuthChange} from '../public/auth-session.js';
function loginDestination(){
  return new URLSearchParams(location.search).get('next')==='museum' ? '/quan-ly-bao-tang' : '/noi-dung';
}
export function LoginForm(){
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[show,setShow]=useState(false);
  useEffect(()=>{setReady(true);let mounted=true;getSession().then((value:any)=>{if(mounted&&value?.user)location.replace(loginDestination());}).catch(()=>{});return()=>{mounted=false;};},[]);
  async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(busy)return;setBusy(true);setError('');const form=new FormData(event.currentTarget);try{const r=await fetch('/api/cms/login',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-Requested-With':'cms'},body:JSON.stringify({email:form.get('email'),password:form.get('password')})});const v:any=await r.json();if(!r.ok)throw new Error(v.error||'Chưa đăng nhập được. Vui lòng thử lại.');announceAuthChange(v);location.assign(loginDestination());}catch(e){setError(e instanceof Error?e.message:'Chưa đăng nhập được. Vui lòng thử lại.');setBusy(false);}}
  return <form className="login-form" method="post" action="/api/cms/login" onSubmit={submit}><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required maxLength={254} placeholder="ten@truong.edu.vn"/><label htmlFor="password">Mật khẩu</label><div className="password-field"><input id="password" name="password" type={show?'text':'password'} autoComplete="current-password" required maxLength={256}/><button type="button" onClick={()=>setShow(!show)} aria-label={show?'Ẩn mật khẩu':'Hiện mật khẩu'}>{show?'Ẩn':'Hiện'}</button></div>{error&&<p className="form-error" role="alert">{error}</p>}<button className="primary-button" disabled={busy||!ready}>{busy?'Đang đăng nhập…':'Đăng nhập'}</button><p className="field-help">Chưa có tài khoản hoặc quên mật khẩu? Liên hệ quản trị viên của trường để được cấp lại.</p></form>;
}
