export const rupiah = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Math.max(0, Math.round(amount || 0)));
const localISO = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const todayISO = () => localISO(new Date());
export function daysUntil(date: string) { const [y,m,d]=date.split('-').map(Number);const [ty,tm,td]=todayISO().split('-').map(Number);return Math.max(0,Math.ceil((Date.UTC(y,m-1,d)-Date.UTC(ty,tm-1,td))/86400000)); }
export function periodsUntilFrequency(date:string,frequency:'daily'|'weekly'|'monthly') {
 const days=daysUntil(date);
 if(frequency==='daily')return days;
 if(frequency==='weekly')return Math.floor(days/7);
 if(days===0)return 0;
 const [year,month,day]=date.split('-').map(Number);
 const target=new Date(year,month-1,day);
 const start=new Date();
 let periods=0;
 while(periods<1200){
  const next=new Date(start.getFullYear(),start.getMonth()+periods+1,1);
  next.setDate(Math.min(start.getDate(),new Date(next.getFullYear(),next.getMonth()+1,0).getDate()));
  if(next>target)break;
  periods++;
 }
 return periods;
}
export function estimateDate(target: number, saved: number, perDay: number) { if (saved >= target) return todayISO(); if (perDay <= 0) return ''; const d = new Date(); d.setDate(d.getDate() + Math.ceil((target - saved) / perDay)); return localISO(d); }
export function daysInCalendarMonths(months:number) { const now=new Date();const day=now.getDate();const end=new Date(now.getFullYear(),now.getMonth()+months,1);end.setDate(Math.min(day,new Date(end.getFullYear(),end.getMonth()+1,0).getDate()));const startDay=Date.UTC(now.getFullYear(),now.getMonth(),day);const endDay=Date.UTC(end.getFullYear(),end.getMonth(),end.getDate());return Math.round((endDay-startDay)/86400000); }
export function estimateDateForFrequency(target:number,saved:number,amount:number,frequency:'daily'|'weekly'|'monthly') { if(saved>=target)return todayISO();if(amount<=0)return '';const periods=Math.ceil((target-saved)/amount);const due=new Date();if(frequency==='daily')due.setDate(due.getDate()+periods);else if(frequency==='weekly')due.setDate(due.getDate()+periods*7);else{const day=due.getDate();const month=new Date(due.getFullYear(),due.getMonth()+periods,1);month.setDate(Math.min(day,new Date(month.getFullYear(),month.getMonth()+1,0).getDate()));return localISO(month)}return localISO(due); }
