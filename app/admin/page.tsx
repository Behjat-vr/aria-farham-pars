import {requireChatGPTUser} from "../chatgpt-auth"
import {env} from "cloudflare:workers"
import Panel from "./panel"
export const dynamic="force-dynamic"
export const metadata={title:"مدیریت نوبت‌ها | آریا فرهام پارس",robots:{index:false}}
export default async function Admin(){
 const user=await requireChatGPTUser('/admin')
 if(!user.email||user.email.trim().toLowerCase()!==env.GARAGE_ADMIN_EMAIL)return <main className="wrap">این بخش مخصوص مدیر مرکز است. <a href="/">بازگشت به سایت</a></main>
 return <Panel/>
}
