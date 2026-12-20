import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const token=Deno.env.get("TELEGRAM_BOT_TOKEN")||"", hookSecret=Deno.env.get("TELEGRAM_WEBHOOK_SECRET")||"";
const keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");const key=(keys.default&&Deno.env.get(keys.default))||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
const db=createClient(Deno.env.get("SUPABASE_URL")||"",key);
async function send(chat_id:number,text:string){if(!token)throw new Error("Missing bot token");await fetch("https://api.telegram.org/bot"+token+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id,text})});}
Deno.serve(async(req:Request)=>{
 if(req.method!=="POST")return new Response("Method not allowed",{status:405});
 if(!hookSecret||req.headers.get("X-Telegram-Bot-Api-Secret-Token")!==hookSecret)return new Response("Unauthorized",{status:401});
 try{
  const update=await req.json(),m=update.message;
  if(!m?.chat?.id||m.chat.type!=="private"||!m.from)return new Response("ok");
  const match=String(m.text||"").trim().match(/^\/start(?:\s+([a-f0-9]{48}))?/);
  if(!match?.[1]){await send(m.chat.id,"Чтобы войти в CRYPTOCHAIN, открой игру и нажми «Войти через Telegram», затем перейди по ссылке из игры.");return new Response("ok");}
  const code=match[1];
  const {data:c,error:ce}=await db.from("telegram_login_challenges").select("code").eq("code",code).gt("expires_at",new Date().toISOString()).is("consumed_at",null).maybeSingle();
  if(ce)throw ce;if(!c){await send(m.chat.id,"Ссылка устарела или уже использована. Вернись в игру и создай новую.");return new Response("ok");}
  const u=m.from,profile={telegram_user_id:u.id,telegram_username:u.username||null,first_name:[u.first_name,u.last_name].filter(Boolean).join(" ").slice(0,80)||"Игрок",last_seen_at:new Date().toISOString()};
  const {error:pe}=await db.from("game_players").upsert(profile,{onConflict:"telegram_user_id"});if(pe)throw pe;
  const {error:ue}=await db.from("telegram_login_challenges").update({telegram_user_id:u.id,telegram_username:profile.telegram_username,first_name:profile.first_name}).eq("code",code).is("consumed_at",null);if(ue)throw ue;
  await send(m.chat.id,"Telegram подтверждён. Вернись в CRYPTOCHAIN — вход завершится автоматически.");
  return new Response("ok");
 }catch(e){console.error(e);return new Response("Internal error",{status:500});}
});