import { NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

const emailOtpTypes:EmailOtpType[]=['signup','invite','magiclink','recovery','email_change','email'];

export async function GET(request:Request){
  const url=new URL(request.url);
  const incomingError=url.searchParams.get('error_code');
  if(incomingError){const destination=new URL('/login',url);destination.searchParams.set('error_code',incomingError==='otp_expired'?'otp_expired':'invalid_link');return NextResponse.redirect(destination);}
  const supabase=await createClient();
  if(!supabase)return NextResponse.redirect(new URL('/login?auth_error=not_configured',url));

  const code=url.searchParams.get('code');
  const tokenHash=url.searchParams.get('token_hash');
  const otpType=url.searchParams.get('type') as EmailOtpType|null;
  const result=code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash&&otpType&&emailOtpTypes.includes(otpType)
      ? await supabase.auth.verifyOtp({token_hash:tokenHash,type:otpType})
      : null;

  if(!result||result.error){
    const destination=new URL('/login',url);
    destination.searchParams.set('error','access_denied');
    destination.searchParams.set('error_code',result?.error?.code==='otp_expired'?'otp_expired':'invalid_link');
    return NextResponse.redirect(destination);
  }
  return NextResponse.redirect(new URL('/dashboard',url));
}
