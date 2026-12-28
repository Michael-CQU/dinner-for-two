const fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8')
let src=read('src/view.wxml')
const exp=v=>{
 if(v.startsWith('{{')&&v.endsWith('}}')&&v.indexOf('}}')===v.length-2) return v.slice(2,-2)
 return v.split(/(\{\{[\s\S]+?\}\})/).filter(Boolean).map(s=>s.startsWith('{{')?'('+s.slice(2,-2)+')':"'"+s+"'").join('+')
}
src=src.replace(/<([\w-]+)\b((?:[^">]|"[^"]*")*)>/g,(full,tag,attrs)=>{
 const isFor=attrs.match(/wx:for="\{\{(.+?)\}\}"/),item=(attrs.match(/wx:for-item="(\w+)"/)||[])[1]||'item'
 const one=attrs.endsWith('/')
 const t=({view:'div',text:'span',block:'template',image:'img','scroll-view':'div'})[tag]||tag
 attrs=attrs.replace(/\s(wx:for|wx:for-item|wx:key|show-scrollbar|scroll-y)="[^"]*"/g,'')
 .replace(/wx:if="\{\{(.*?)\}\}"/g,'v-if="$1"').replace(/wx:elif="\{\{(.*?)\}\}"/g,'v-else-if="$1"').replace(/wx:else/g,'v-else')
 .replace(/bindtap="tap"/g,'@click="tap" role="button" tabindex="0"').replace(/catchtap="tap"/g,'@click.stop="tap" role="button" tabindex="0"').replace(/catchtap="noop"/g,'@click.stop="noop"')
 .replace(/bindinput="onInput"/g,'@input="onInput"').replace('password=\"{{true}}\"','type=\"password\"').replace('focus="{{true}}"','autofocus')
 .replace(/([:\w-]+)="([^"]*)"/g,(m,k,v)=>{
   if(k==='src')return ':src="img('+exp(v)+')"'
   return v.includes('{{')?':'+k+'="'+exp(v)+'"':m
 })
 if(isFor)attrs=' v-for="('+item+',index) in ('+isFor[1]+')"'+attrs
 if(tag==='scroll-view')attrs+=' data-scroll="1"'
 if(one && t!=='input' && t!=='img')return '<'+t+attrs.slice(0,-1)+'></'+t+'>'
 return '<'+t+attrs+'>'
}).replace(/<\/(view|scroll-view|block|text)>/g,(m,t)=>'</'+({text:'span',block:'template'}[t]||'div')+'>')
const {compile}=require('@vue/compiler-dom')
const options={mode:'function',hoistStatic:true,comments:false}
const style=read('src/style.wxss')
 .replace(/(-?[.\d]+)rpx/g,(_,n)=>'calc(var(--r) * '+n+')').replace(/\bpage\s*\{/,'#app {').replace(/(^|\s)(view, scroll-view, image, text, input, textarea)/,'$1*').replace(/\bimage\s*\{/g,'img {')
const files=JSON.parse(read('src/assets.json'))
const sharp=require('sharp')
const digest=data=>require('node:crypto').createHash('sha256').update(data).digest('hex').slice(0,16)
const embed=(mime,bytes)=>'data:image/'+mime+';base64,'+bytes.toString('base64')

async function build(){
  const full={},light={},images=[]
  fs.mkdirSync('docs/img',{recursive:true})
  for(const file of files){
    if(!/^[a-z0-9]+\.(jpg|png)$/.test(file))throw Error('Unexpected asset')
    const key='/img/'+file
    const raw=fs.readFileSync('src/img/'+file)
    full[key]=embed(file.endsWith('.png')?'png':'jpeg',raw)
    if(file.endsWith('.png')){
      light[key]=full[key]
      continue
    }
    const dish=/^d(\d+)\.jpg$/.exec(file)
    const inline=!dish||Number(dish[1])<=5
    // 首屏五道菜和封面随 HTML 返回，其余图只在即将滚入视口时请求。
    const width=file==='cover.jpg'?720:inline?224:288
    const bytes=await sharp(raw).resize({width,withoutEnlargement:true}).webp({quality:dish?80:73}).toBuffer()
    if(inline)light[key]=embed('webp',bytes)
    else {
      const path='img/d'+dish[1]+'.webp'
      fs.writeFileSync('docs/'+path,bytes)
      light[key]=path+'?v='+digest(bytes)
      images.push(light[key])
    }
  }
  const online=page(light,true)
  const worker=read('src/sw.js').replace('/*IMAGES*/[]',JSON.stringify(images)).replace('/*BUILD*/',digest(online))
  fs.writeFileSync('docs/sw.js',worker)
  fs.writeFileSync('docs/index.html',online)
  fs.writeFileSync('docs/offline.html',page(full,false))
}
// 固定公开入口，在构建时编码。页面离线制图，永远不读取当前地址、参数或用户输入。
const demoURL='https://michael-cqu.github.io/dinner-for-two/'
const qr=require('qrcode').create(demoURL,{errorCorrectionLevel:'Q'}).modules
const shareQR=Array.from({length:qr.size},(_,y)=>qr.data.slice(y*qr.size,(y+1)*qr.size).join(''))
function page(assets,online){
  const template=online ? src.replaceAll(':src="img(item.pic)"', 'loading="lazy" decoding="async" :src="img(item.pic)"') : src
  const {code}=compile(template,options)
  const script=[
    '(()=>{',
    'const assets='+JSON.stringify(assets),
    'const shareQR='+JSON.stringify(shareQR),
    read('src/menu.js'),
    read('src/app.js'),
    read('src/card.js'),
    'const render=(function(){'+code+'})()',
    read('src/mount.js'),
    '})()'
  ].join('\n;\n')
  const html=read('src/frame.html')
    .replace('<!--',()=>"<!--\nDinner for Two / Code license\n" +read('LICENSE')+"\nKitchen, character and dish illustrations are AI-generated examples. See NOTICES.md for artwork and third-party terms.\n-->\n<!--")
    .replace('/*STYLE*/',()=>style).replace('/*POSTER_CSS*/',()=>read('src/card.css'))
    .replace('/*DIALOG*/',()=>read('src/card.html'))
    .replace('/*VUE*/',()=>read('node_modules/vue/dist/vue.runtime.global.prod.js'))
    .replace('/*SCRIPT*/',()=>script)
  if(!online)return html
  return html.replace('img-src data:;', "img-src data: 'self'; worker-src 'self';")
    .replace('</body>',()=>'<script>'+read('src/start.js')+'</script></body>')
}
build().catch(error=>{ console.error(error);process.exitCode=1 })
