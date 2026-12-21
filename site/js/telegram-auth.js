(() => {
  const API = "https://rctjqusofjulzvfarnpg.supabase.co/functions/v1/telegram-auth";
  const API_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjdGpxdXNvZmp1bHp2ZmFybnBnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3Nzc5NTgsImV4cCI6MjExMzM1Mzk1OH0.QVD_d15eEEWWUzU3Xvc1s7JYttlzfGSCX8fZsdWFuM6k";
  const STORAGE = "cryptochain_telegram_session_v1";
  const modal = document.getElementById("telegramModal");
  if (!modal) return;
  const $ = id => document.getElementById(id);
  let pollTimer = null, currentCode = null;
  async function call(data) {
    const response = await fetch(API, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Ошибка соединения");
    return result;
  }
  function status(text) { $("tgStatus").textContent = text || ""; }
  function stopPoll() { if (pollTimer) clearInterval(pollTimer); pollTimer = null; currentCode = null; }
  function showGuest() { $("tgGuest").hidden=false; $("tgUser").hidden=true; $("tgIntro").textContent="Войди через Telegram, чтобы создать игровой аккаунт."; }
  function showUser(player) {
    $("tgGuest").hidden=true; $("tgUser").hidden=false; $("tgIntro").textContent="Аккаунт подключён.";
    $("tgPlayerName").textContent="Игрок: "+(player.name||"Игрок")+(player.username?" · @"+player.username:"");
  }
  async function refresh() {
    const token=localStorage.getItem(STORAGE); if(!token){showGuest();return;}
    try { const r=await call({action:"me",token});showUser(r.player); }
    catch (_) { localStorage.removeItem(STORAGE);showGuest(); }
  }
  async function telegramAutoLogin() {
    const webApp = window.Telegram?.WebApp;
    if (!webApp?.initData) return false;
    webApp.ready();
    webApp.expand();
    status("Определяю Telegram-аккаунт…");
    try {
      const r = await call({action:"webapp",initData:webApp.initData});
      if (r.token) {
        localStorage.setItem(STORAGE,r.token);
        showUser(r.player);
        status("Аккаунт Telegram подключён автоматически.");
      }
      return true;
    } catch (e) {
      status("Не удалось определить аккаунт: "+e.message);
      return false;
    }
  }
  async function poll(code) {
    try {
      const r=await call({action:"poll",code}); if(r.pending)return;
      stopPoll();
      if(r.token){localStorage.setItem(STORAGE,r.token);showUser(r.player);$("tgOpen").hidden=true;status("Вход выполнен.");}
    } catch(e){stopPoll();status(e.message);$("tgOpen").hidden=true;}
  }
  document.querySelector('[data-tab="account"]')?.addEventListener("click",async()=>{modal.classList.add("open");status("");await refresh();});
  modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("open");});
  $("tgStart").addEventListener("click",async()=>{
    $("tgStart").disabled=true;status("Создаю ссылку для входа…");
    try {
      const r=await call({action:"start"});currentCode=r.code;$("tgOpen").href=r.bot_url;$("tgOpen").hidden=false;
      status("Открой бота и нажми START. Ссылка действует 10 минут.");
      pollTimer=setInterval(()=>{if(currentCode)poll(currentCode);},1800);
    } catch(e){status(e.message);}
    finally{$("tgStart").disabled=false;}
  });
  $("tgLogout").addEventListener("click",async()=>{
    stopPoll();const token=localStorage.getItem(STORAGE);localStorage.removeItem(STORAGE);
    if(token){try{await call({action:"logout",token});}catch(_){}}
    showGuest();status("Вы вышли из аккаунта.");
  });
  (async()=>{ await refresh(); await telegramAutoLogin(); })();
})();