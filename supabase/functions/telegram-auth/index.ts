import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin":"https://mrrdanya1.github.io", "Access-Control-Allow-Headers":"content-type, apikey", "Access-Control-Allow-Methods":"POST, OPTIONS", "Content-Type":"application/json" };
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:cors});
const randomHex=(n=24)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,"0")).join("");
async function sha256(v:string){const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v));return [...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,"0")).join("");}
const keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}"); const key=(keys.default&&Deno.env.get(keys.default))||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
const db=createClient(Deno.env.get("SUPABASE_URL")||"",key);
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 try{
  const b=await req.json();
  if(b.action==="start"){
   const code=randomHex(24); const {error}=await db.from("telegram_login_challenges").insert({code}); if(error)throw error;
   const username=(Deno.env.get("TELEGRAM_BOT_USERNAME")||"").replace(/^@/,"");
   if(!username)return reply({error:"Telegram-бот ещё не настроен"},503);
   return reply({ok:true,code,bot_url:"https://t.me/"+username+"?start="+code,expires_in:600});
  }
  if(b.action==="poll"&&typeof b.code==="string"&&/^[a-f0-9]{48}$/.test(b.code)){
   const {data:c,error}=await db.from("telegram_login_challenges").select("telegram_user_id,expires_at,consumed_at").eq("code",b.code).gt("expires_at",new Date().toISOString()).maybeSingle();
   if(error)throw error; if(!c)return reply({error:"Код истёк. Начни вход заново."},410); if(c.consumed_at)return reply({error:"Код уже использован."},409); if(!c.telegram_user_id)return reply({pending:true});
   const {data:claimed,error:ce}=await db.from("telegram_login_challenges").update({consumed_at:new Date().toISOString()}).eq("code",b.code).is("consumed_at",null).select("telegram_user_id").maybeSingle();
   if(ce)throw ce;if(!claimed)return reply({error:"Код уже использован."},409);
   const {data:p,error:pe}=await db.from("game_players").select("id,telegram_username,first_name").eq("telegram_user_id",claimed.telegram_user_id).single();if(pe)throw pe;
   const token=randomHex(32);const {error:se}=await db.from("game_sessions").insert({token_hash:await sha256(token),player_id:p.id,expires_at:new Date(Date.now()+30*86400000).toISOString()});if(se)throw se;
   return reply({ok:true,token,player:{name:p.first_name,username:p.telegram_username}});
  }
  if((b.action==="me"||b.action==="logout")&&typeof b.token==="string"&&b.token.length>=64){
   const hash=await sha256(b.token);
   if(b.action==="logout"){const {error}=await db.from("game_sessions").delete().eq("token_hash",hash);if(error)throw error;return reply({ok:true});}
   const {data:s,error}=await db.from("game_sessions").select("expires_at,game_players(first_name,telegram_username)").eq("token_hash",hash).gt("expires_at",new Date().toISOString()).maybeSingle();
   if(error)throw error;if(!s)return reply({error:"Сессия истекла"},401);
   return reply({ok:true,player:{name:s.game_players.first_name,username:s.game_players.telegram_username}});
  }
  return reply({error:"Invalid request"},400);
 }catch(e){console.error(e);return reply({error:"Server error"},500);}
});