'use client';
import { AnimatedButton } from '@/components/animated-button';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plane, LayoutDashboard, Map, Calculator, Wallet, History, Settings, Plus, Menu, LogOut, Sparkles, X } from 'lucide-react';

const links = [
  { href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '/planner', label: 'Rencana liburan', icon: Map },
  { href: '/calculator', label: 'Kalkulator tabungan', icon: Calculator },
  { href: '/savings', label: 'Pelacak tabungan', icon: Wallet },
  { href: '/history', label: 'Riwayat transaksi', icon: History },
  { href: '/settings', label: 'Pengaturan', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    const sb = createClient();
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => {
      setName(data.user?.user_metadata?.full_name || data.user?.email?.split('@')[0] || 'Pengguna');
    });
  }, []);

  async function logout() {
    const sb = createClient();
    if (sb) await sb.auth.signOut();
    router.push('/login');
  }

  const sidebar = <>
    <div className="brand"><span className="brand-icon"><Plane size={19}/></span><span>travelfund<span className="brand-dot">.</span></span><AnimatedButton className="mobile-close" onClick={() => setOpen(false)} aria-label="Tutup menu"><X size={19}/></AnimatedButton></div>
    <div className="workspace"><div className="avatar">{name ? name.slice(0, 1).toUpperCase() : 'T'}</div><div><b>{name || 'Ruang pribadi'}</b><small>Akun pribadi</small></div><span className="online-dot"/></div>
    <div className="nav-label">MENU</div>
    <nav>{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${path === href || (href === '/planner' && path.startsWith('/planner')) ? 'active' : ''}`}><Icon size={18}/>{label}</Link>)}</nav>
    <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={17}/></div><b>Wujudkan liburan berikutnya</b><p>Sisihkan sedikit demi sedikit untuk perjalanan impian Anda.</p><Link href="/planner/new" className="upgrade-link">Rencanakan liburan <span>{'\u2192'}</span></Link></div><AnimatedButton onClick={logout} className="nav-link logout"><LogOut size={18}/>Keluar</AnimatedButton></div>
  </>;

  return <div className="app-layout">
    <aside className="sidebar">{sidebar}</aside>
    {open && <div className="scrim" onClick={() => setOpen(false)}><aside className="sidebar mobile-sidebar" onClick={e => e.stopPropagation()}>{sidebar}</aside></div>}
    <main className="main-area"><header className="topbar"><AnimatedButton className="mobile-menu" onClick={() => setOpen(true)} aria-label="Buka menu"><Menu size={20}/></AnimatedButton><div className="breadcrumb">Ruang Anda <span>/</span> <b>{links.find(x => path.startsWith(x.href))?.label || 'Ringkasan'}</b></div><div className="topbar-actions"><span className="today-label">{new Intl.DateTimeFormat('id-ID', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span><Link href="/planner/new" className="button button-primary button-small"><Plus size={16}/> Rencana baru</Link><div className="avatar avatar-small" aria-label="Profil">{name ? name.slice(0, 1).toUpperCase() : 'T'}</div></div></header><div className="page-content">{children}</div></main>
  </div>;
}
