// 首屏渲染后再预热。内置浏览器不支持或拒绝缓存时，保持普通网页可用。
async function warmMenu(){
  try {
    if(window.isSecureContext && location.protocol!=='file:' && navigator.serviceWorker){
      await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
    }
  } catch { /* 浏览器禁用持久存储时仍可使用 HTTP 缓存。 */ }
}
if(window.requestIdleCallback)window.requestIdleCallback(warmMenu,{timeout:1800})
else window.addEventListener('load',warmMenu,{once:true})
