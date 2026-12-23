const cars=['سمند','پژو','پراید','تیبا','ساینا','کوئیک','سایر']
const faults=['مکانیکی','باطری‌سازی','جلوبندی','تنظیم موتور','سایر']
const terms='من می‌دانم که چون قطعات مصرفی اصل و شرکتی است، ضمانت ندارد و با علم به این موضوع نوبت می‌گیرم.'
const digits=(s)=>s.replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)%16)).trim()
const closed=new Set(('2026-12-23 2027-01-06 2027-01-24 2027-02-11 2027-02-28 2027-03-10 2027-03-11 2027-03-20 '+
'2027-03-21 2027-03-22 2027-03-23 2027-03-24 2027-04-01 2027-04-02 2027-04-03 2027-05-17 2027-05-25 2027-06-04 2027-06-05 2027-06-14 2027-06-15 2027-07-25 2027-08-02 2027-08-03 2027-08-11 2027-08-20 2027-11-02 2027-12-12 2027-12-26 2028-01-13 2028-02-11 2028-02-17 2028-02-27 2028-02-28 2028-03-19').split(' '))
function tehran(t=Date.now()){return new Date(t+12600000).toISOString().slice(0,16)}
function schedule(t=Date.now()){
 const now=tehran(t)
 return Array.from({length:4},(_,i)=>{
 const key=tehran(t+i*86400000).slice(0,10)
 const reason=closed.has(key)?'تعطیل رسمی':new Date(key).getUTCDay()===5?'جمعه':key>'2028-03-19'?'تقویم نامشخص':''
 const slots=[]
 if(!reason)for(let m=450;m<1020;m+=5){
 const slot=key+'T'+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 if(slot>now)slots.push(slot)
 }
 return {key,reason,slots}
 })
}

const $=id=>document.getElementById(id),view=$('view'),fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]),label=d=>new Date(d.slice(0,10)+'T12:00Z').toLocaleDateString('fa-IR',{weekday:'long',month:'long',day:'numeric',timeZone:'Asia/Tehran'})
let car=cars[0],fault='',note='',ok=false,rows=[],day='',hour='',slot=''
function frame(i,title,html){
 $('title').textContent=title;$('step').textContent=i?'مرحله '+fa(i)+' از ۳':'پیش‌نمایش'
 view.innerHTML=html
}
function jump(){ $('demo').scrollIntoView() }
function start(){
 frame(1,'مشخصات نمونه و خودرو','<p>مشخصات نمونه ثابت‌اند. فقط نوع خودرو را انتخاب کنید.</p><div class="fields"><label>نام و نام خانوادگی<input disabled value="مشتری نمونه"></label><label>موبایل<input disabled value="09xxxxxxxxx" dir="ltr"></label><label>کد ملی<input disabled value="xxxxxxxxxx"></label><label>خودرو<select id="car">'+cars.map(c=>'<option>'+c+'</option>').join('')+'</select></label></div><button class="primary" id="next">انتخاب عیب خودرو ←</button>')
 $('car').value=car;$('next').onclick=()=>{car=$('car').value;issues();jump()}
}
function issues(){
 frame(2,'نوع عیب خودرو','<div class="grid">'+faults.map((f,i)=>'<button data-i="'+i+'" aria-pressed="'+(fault===f)+'">'+f+'</button>').join('')+'</div><label>توضیحات نمونه<textarea maxlength="300" placeholder="اطلاعات شخصی وارد نکنید"></textarea></label><label class="consent"><input type="checkbox" id="ok">'+terms+'</label><div class="actions row"><button id="prev">بازگشت</button><button class="primary" id="next">مشاهده زمان‌ها</button></div>')
 let t=view.querySelector('textarea');t.value=note;t.oninput=()=>note=t.value
 const sync=()=>$('next').disabled=!fault||!ok
 $('ok').checked=ok;$('ok').onchange=e=>{ok=e.target.checked;sync()};sync()
 view.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{fault=faults[b.dataset.i];issues()})
 $('prev').onclick=start;$('next').onclick=()=>{times();jump()}
}
function times(){
 const days=schedule().map(d=>({...d,slots:d.slots.filter(s=>!rows.some(r=>r.slot===s))}))
 const d=days.find(x=>x.key===day&&x.slots.length)||days.find(x=>x.slots.length)
 day=d?.key||''
 const hours=[...new Set((d?.slots||[]).map(s=>s.slice(11,13)))]
 if(!hours.includes(hour))hour=hours[0]
 if(!d?.slots.includes(slot)||slot.slice(11,13)!==hour)slot=''
 frame(3,'انتخاب زمان نمونه','<p>به وقت تهران · زمان‌ها به تعمیرگاه متصل نیستند.</p><div class="dates">'+days.map(x=>'<button data-day="'+x.key+'" aria-pressed="'+(x.key===day)+'" '+(x.slots.length?'':'disabled')+'>'+label(x.key)+'<small>'+(x.reason||fa(x.slots.length)+' زمان نمونه')+'</small></button>').join('')+'</div>'+(d?'<label>بازهٔ ساعت<select id="hours">'+hours.map(h=>'<option value="'+h+'">'+fa(h)+' تا '+fa(+h+1)+'</option>').join('')+'</select></label><div class="hours">'+d.slots.filter(s=>s.slice(11,13)===hour).map(s=>'<button data-slot="'+s+'" aria-pressed="'+(s===slot)+'">'+fa(s.slice(-5))+'</button>').join('')+'</div>':'<p>زمانی در دسترس نیست.</p>')+'<div class="row actions"><button id="prev">بازگشت</button><button id="save" class="primary">ثبت آزمایشی</button></div>')
 if(d){$('hours').value=hour;$('hours').onchange=e=>{hour=e.target.value;times()}}
 view.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{day=b.dataset.day;hour='';times()})
 view.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{slot=b.dataset.slot;times()})
 $('prev').onclick=issues;$('save').disabled=!slot
 $('save').onclick=()=>{if(slot<=tehran()){times();return}rows.push({slot,car,fault,note,status:0});slot=note=fault='';ok=false;panel();jump()}
}
function panel(){
 frame(0,'پنل مدیریت آزمایشی','<strong>نوبت واقعی ثبت نمی‌شود. نمونه‌ها فقط در این صفحه هستند و با بارگذاری مجدد پاک می‌شوند.</strong><div id="rows"></div><button id="back" class="primary">بازگشت به فرم نمونه</button>')
 const info=document.createElement('p');info.textContent='در انتظار تأیید '+fa(rows.filter(r=>!r.status).length)+'   ·   تأیید شده '+fa(rows.filter(r=>r.status===1).length)
 $('rows').append(info)
 if(!rows.length)$('rows').textContent='هنوز نمونه‌ای اضافه نشده است.'
 rows.sort((a,b)=>a.slot.localeCompare(b.slot)).forEach(r=>{
 const c=document.createElement('div');c.className='card';c.innerHTML='<b></b><p></p><select aria-label="وضعیت"><option>در انتظار تأیید</option><option>تأیید شده</option><option>پذیرش‌شده</option><option>تمام‌شده</option><option>عدم مراجعه</option></select><button class="link">لغو نمونه</button>'
 c.querySelector('b').textContent=[label(r.slot),fa(r.slot.slice(-5)),r.car,r.fault].join(' · ')
 c.querySelector('p').textContent=r.note
 let sel=c.querySelector('select');sel.selectedIndex=r.status;sel.onchange=()=>{r.status=sel.selectedIndex;panel()}
 if(!r.status){const approve=document.createElement('button');approve.className='primary';approve.textContent='تأیید نوبت';approve.style.marginTop='12px';approve.onclick=()=>{r.status=1;panel()};sel.after(approve)}
 else if(r.status===1){sel.style.background='#d8fae8';sel.style.color='#075b41'}
 c.querySelector('button').onclick=()=>{rows=rows.filter(x=>x!==r);panel()};$('rows').append(c)})
 $('back').onclick=start
}
$('panel').onclick=()=>{panel();jump()};start()
