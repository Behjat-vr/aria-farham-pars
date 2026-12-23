"use client"
import {useState,useRef} from "react"
import {CalendarDays,ArrowLeft,Clock3,Search,Check,X,Settings,CarFront,BatteryCharging,Gauge,Ellipsis,Menu} from "lucide-react"
import {labels,cars,faults,terms,digits as en,type Day} from "./booking"
const services=["سرویس دوره‌ای","تعمیر موتور","برق و باتری","ترمز و جلوبندی","کولر و بخاری","دیاگ و عیب‌یابی"]
const icons=[Settings,BatteryCharging,CarFront,Gauge,Ellipsis]
const fa=(s:string)=>s.replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[+d])
const date=(v:string)=>new Date(v.slice(0,10)+'T12:00:00Z').toLocaleDateString('fa-IR',{weekday:'long',month:'long',day:'numeric',timeZone:'Asia/Tehran'})
export default function Page(){
const [service,S]=useState(''),[mode,M]=useState(''),[days,A]=useState<Day[]>([]),[day,D]=useState(''),[slot,H]=useState(''),[busy,B]=useState(false),[error,E]=useState(''),[record,R]=useState<Record<string,string>>({}),[menu,U]=useState(false)
const [step,F]=useState(0),[name,N]=useState(''),[phone,P]=useState(''),[nid,I]=useState(''),[car,C]=useState(''),[notes,L]=useState(''),[accepted,K]=useState(false),[hour,J]=useState('')
const modal=useRef<HTMLDialogElement>(null)
const active=days.find(d=>d.key===day)
function open(m:string){U(false);E('');M(m);modal.current?.showModal()}
function go(s:number){F(s);E('');requestAnimationFrame(()=>document.getElementById('services')?.scrollIntoView())}
function choose(d?:Day){D(d?.key||'');J(d?.slots[0]?.slice(11,13)||'');H('')}
async function times(msg=''){
 if(!accepted||!service)return
 go(2);B(true);A([]);H('')
 try{const r=await fetch('/api/book',{cache:'no-store'});if(!r.ok)throw Error()
 const list:Day[]=await r.json();A(list);choose(list.find(d=>d.key===day&&d.slots.length)||list.find(d=>d.slots.length));E(msg)}
 catch{E('ارتباط با مرکز برقرار نشد. زمان‌ها را به‌روزرسانی کنید.')}finally{B(false)}
}
async function send(action:string,f?:FormData){
 B(true);E('')
 try{
 const body=action==='book'?{action,slot,service,name:name.trim(),car,phone:en(phone),nationalId:en(nid),notes:notes.trim(),accepted}:action==='cancel'?{action,phone:record.phone,code:record.code}:{action,phone:en(String(f?.get('phone'))),code:en(String(f?.get('code'))).toUpperCase()}
 const data=await (await fetch('/api/book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})).json() as {error:string,expired?:boolean}|{cancelled:true}|Record<string,string>
 if("expired" in data&&data.expired)await times(data.error)
 else if("error" in data)E(data.error)
 else if("cancelled" in data){open("cancelled")}else{R(data);if(action==='book'){F(0);N('');I('');C('');P('');K(false);L('');S('');H('');A([])}
 open(action==='book'?'success':'found')}
 }catch{E('ارتباط با مرکز برقرار نشد. دوباره تلاش کنید.')}finally{B(false)}
}
const titles:Record<string,string>={time:'انتخاب زمان پذیرش',book:'مشخصات مراجعه‌کننده',track:'پیگیری نوبت',found:'اطلاعات نوبت',success:'درخواست نوبت ثبت شد',cancel:'نوبت لغو شود؟',cancelled:'نوبت شما لغو شد',help:'راهنمای رزرو',info:'ساعات کاری مرکز'}
return <>
<header id="home"><div className="wrap row"><a className="logo" href="#home"><img src="/aria.webp" alt="گروه فنی آریا فرهام پارس"/></a>
<nav className={menu?'show':''} onClick={()=>U(false)}><a href="#home">خانه</a><a href="#services">رزرو نوبت</a><button disabled={busy} onClick={()=>open('help')}>راهنمای رزرو</button><button disabled={busy} onClick={()=>open('info')}>ساعات کاری</button></nav>
<button disabled={busy} className="track" onClick={()=>open('track')}><Search size={18}/>پیگیری نوبت</button><button className="mobile" aria-label="منو" onClick={()=>U(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
<section><div className="wrap"><div className="eyebrow">گروه فنی آریا فرهام پارس</div>
<h1>نوبت تعمیر خودرو<span>،</span><br/><span>بدون معطلی</span></h1>
<p>از امروز تا سه روز آینده، زمان پذیرش خودرو را انتخاب کنید.</p>
<a className="primary" href="#services"><CalendarDays size={21}/>رزرو نوبت آنلاین<ArrowLeft size={20}/></a>
</div></section>
<main id="services" className="wrap">
<div className="row heading"><h2>{['مشخصات شما و خودرو','نوع عیب خودرو','زمان پذیرش'][step]}</h2><small>مرحله {fa(String(step+1))} از ۳ {[0,1,2].map(n=>n<=step?<b key={n}/>:<em key={n}/>)}</small></div>
{step===0&&<form onSubmit={e=>{e.preventDefault();if(name.trim().length<2||!/^09\d{9}$/.test(en(phone))||!/^\d{10}$/.test(en(nid)))return E('نام، موبایل ۱۱ رقمی و کد ملی ۱۰ رقمی را بررسی کنید.');go(1)}}>
<div className="fields">
<label>نام و نام خانوادگی<input autoComplete="name" required maxLength={80} value={name} onChange={e=>N(e.target.value)} placeholder="نام کامل شما"/></label>
<label>شماره موبایل<input required type="tel" dir="ltr" autoComplete="tel" maxLength={11} value={phone} onChange={e=>P(e.target.value)} placeholder="09xxxxxxxxx"/></label>
<label>کد ملی<input required inputMode="numeric" autoComplete="off" dir="ltr" maxLength={10} value={nid} onChange={e=>I(e.target.value)} placeholder="۱۰ رقم"/></label>
<label>نوع خودرو<select required value={car} onChange={e=>C(e.target.value)}><option value="" disabled>انتخاب کنید</option>{cars.map(v=><option key={v}>{v}</option>)}</select></label>
</div>
<div className="row bottom"><div><Clock3 size={20}/>شنبه تا پنجشنبه، ۷:۳۰ تا ۱۷ به‌جز تعطیلات رسمی</div><button className="primary">ادامه و انتخاب عیب <ArrowLeft size={20}/></button></div></form>}
{step===1&&<>
<div className="grid">{faults.map((v,i)=>{const Icon=icons[i];return <button key={v} aria-pressed={v===service} onClick={()=>S(v)}><u>{v===service&&<Check size={13}/>}</u><Icon size={34}/>{v}</button>})}</div>
<label>توضیحات (اختیاری)<textarea rows={3} maxLength={800} value={notes} onChange={e=>L(e.target.value)} placeholder="مشکل خودرو را توضیح دهید…"/></label>
<label className="consent"><input type="checkbox" checked={accepted} onChange={e=>K(e.target.checked)}/>{terms}</label>
<div className="row actions"><button onClick={()=>go(0)}>بازگشت به مشخصات</button><button className="primary" disabled={!accepted||!service} onClick={()=>times()}>انتخاب تاریخ و ساعت <ArrowLeft size={18}/></button></div></>}
{step===2&&<>
<p>{car} · {service} · زمان‌ها به وقت تهران</p>
{busy&&!days.length?'در حال دریافت زمان‌ها…':<>
<div className="dates">{days.map((d,i)=><button disabled={busy||!d.slots.length} key={d.key} aria-pressed={d.key===day} onClick={()=>choose(d)}>{i===0?'امروز، ':''}{date(d.key)}<small>{d.reason||(!d.slots.length?'بدون زمان آزاد':fa(String(d.slots.length))+' نوبت آزاد')}</small></button>)}</div>
{active?.slots.length?<><label>ساعت مراجعه<select disabled={busy} value={hour} onChange={e=>{J(e.target.value);H('')}}>{Array.from(new Set(active.slots.map(v=>v.slice(11,13)))).map(h=><option key={h} value={h}>{fa(h)} تا {fa(String(+h+1).padStart(2,'0'))}</option>)}</select></label>
<div className="hours">{active.slots.filter(v=>v.slice(11,13)===hour).map(v=><button disabled={busy} key={v} aria-pressed={slot===v} onClick={()=>H(v)}>{fa(v.slice(-5))}</button>)}</div></>:<p>در این بازه نوبت آزادی پیدا نشد.</p>}
<button className="refresh" disabled={busy} onClick={()=>times()}>به‌روزرسانی زمان‌ها</button>
{slot&&<p>{name} · {car} · {service} · {date(slot)}، ساعت {fa(slot.slice(-5))}</p>}</>}
<div className="row actions"><button disabled={busy} onClick={()=>go(1)}>بازگشت به نوع عیب</button><button className="primary" disabled={busy||!slot||!accepted} onClick={()=>send('book')}>{busy?'لطفاً صبر کنید…':'ارسال درخواست نوبت'}</button></div></>}
{!mode&&error&&<p role="alert">{error}</p>}
</main>
<dialog ref={modal} onClose={()=>{M('');E('')}} onCancel={e=>{if(busy)e.preventDefault()}}>
<div className="row title"><h2>{titles[mode]}</h2><button disabled={busy} aria-label="بستن" onClick={()=>modal.current?.close()}><X/></button></div>
{mode==='track'&&<form onSubmit={e=>{e.preventDefault();send('track',new FormData(e.currentTarget))}}>
<label>شماره موبایل<input type="tel" dir="ltr" name="phone" required maxLength={11} placeholder="09xxxxxxxxx"/></label>
<label>کد پیگیری<input name="code" dir="ltr" required maxLength={12}/></label>
<button className="primary" disabled={busy}>مشاهده نوبت</button></form>}
{['success','found','cancel'].includes(mode)&&<><p>{record.name} · {record.car}<br/>{services[+record.service]||record.service}<br/>{date(record.slot)}، ساعت {fa(record.slot.slice(-5))}</p>
<div role="status" style={{padding:12,borderRadius:10,marginBottom:12,background:record.status==='confirmed'?'#d8fae8':'#eff4fa'}}>
<b>وضعیت نوبت · {labels[record.status||'waiting']}</b>
{(!record.status||record.status==='waiting')&&<div>زمان برای شما نگه داشته شده است. پیش از مراجعه، تأیید مدیر را از بخش «پیگیری نوبت» بررسی کنید.</div>}
{record.status==='confirmed'&&<div>مدیر مرکز نوبت شما را تأیید کرده است.</div>}</div>
<strong>کد پیگیری <bdi>{record.code}</bdi></strong>
{mode==='success'&&<p>برای پیگیری یا لغو، این کد را نگه دارید.</p>}
{mode==='cancel'?<button className="primary" disabled={busy} onClick={()=>send('cancel')}>تأیید لغو نوبت</button>:<button className="link" onClick={()=>open('cancel')}>لغو نوبت</button>}</>}
{mode==='help'&&<p>۱. مشخصات خود و خودرو را وارد کنید.<br/>۲. نوع عیب را انتخاب و شرایط را تأیید کنید.<br/>۳. از امروز تا سه روز آینده یک نوبت آزاد انتخاب و ثبت کنید و کد پیگیری را نگه دارید. برای مشاهده تأیید مدیر یا لغو پیش از مراجعه، از قسمت «پیگیری نوبت» استفاده کنید.</p>}
{mode==='info'&&<p>پذیرش از شنبه تا پنجشنبه، ۷:۳۰ تا ۱۷ با فاصلهٔ ۵ دقیقه به وقت تهران است. جمعه‌ها و تعطیلات رسمی مرکز تعطیل است. ساعت رزرو، زمان پذیرش خودرو است.</p>}
{error&&<p role="alert">{error}</p>}
</dialog></>}
