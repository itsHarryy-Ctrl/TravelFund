import { redirect } from 'next/navigation';

export default async function Home({searchParams}:{searchParams:Promise<{error_code?:string}>}){
  const query=await searchParams;
  if(query.error_code)redirect(`/login?error_code=${encodeURIComponent(query.error_code)}`);
  redirect('/dashboard');
}
