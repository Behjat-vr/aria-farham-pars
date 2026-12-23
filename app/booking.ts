export const cars=['سمند','پژو','پراید','تیبا','ساینا','کوئیک','سایر']
export const faults=['مکانیکی','باطری‌سازی','جلوبندی','تنظیم موتور','سایر']
export const terms='من می‌دانم که چون قطعات مصرفی اصل و شرکتی است، ضمانت ندارد و با علم به این موضوع نوبت می‌گیرم.'
export const digits=(s:string)=>s.replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)%16)).trim()
export type Day={key:string,reason:string,slots:string[]}
const closed=new Set(('2026-12-23 2027-01-06 2027-01-24 2027-02-11 2027-02-28 2027-03-10 2027-03-11 2027-03-20 '+
'2027-03-21 2027-03-22 2027-03-23 2027-03-24 2027-04-01 2027-04-02 2027-04-03 2027-05-17 2027-05-25 2027-06-04 2027-06-05 2027-06-14 2027-06-15 2027-07-25 2027-08-02 2027-08-03 2027-08-11 2027-08-20 2027-11-02 2027-12-12 2027-12-26 2028-01-13 2028-02-11 2028-02-17 2028-02-27 2028-02-28 2028-03-19').split(' '))
export function tehran(t=Date.now()){return new Date(t+12600000).toISOString().slice(0,16)}
export function schedule(t=Date.now()):Day[]{
 const now=tehran(t)
 return Array.from({length:4},(_,i)=>{
 const key=tehran(t+i*86400000).slice(0,10)
 const reason=closed.has(key)?'تعطیل رسمی':new Date(key).getUTCDay()===5?'جمعه':key>'2028-03-19'?'تقویم نامشخص':''
 const slots:string[]=[]
 if(!reason)for(let m=450;m<1020;m+=5){
 const slot=key+'T'+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 if(slot>now)slots.push(slot)
 }
 return {key,reason,slots}
 })
}

export const labels:Record<string,string>={waiting:'در انتظار تأیید',confirmed:'تأیید شده',arrived:'پذیرش‌شده',done:'تمام‌شده',missed:'عدم مراجعه'}
