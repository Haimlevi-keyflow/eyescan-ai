let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e});
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))}
document.addEventListener("DOMContentLoaded",()=>{
  const sheet=document.getElementById("installSheet");
  const openBtn=document.getElementById("installBtn"), closeBtn=document.getElementById("installClose");
  sheet.hidden=true;
  const openSheet=()=>{sheet.hidden=false;closeBtn.focus()};
  const closeSheet=()=>{sheet.hidden=true;openBtn.focus()};
  openBtn.onclick=openSheet;
  closeBtn.onclick=closeSheet;
  sheet.addEventListener("click",e=>{if(e.target===sheet)closeSheet()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!sheet.hidden)closeSheet()});
  document.getElementById("installNow").onclick=async()=>{
    if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;closeSheet()}
  };
});
