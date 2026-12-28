const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync, existsSync } = require('node:fs')
const { resolve } = require('node:path')
const vm = require('node:vm')
const file = p => resolve(__dirname, '..', p)
const read = p => readFileSync(file(p), 'utf8')

function kitchen(browser = {}) {
  const code = ['menu', 'app', 'card'].map(name => read('src/' + name + '.js')).join('\n')
  const { M, page, canMakeCard, showCard } = vm.runInNewContext(code + '\n;({M,page,canMakeCard,showCard})', {
    document: { getElementById: () => ({addEventListener() {}}) },
    platform: { layout: () => ({}) },
    ...browser
  })
  page.setData = patch => Object.assign(page.data, patch)
  page.say = () => {}
  page.onLoad()
  const tap = (act, v) => page.tap({currentTarget:{dataset:{act,v}}})
  return { M, page, canMakeCard, showCard, tap }
}

test('内置菜单和插画一一对应，随机推荐避开零食和饮料', () => {
  const {page, M} = kitchen()
  const assets = new Set(JSON.parse(read('src/assets.json')))
  assert.equal(M.days().length, 7)
  assert.equal(page.db.menu.length, 48)
  for (const dish of page.db.menu) {
    assert.ok(assets.has('d' + dish.id + '.jpg'))
  }
  for (const asset of assets) assert.ok(existsSync(file('src/img/' + asset)))
  for (let i=0; i<30; i++) {
    page.roll()
    assert.equal(new Set(page.s.choice).size, 2)
    assert.ok(page.s.choice.every(id => page.map[id].category < 8))
  }
})

test('两个头像共享同餐草稿，分别收藏，午餐和晚餐分开', async () => {
  const {page, tap} = kitchen()
  await tap('slot', 0)
  await tap('toggle','17')
  await tap('like','17')
  assert.ok(page.map['17'].liked)
  await tap('seat', 1)
  assert.equal(page.map['17'].liked, false)
  assert.equal(page.data.cartSize, 1)
  await tap('slot', 1)
  assert.equal(page.data.cartSize, 0)
  await tap('slot', 0)
  assert.equal(page.data.cartSize, 1)
})

test('完成一餐只计一次，评价可带内置配图，重开还原', async () => {
  const {page, tap} = kitchen()
  const initial = page.map['17'].count
  await tap('toggle','17')
  await tap('confirm')
  assert.equal(page.map['17'].count, initial)
  await tap('askFinish', page.draft().key)
  await tap('finish')
  await tap('finish')
  assert.equal(page.map['17'].count, initial+1)
  await tap('review','17')
  await tap('photo','review')
  await tap('publish')
  assert.equal(page.db.reviews[0].photos[0], '/img/d17.jpg')
  page.onLoad()
  assert.equal(page.map['17'].count, initial)
})

test('菜名、口味或配图被修改后不能导出菜单卡', () => {
  const {page,canMakeCard} = kitchen()
  const ids = ['17','1']
  assert.equal(canMakeCard(ids,page.map),true)
  assert.equal(canMakeCard(['1'],page.map),false)
  for (const key of ['name','taste','photo']) {
    const edited = {...page.map,'1':{...page.map['1'], [key]:'custom'}}
    assert.equal(canMakeCard(ids, edited),false)
  }
})

test('默认的午餐和晚餐卡页脚都只写「幸福时刻」', async () => {
  const footer = []
  const pen = new Proxy({
    fillText(text, x, y) {
      if (y > 1194) footer.push([text, x])
    }
  }, {get: (obj, key) => obj[key] ?? (() => {})})
  const {showCard} = kitchen({
    assets: {},
    Image: class {async decode() {}},
    document: {
      getElementById: () => ({addEventListener() {}, showModal() {}}),
      createElement: () => ({getContext: () => pen, toDataURL: () => ''})
    }
  })
  for (const slot of [0, 1]) {
    footer.length = 0
    await showCard(['17','1'], slot)
    assert.deepEqual(footer, [['幸福时刻', 540]])
  }
})

test('体验码随开关显示，预览与下载始终一致，再次制图默认关闭', async () => {
  const shareQR=JSON.parse(read('docs/index.html').match(/const shareQR=(\[.*\])/)[1])
  const dots=shareQR.join('').replaceAll('0','').length
  assert.ok(dots>0)
  const el={}
  const {showCard}=kitchen({
    assets:{},shareQR,
    Image:class {async decode() {}},
    document:{
      getElementById(id){
        return el[id]??={addEventListener(type,handler){this[type]=handler},showModal(){},removeAttribute(key){delete this[key]}}
      },
      createElement(){
        let dark=0
        const pen=new Proxy({fillRect(){dark++}},{get:(obj,key)=>obj[key]??(()=>{})})
        return {getContext:()=>pen,toDataURL:()=>String(dark)}
      }
    }
  })
  const toggle=el['include-qr']
  function verify(on){
    assert.equal(toggle.checked,on)
    assert.equal(el.preview.src,String(on?dots:0))
    assert.equal(el.save.href,el.preview.src)
    assert.equal(el.save.download,on?'menu-for-two-qr.png':'menu-for-two.png')
  }
  await showCard(['17','1'],1)
  verify(false)
  for(const value of [true,false,true]){
    toggle.checked=value
    toggle.onchange()
    verify(value)
  }
  el.postcard.close()
  assert.equal(el.save.href,undefined)
  assert.equal(el.preview.src,undefined)
  await showCard(['1','17'],0)
  verify(false)
})

test('离线版自带完整插画，禁止联网，不注册缓存或文件选择器', () => {
  const html = read('docs/offline.html')
  assert.match(html, /img-src data:;/)
  assert.doesNotMatch(html, /serviceWorker|img\/d[0-9]+\.webp/)
  assert.equal((html.match(/data:image\/(?:jpeg|png);base64,/g)||[]).length,JSON.parse(read('src/assets.json')).length)
  assert.match(html, /connect-src 'none'/)
  assert.doesNotMatch(html, /<(script|img|iframe)[^>]+src=["']https?:/i)
  assert.doesNotMatch(html, /<input[^>]*type=["']file["']/i)
  assert.match(html, /Dinner for Two Contributors/)
})

test('扫码入口内置首屏图，延迟菜图均有实际文件和内容版本', () => {
  const html=read('docs/index.html')
  const assets=JSON.parse(html.match(/const assets=(\{.*\})/)[1])
  const worker=read('docs/sw.js')
  assert.match(html,/img-src data: 'self'; worker-src 'self';/)
  assert.match(html,/connect-src 'none'/)
  assert.match(html,/loading: "lazy"/)
  assert.match(assets['/img/cover.jpg'],/^data:image\/webp;/)
  for(let i=1;i<=48;i++){
    const url=assets['/img/d'+i+'.jpg']
    if(i<=5)assert.match(url,/^data:image\/webp;/)
    else{
      const path='img/d'+i+'.webp'
      const bytes=readFileSync(file('docs/'+path))
      assert.equal(bytes.toString('ascii',8,12),'WEBP')
      const hash=require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0,16)
      assert.equal(url,path+'?v='+hash)
      assert.ok(worker.includes(JSON.stringify(url)))
    }
  }
  assert.ok(require('node:zlib').gzipSync(html).length<260*1024,'首屏压缩体积超出预算')
})

test('缓存范围限于当前项目首页和列出的菜图，不缓存参数或其他项目',async()=>{
  const scope='https://example.org/menu/'
  const handlers={},stored=new Map()
  const cache={match:async key=>stored.get(key),put:async(key,res)=>stored.set(key,res)}
  let offline=false
  vm.runInNewContext(read('docs/sw.js'),{
    URL,
    self:{registration:{scope},addEventListener:(k,v)=>handlers[k]=v,skipWaiting(){}},
    caches:{open:async()=>cache},
    async fetch(url){
      if(offline)throw Error('offline')
      return new Response('public',{headers:{'content-type':url===scope?'text/html':'image/webp'}})
    }
  })
  let install
  handlers.install({waitUntil:p=>{install=p}})
  await install
  async function serve(path,destination='document',method='GET'){
    let result,work
    handlers.fetch({
      request:{url:new URL(path,scope).href,method,destination,mode:destination==='document'?'navigate':'no-cors'},
      respondWith:p=>{result=p},waitUntil:p=>{work=p}
    })
    await work
    return result
  }
  const pic=read('docs/sw.js').match(/img\/d6\.webp\?v=[a-f0-9]+/)[0]
  assert.ok(await serve(pic,'image'))
  offline=true
  assert.ok(await serve('index.html?from=test'))
  assert.ok(await serve(pic,'image'))
  for(const path of ['../other/','offline.html','api/private','https://example.net/menu/'])assert.equal(await serve(path),undefined)
  assert.equal(await serve(pic+'&extra=1','image'),undefined)
  assert.equal(await serve('','document','POST'),undefined)
  assert.deepEqual([...stored.keys()],[scope,scope+pic])
})
