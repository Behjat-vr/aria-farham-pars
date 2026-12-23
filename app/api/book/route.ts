import {getDb} from "../../../db"
import {bookings as b} from "../../../db/schema"
import {and,eq,gte,lt} from "drizzle-orm"
import {cars,faults,schedule,tehran,terms} from "../../booking"
const reply=(data:unknown)=>Response.json(data,{headers:{'Cache-Control':'private, no-store'}})
export async function GET(){
 const days=schedule()
 const taken=await getDb().select({slot:b.slot}).from(b).where(and(gte(b.slot,days[0].key),lt(b.slot,days[3].key+'Z')))
 const unavailable=new Set(taken.map(v=>v.slot))
 return reply(days.map(d=>({...d,slots:d.slots.filter(s=>!unavailable.has(s))})))
}
const receipt={name:b.name,car:b.car,slot:b.slot,service:b.service,code:b.code,phone:b.phone,status:b.status}
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.includes('application/json'))return reply({error:'درخواست نامعتبر'})
 const {action,phone,code,slot,name,car,service,nationalId,notes,accepted}=(await req.json().catch(()=>null)||{}) as {action:string,phone:string,code:string,slot:string,name:string,car:string,service:string,nationalId:string,notes:string,accepted:boolean}
 const db=getDb()
 if(typeof phone!=='string'||!/^09\d{9}$/.test(phone))return reply({error:'شماره موبایل را درست وارد کنید.'})
 if(action==='book'){
 if(accepted!==true)return reply({error:'تأیید شرایط الزامی است.'})
 if(typeof nationalId!=='string'||!/^\d{10}$/.test(nationalId)||!cars.includes(car)||!faults.includes(service)||typeof notes!=='string'||notes.length>800||typeof name!=='string'||name.trim().length<2||name.length>80)return reply({error:'مشخصات را بررسی کنید.'})
 if(!schedule().some(d=>d.slots.includes(slot)))return reply({expired:true,error:'زمان انتخابی در دسترس نیست. ساعت دیگری انتخاب کنید.'})
 const entry={status:"waiting",phone,slot,name,car,service,nationalId,notes,acceptedAt:new Date().toISOString(),termsText:terms,code:crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase()}
 const saved=await db.insert(b).values(entry).onConflictDoNothing().returning(receipt)
 return reply(saved[0]||{expired:true,error:'این ساعت رزرو شد. ساعت دیگری انتخاب کنید.'})
 }
 if(typeof code!=='string'||!/^[A-F0-9]{12}$/.test(code))return reply({error:'کد پیگیری ۱۲ کاراکتری را وارد کنید.'})
 const where=and(eq(b.phone,phone),eq(b.code,code))
 const row=(await db.select(receipt).from(b).where(where))[0]
 if(!row)return reply({error:'نوبتی با این مشخصات پیدا نشد.'})
 if(action==='cancel'){
 if(row.slot<=tehran())return reply({error:'زمان لغو نوبت گذشته است.'})
 await db.delete(b).where(where)
 return reply({cancelled:true})
 }
 return reply(row)
}
