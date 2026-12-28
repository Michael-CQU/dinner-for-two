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
const {code}=compile(src,{mode:'function',hoistStatic:true,comments:false})
const style=read('src/style.wxss')
 .replace(/(-?[.\d]+)rpx/g,(_,n)=>'calc(var(--r) * '+n+')').replace(/\bpage\s*\{/,'#app {').replace(/(^|\s)(view, scroll-view, image, text, input, textarea)/,'$1*').replace(/\bimage\s*\{/g,'img {')
const assets={}
const files=JSON.parse(read('src/assets.json'))
for(const file of files){
  if(!/^[a-z0-9]+\.(jpg|png)$/.test(file))throw Error('Unexpected asset')
  assets['/img/'+file]='data:image/'+(file.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync('src/img/'+file).toString('base64')
}
// 固定公开入口，在构建时编码。页面离线制图，永远不读取当前地址、参数或用户输入。
const demoURL='https://michael-cqu.github.io/dinner-for-two/'
const qr=require('qrcode').create(demoURL,{errorCorrectionLevel:'Q'}).modules
const shareQR=Array.from({length:qr.size},(_,y)=>qr.data.slice(y*qr.size,(y+1)*qr.size).join(''))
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
fs.mkdirSync('docs',{recursive:true})
fs.writeFileSync('docs/index.html',html)
