import {env} from "cloudflare:workers"
import {and,eq,gte,lt,isNull,or} from "drizzle-orm"
import {getDb} from "../../../db"
import {bookings as b} from "../../../db/schema"
import {tehran,labels} from "../../booking"

const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}})
function allowed(req:Request){
 const email=req.headers.get("oai-authenticated-user-email")?.trim().toLowerCase()
 return !!req.headers.get("oai-authenticated-user-id")&&!!email&&email===env.GARAGE_ADMIN_EMAIL
}
export async function GET(req:Request){
 if(!allowed(req))return reply({},403)
 const today=tehran().slice(0,10)
 const day=new URL(req.url).searchParams.get("day")||today
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day)))return reply({},400)
 const start=day<today?day:today
 const end=tehran(Date.now()+3*86400000).slice(0,10)
 const range=(from:string,to:string)=>and(gte(b.slot,from),lt(b.slot,to+'Z'))
 const rows=await getDb().select({slot:b.slot,name:b.name,car:b.car,phone:b.phone,service:b.service,notes:b.notes,acceptedAt:b.acceptedAt,status:b.status,code:b.code}).from(b).where(day<today?or(range(start,start),range(today,end)):range(today,end)).orderBy(b.slot)
 return reply({today,rows})
}
export async function POST(req:Request){
 if(!allowed(req)||!req.headers.get("content-type")?.startsWith("application/json")||req.headers.get('x-garage')!=='admin')return reply({},403)
 const {code,status,previous}=(await req.json().catch(()=>null)||{}) as Record<string,string>
 if(typeof code!=='string'||typeof status!=='string'||!Object.hasOwn(labels,status)||typeof previous!=='string'||!Object.hasOwn(labels,previous)||(previous==='waiting'&&status!=='confirmed'&&status!=='missed'))return reply({},400)
 const updated=await getDb().update(b).set({status}).where(and(eq(b.code,code),previous==='waiting'?or(isNull(b.status),eq(b.status,previous)):eq(b.status,previous))).returning({code:b.code})
 return updated.length?reply({ok:true}):reply({},409)
}
