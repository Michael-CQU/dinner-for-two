// 限定在当前 Pages 项目。只缓存公开首页和构建时列出的菜图，不留存用户数据或访问参数。
const home = self.registration.scope
const indexURL = new URL('index.html',home).href
const images = new Set(["img/d6.webp?v=ee8d08978e5ca750","img/d7.webp?v=c143d3590473332b","img/d8.webp?v=f20040ea6229e1dc","img/d9.webp?v=7aa7070ab4a253d4","img/d10.webp?v=d2c54576c528869f","img/d11.webp?v=e13c3706a5ca42de","img/d12.webp?v=ab0048465ad6841c","img/d13.webp?v=d659817c9e5c1133","img/d14.webp?v=9e06a351e0d5bbac","img/d15.webp?v=003755c37912d455","img/d16.webp?v=8c0acda5504529d1","img/d17.webp?v=ee54dd9794d5ea03","img/d18.webp?v=1f39a4b2da4e73be","img/d19.webp?v=d6a766a625f3363e","img/d20.webp?v=dafc5b8d27a7e201","img/d21.webp?v=cc8414bd5032d0f9","img/d22.webp?v=be4b2a9a7cd9f65a","img/d23.webp?v=3a6368eb09cdad99","img/d24.webp?v=90d9610c52703bf9","img/d25.webp?v=3eb3aa63a5c8b432","img/d26.webp?v=db3b801cb322f5f4","img/d27.webp?v=3c95adaeaacec695","img/d28.webp?v=f62c3f5741c340da","img/d29.webp?v=60691eebbc0dd9aa","img/d30.webp?v=dd978aa6f89fafac","img/d31.webp?v=76c131311c228ecd","img/d32.webp?v=d14af8d4fbe8c772","img/d33.webp?v=d5e62d941c8541c4","img/d34.webp?v=66f475a49eeab7ac","img/d35.webp?v=c87605960d13d1ea","img/d36.webp?v=7cc66adb583d06da","img/d37.webp?v=c715bc613309b77d","img/d38.webp?v=15586f215fd5cdd7","img/d39.webp?v=08fb3ceb12321550","img/d40.webp?v=c927adbb0be09353","img/d41.webp?v=8ea545902785145d","img/d42.webp?v=7840883bf3816eac","img/d43.webp?v=3c9fb2d4c9d4f6b5","img/d44.webp?v=867fec07ea156b2f","img/d45.webp?v=9ba60756cfe445a4","img/d46.webp?v=5110ad9f1c7b91a0","img/d47.webp?v=aec712a048e60272","img/d48.webp?v=c2e43cc250a9206a"].map(path=>new URL(path,home).href))
const prefix = 'dinner-for-two:' + home + ':'
const version = prefix + '2ca1e5fde27eaa7b'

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
