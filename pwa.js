let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e});
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))}
document.addEventListener("DOMContentLoaded",()=>{
  const sheet=document.getElementById("installSheet");
  document.getElementById("installBtn").onclick=()=>{sheet.hidden=false};
  document.getElementById("installClose").onclick=()=>{sheet.hidden=true};
  sheet.addEventListener("click",e=>{if(e.target===sheet)sheet.hidden=true});
  document.getElementById("installNow").onclick=async()=>{
    if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;sheet.hidden=true}
  };
});
