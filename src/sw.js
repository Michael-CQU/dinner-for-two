// 限定在当前 Pages 项目。只缓存公开首页和构建时列出的菜图，不留存用户数据或访问参数。
const home = self.registration.scope
const indexURL = new URL('index.html',home).href
const images = new Set(/*IMAGES*/[].map(path=>new URL(path,home).href))
const prefix = 'dinner-for-two:' + home + ':'
const version = prefix + '/*BUILD*/'

async function download(url, policy='default') {
  const response = await fetch(url,{cache:policy,credentials:'omit',redirect:'error'})
  const mime = response.headers.get('Content-Type') || ''
  if (response.status===200 && mime.startsWith(url===home?'text/html':'image/webp')) {
    const copy = response.clone()
    await caches.open(version).then(cache=>cache.put(url,copy)).catch(()=>{})
  }
  return response
}
self.addEventListener('install',event=>{
  // 初次安装尽量复用本次打开页面时浏览器已收到的响应。
  event.waitUntil(download(home,self.registration.active?'reload':'force-cache')
    .then(response=>{if(!response.ok)throw Error('Could not cache menu')})
    .then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key.startsWith(prefix) && key!==version).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',event=>{
  const request = event.request
  if(request.method!=='GET')return
  const url = new URL(request.url)
  const page = request.mode==='navigate' && [home,indexURL].includes(url.origin+url.pathname)
  if(!page && (request.destination!=='image'||!images.has(request.url)))return
  const key = page ? home : request.url
  const hit = caches.open(version).then(cache=>cache.match(key)).catch(()=>null)
  // 先展示已缓存的菜单，后台校验新版。插画网址带内容版本，可直接复用。
  if(page)event.waitUntil(hit.then(cached=>cached && download(home)).catch(()=>{}))
  event.respondWith(hit.then(cached=>cached || download(key)))
})
