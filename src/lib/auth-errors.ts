export function friendlyAuthError(message:string){
  const normalized=message.toLowerCase();
  if(normalized.includes('email rate limit exceeded')||normalized.includes('over_email_send_rate_limit')){
    return 'Batas kirim email Supabase untuk proyek ini sudah tercapai. Tunggu sampai batasnya pulih, atau konfigurasi SMTP khusus di Supabase Auth.';
  }
  if(normalized.includes('email address not authorized')){
    return 'SMTP bawaan Supabase hanya mengirim ke alamat anggota tim proyek. Konfigurasikan SMTP khusus untuk mengirim ke alamat lain.';
  }
  if(normalized.includes('invalid login credentials')) return 'Alamat email atau kata sandi tidak cocok.';
  if(normalized.includes('user already registered')) return 'Akun dengan alamat email ini sudah terdaftar. Coba masuk atau minta tautan konfirmasi baru.';
  return message;
}
