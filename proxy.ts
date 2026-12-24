import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
export async function proxy(request: NextRequest) {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL; const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 const path=request.nextUrl.pathname; const protectedRoute=['/dashboard','/planner','/calculator','/savings','/history','/settings'].some(x=>path===x||path.startsWith(x+'/'));
 if(!url||!key){if(protectedRoute){const target=request.nextUrl.clone();target.pathname='/login';target.searchParams.set('error','supabase_not_configured');return NextResponse.redirect(target);}return NextResponse.next({request});}
 let response=NextResponse.next({request});
 const supabase=createServerClient(url,key,{cookies:{getAll:()=>request.cookies.getAll(),setAll(cookies){cookies.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});cookies.forEach(({name,value,options})=>response.cookies.set(name,value,options));}}});
 const {data:{user}}=await supabase.auth.getUser();
 if(protectedRoute&&!user){const target=request.nextUrl.clone();target.pathname='/login';target.searchParams.set('next',path);return NextResponse.redirect(target);}
 if(user&&(path==='/login'||path==='/register')){const target=request.nextUrl.clone();target.pathname='/dashboard';target.search='';return NextResponse.redirect(target);}
 return response;
}
export const config={matcher:['/dashboard/:path*','/planner/:path*','/calculator/:path*','/savings/:path*','/history/:path*','/settings/:path*','/login','/register']};
