let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e});
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))}
document.addEventListener("DOMContentLoaded",()=>{
  const sheet=document.getElementById("installSheet");
  const openBtn=document.getElementById("installBtn"), closeBtn=document.getElementById("installClose");
  const status=document.getElementById("installStatus");
  const standalone=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
  if(standalone)openBtn.hidden=true; // already installed: do not offer install again
  window.addEventListener("appinstalled",()=>{openBtn.hidden=true;deferredPrompt=null;sheet.hidden=true});
  sheet.hidden=true;
  const openSheet=()=>{sheet.hidden=false;closeBtn.focus()};
  const closeSheet=()=>{sheet.hidden=true;openBtn.focus()};
  openBtn.onclick=openSheet;
  closeBtn.onclick=closeSheet;
  sheet.addEventListener("click",e=>{if(e.target===sheet)closeSheet()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!sheet.hidden)closeSheet()});
  document.getElementById("installNow").onclick=async()=>{
    if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;closeSheet();return;}
    // iOS / unsupported / already-dismissed: give honest manual instructions instead of a dead button.
    const he=document.documentElement.lang!=="en";
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    if(status)status.textContent=ios
      ?(he?"באייפון ההתקנה ידנית: Safari ← שיתוף ⬆️ ← הוספה למסך הבית.":"On iPhone install is manual: Safari → Share ⬆️ → Add to Home Screen.")
      :(he?"הדפדפן לא הציע התקנה אוטומטית כרגע. נסו תפריט הדפדפן ← התקנת אפליקציה / הוספה למסך הבית.":"The browser did not offer automatic install right now. Try the browser menu → Install app / Add to Home Screen.");
  };
});
