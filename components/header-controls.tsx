'use client';
import {useEffect,useRef,useState} from 'react';
import {watchAuth} from '../public/auth-session.js';
import {ManagementControl} from './management-control';
import {museumNavigation} from '../public/museum-navigation.js';
export function HeaderControls({initialStatus}:{initialStatus:string}){
 const [open,setOpen]=useState(false),[status,setStatus]=useState(initialStatus),toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>watchAuth(state=>setStatus(state.status),initialStatus),[initialStatus]);
 useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);toggle.current?.focus();}};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close);},[open]);
 const signedIn=status==='authenticated';
 return <header className="school-header museum-header" data-auth-state={status}><div className="school-header-inner"><a className="school-brand" href="/" aria-label="Chi bộ 2 – Đảng bộ Trường Tiểu học Gia Lâm – về đầu trang"><img src="/assets/gia-lam-logo.png" width="76" height="76" alt="Logo Trường Tiểu học Gia Lâm"/><span className="school-brand-copy">Chi bộ 2 – Đảng bộ Trường Tiểu học Gia Lâm</span></a><div className="school-header-actions"><ManagementControl signedIn={signedIn} onOpen={()=>setOpen(false)}/><button ref={toggle} type="button" className="school-menu" aria-expanded={open} aria-controls="school-navigation" aria-label={open?'Đóng menu điều hướng':'Mở menu điều hướng'} onClick={()=>setOpen(!open)}><span/><span/><span/></button></div></div><div className="museum-nav-bar"><nav id="school-navigation" className={'school-nav'+(open?' is-open':'')} aria-label="Điều hướng chính">{museumNavigation.map(([id,label])=><a key={id} href={'/#'+id} onClick={()=>setOpen(false)}>{label}</a>)}</nav></div></header>;
}
