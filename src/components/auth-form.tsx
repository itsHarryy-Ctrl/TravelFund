'use client';
import { AnimatedButton } from '@/components/animated-button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { friendlyAuthError } from '@/lib/auth-errors';
import { AuthLinkFeedback } from '@/components/auth-link-feedback';
import { ArrowLeft, ArrowRight, Plane, Sparkles } from 'lucide-react';

export function AuthForm({mode}:{mode:'login'|'register'}) {
  const router=useRouter();
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [name,setName]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const sb=createClient();
  const register=mode==='register';

  async function submit(e:React.FormEvent) {
    e.preventDefault();setError('');
    if(!sb){setError('Supabase belum dikonfigurasi. Tambahkan URL proyek dan publishable key ke .env.local untuk mengaktifkan akun.');return;}
    setBusy(true);
    const result=register
      ? await sb.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:`${window.location.origin}/auth/callback`}})
      : await sb.auth.signInWithPassword({email,password});
    setBusy(false);
    if(result.error){setError(friendlyAuthError(result.error.message));return;}
    if(register&&!result.data.session){setError('Periksa email Anda untuk mengonfirmasi akun, lalu masuk kembali.');return;}
    router.push('/dashboard');router.refresh();
  }

  return <div className="auth-page">
    <div className="auth-left">
      <Link className="auth-brand" href="/"><span className="brand-icon"><Plane size={19}/></span>travelfund<span className="brand-dot">.</span></Link>
      <div className="auth-pitch"><span className="eyebrow light-eyebrow">SELANGKAH LEBIH DEKAT KE TUJUAN</span><h1>Liburan impian<br/>dimulai dari rencana.</h1><p>Tentukan tujuan, susun anggaran, lalu menabung dengan cara yang sesuai untuk Anda.</p><div className="auth-quote"><div className="quote-mark">{'\u201C'}</div><p>Perjalanan jauh dimulai dari satu langkah kecil.</p><small>Rencanakan sedikit demi sedikit.</small></div></div>
      <small className="auth-foot">Wujudkan perjalanan yang selalu Anda impikan.</small>
    </div>
    <div className="auth-right"><Link className="back-home" href="/"><ArrowLeft size={15}/> Kembali ke dashboard</Link>
      <div className="auth-card"><div className="auth-mobile-brand"><span className="brand-icon"><Plane size={19}/></span>travelfund<span className="brand-dot">.</span></div>
        {!register&&<AuthLinkFeedback/>}
        <div className="auth-heading"><span className="auth-spark"><Sparkles size={17}/></span><h2>{register?'Buat akun':'Selamat datang kembali'}</h2><p>{register?'Mulai rencanakan perjalanan yang sudah lama Anda impikan.':'Masuk untuk melanjutkan rencana dan tabungan liburan Anda.'}</p></div>
        <form onSubmit={submit} className="auth-form">
          {register&&<label className="field">Nama lengkap<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="Nama Anda"/></label>}
          <label className="field">Alamat email<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@contoh.com"/></label>
          <label className="field">Kata sandi<input type="password" required minLength={8} autoComplete={register?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimal 8 karakter"/></label>
          {error&&<div className="error-box">{error}</div>}
          <AnimatedButton disabled={busy} className="button button-primary full-button">{busy?'Mohon tunggu\u2026':register?'Buat akun':'Masuk'} {!busy&&<ArrowRight size={16}/>}</AnimatedButton>
        </form>
        <div className="auth-switch">{register?'Sudah punya akun?':'Belum punya akun TravelFund?'} <Link href={register?'/login':'/register'}>{register?'Masuk':'Buat akun'}</Link></div>
        <div className="auth-safe"><span/> Tabungan Anda bersifat pribadi dan aman</div>
      </div>
    </div>
  </div>;
}
