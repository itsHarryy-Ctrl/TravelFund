'use client';
import { AnimatedButton } from '@/components/animated-button';
import { useEffect, useState } from 'react';
import { MailCheck, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { friendlyAuthError } from '@/lib/auth-errors';

export function AuthLinkFeedback(){
  const [expired,setExpired]=useState(false);
  const [email,setEmail]=useState('');
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    const timer=window.setTimeout(()=>{
      const params=new URLSearchParams(window.location.search);
      if(params.get('error_code')==='otp_expired'){
        setExpired(true);
        window.history.replaceState(null,'',window.location.pathname);
      }
    },0);
    return()=>window.clearTimeout(timer);
  },[]);
  async function resend(e:React.FormEvent){
    e.preventDefault();setMessage('');setError('');
    const sb=createClient();
    if(!sb){setError('Supabase belum terhubung. Periksa konfigurasi .env.local.');return;}
    setBusy(true);
    const {error}=await sb.auth.resend({type:'signup',email:email.trim(),options:{emailRedirectTo:`${window.location.origin}/auth/callback`}});
    setBusy(false);
    if(error){setError(friendlyAuthError(error.message));return;}
    setMessage('Jika alamat ini terdaftar dan belum dikonfirmasi, tautan baru sudah dikirim. Periksa juga folder spam.');
  }
  if(!expired)return null;
  return <section className="auth-link-notice"><div className="auth-link-heading"><span className="auth-spark"><MailCheck size={18}/></span><div><b>Tautan konfirmasi sudah kedaluwarsa</b><p>Minta tautan baru untuk mengaktifkan akun TravelFund Anda.</p></div></div><form onSubmit={resend} className="auth-link-form"><label className="field">Alamat email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@contoh.com"/></label><AnimatedButton className="button button-primary" disabled={busy}>{busy?'Mengirim...':'Kirim tautan baru'} <Send size={15}/></AnimatedButton></form>{error&&<div className="error-box">{error}</div>}{message&&<div className="success-box">{message}</div>}</section>
}
