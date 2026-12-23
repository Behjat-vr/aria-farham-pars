"use client"
import {useEffect,useState,useRef} from "react"
import {CheckCircle2,Clock3,CalendarDays,RefreshCw,Search,Phone,Inbox,ChevronRight,ChevronLeft} from 'lucide-react'
import {digits,labels} from '../booking'
import './panel.css'
type Row={code:string,slot:string,name:string,phone:string,car:string,service:string,acceptedAt:string|null,notes:string|null,status:string|null}
const old=['سرویس دوره‌ای','تعمیر موتور','برق و باتری','ترمز و جلوبندی','کولر و بخاری','دیاگ و عیب‌یابی']
const num=(v:string|number)=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d])
const add=(d:string,n:number)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10)
const title=(d:string)=>new Date(d+'T12:00Z').toLocaleDateString('fa-IR',{weekday:'long',month:'long',day:'numeric',timeZone:'Asia/Tehran'})
export default function Panel(){
 const [rows,set]=useState<Row[]>([]),[today,T]=useState(''),[day,D]=useState(''),[query,Q]=useState(''),[filter,F]=useState(''),[stamp,S]=useState(''),[error,E]=useState(''),[pending,P]=useState(''),[tick,R]=useState(0),[notice,N]=useState('')
 const seq=useRef(0)
 useEffect(()=>{
 async function refresh(){
 const id=++seq.current
 try{
 const res=await fetch('/api/admin?day='+day,{cache:'no-store'})
 if(id!==seq.current)return
 if(res.status===403){set([]);E('برای دسترسی، با حساب مدیر وارد شوید.');return}
 if(!res.ok)throw Error()
 const data=await res.json() as {today:string,rows:Row[]}
 if(id!==seq.current)return
 set(data.rows);T(data.today);E('');S(new Date().toLocaleTimeString('fa-IR',{timeZone:'Asia/Tehran'}))
 }catch{if(id===seq.current)E('فهرست به‌روز نشد. اتصال را بررسی کنید.')}
 }
 refresh()
 const timer=setInterval(()=>{if(!document.hidden)refresh()},10000)
 window.addEventListener('focus',refresh)
 return ()=>{seq.current++;clearInterval(timer);window.removeEventListener('focus',refresh)}
 },[day,tick])
 async function change(r:Row,status:string){
 P(r.code);N('')
 try{
 const res=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','X-Garage':'admin'},body:JSON.stringify({code:r.code,status,previous:r.status||'waiting'})})
 if(!res.ok)throw Error()
 set(list=>list.map(x=>x.code===r.code?{...x,status}:x))
 N(r.name+' · '+title(r.slot.slice(0,10))+' · وضعیت نوبت ساعت '+num(r.slot.slice(-5))+' به «'+labels[status]+'» تغییر کرد.')
 }catch{N('تغییر ثبت نشد. فهرست را بررسی و دوباره تلاش کنید.')}
 finally{P('');R(v=>v+1)}
 }
 const days=today?[0,1,2,3].map(n=>add(today,n)):[]
 const match=(r:Row)=>digits([r.name,r.code,r.phone,r.car,r.service].join(' ')).toLowerCase().includes(digits(query).toLowerCase())&&(!filter||(r.status||'waiting')===filter)
 const queue=rows.filter(r=>r.slot>=today)
 const list=rows.filter(r=>(day?r.slot.startsWith(day):r.slot>=today)&&match(r))
 function choose(d:string){D(d);N('');Q('');F('')}
 return <div className="mgr"><header><div className="wrap row"><a className="logo" href="/"><img src="/aria.webp" alt="آریا فرهام پارس"/></a><a className="track" href="/">صفحه رزرو <ChevronLeft size={17}/></a></div></header>
 <main className="wrap">
 <div className="row"><h2><CalendarDays/> مدیریت نوبت‌ها</h2><button className="sync" onClick={()=>R(v=>v+1)}><RefreshCw size={16}/>به‌روزرسانی</button></div>
 <p className="stamp">به‌روزرسانی خودکار هر ۱۰ ثانیه {stamp&&' · آخرین دریافت '+stamp}</p>
 {error&&<p role="alert">{error}</p>}
 {today&&<>
 <div className="summary" aria-label="خلاصه امروز تا سه روز آینده">
 {['waiting','confirmed'].map(k=><button key={k} className={k} aria-pressed={filter===k&&!day} onClick={()=>{choose('');F(filter===k&&!day?'':k)}}>
 {k==='waiting'?<Clock3/>:<CheckCircle2/>}<div>{labels[k]}<small>امروز تا سه روز آینده</small></div>
 <b>{num(queue.filter(r=>(r.status||'waiting')===k).length)}</b></button>)}</div>
 <div className="tabs">{['',...days].map((d,i)=><button key={d} aria-pressed={day===d} onClick={()=>choose(d)}><strong>{num(rows.filter(r=>d?r.slot.startsWith(d):r.slot>=today).length)}</strong>{i===0?'همه نوبت‌ها':i===1?'امروز':title(d)}</button>)}</div>
 <div className="tools"><label><Search size={19}/><input aria-label="جستجو" placeholder="نام، موبایل، خودرو یا کد پیگیری" value={query} onChange={e=>Q(e.target.value)}/></label>
 <select aria-label="فیلتر وضعیت" value={filter} onChange={e=>F(e.target.value)}><option value="">همه وضعیت‌ها</option>{Object.entries(labels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
 <div className="row period"><button aria-label="روز قبل" onClick={()=>choose(add(day||today,-1))}><ChevronRight/></button>{day?title(day):'امروز تا سه روز آینده'}<button disabled={day===days[3]} aria-label="روز بعد" onClick={()=>choose(add(day||today,1))}><ChevronLeft/></button></div>
 {notice&&<p role="status">{notice}</p>}
 {!list.length&&!error&&<div className="empty"><Inbox size={45}/>{filter||query?'نوبتی با این مشخصات پیدا نشد.':'برای این بازه نوبتی ثبت نشده است.'}</div>}
 {list.map((r,i)=><div key={r.code}>
 {!day&&list[i-1]?.slot.slice(0,10)!==r.slot.slice(0,10)&&<h3>{title(r.slot.slice(0,10))}</h3>}
 <article className={r.status||"waiting"}><time dir="ltr">{num(r.slot.slice(-5))}</time>
 <div><b>{r.name}</b><a href={'tel:'+r.phone} dir="ltr">{num(r.phone)}<Phone size={14}/></a></div>
 <div>{r.car}<small>{old[+r.service]||r.service}</small></div>
 <div className="decision">
 {(!r.status||r.status==='waiting')&&<button className="approve" disabled={!!pending} onClick={()=>change(r,'confirmed')} aria-label={'تأیید نوبت '+r.name}><CheckCircle2 size={18}/>{pending===r.code?'در حال ثبت…':'تأیید نوبت'}</button>}
 <select className={r.status||'waiting'} disabled={!!pending} aria-label={'وضعیت '+r.name} value={r.status||'waiting'} onChange={e=>change(r,e.target.value)}>{Object.entries(labels).filter(([v])=>r.status&&r.status!=='waiting'||['waiting','confirmed','missed'].includes(v)).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
 <details><summary>جزئیات نوبت</summary><p>{r.notes||'بدون توضیحات'}</p>کد پیگیری <bdi>{r.code}</bdi> · {r.acceptedAt?'شرایط تأیید شده است':'بدون سابقه تأیید شرایط'}</details>
 </article></div>)}</>}
 {!today&&!error&&<p>در حال دریافت نوبت‌ها…</p>}
 </main></div>
}
