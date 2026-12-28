const platform={
  layout(){
    const w=shell.offsetWidth,h=shell.offsetHeight
    return {topHeight:Math.round(w*(h/w<1.82?.052:.100)),short:h/w<1.82}
  }
}
page.data=Vue.reactive(page.data)
page.setData=o=>Object.assign(page.data,o)
const shell=document.getElementById('device')
function fit(){
  const mobile=innerWidth<=540
  const zoom=mobile?1:Math.min((innerHeight-42)/861,(innerWidth-32)/404,1.13)
  shell.style.setProperty('--r',(mobile?innerWidth:394)/750+'px')
  shell.style.setProperty('--zoom',zoom)
  if(page.s)page.setData(platform.layout())
}
fit()
page.onLoad()
const app=Vue.createApp({
  setup(){
    return { ...Vue.toRefs(page.data),
      img(key){return assets[key]||''},
      tap(e){return page.tap(e)},noop(){},onInput(e){page.onInput({currentTarget:e.currentTarget,detail:{value:e.target.value}})}
    }
  },render
})
app.mount('#app')
addEventListener('resize',fit)
addEventListener('keydown',e=>{
 if(document.querySelector('#postcard').open)return
 if(e.key==='Escape' && page.s.viewPhoto){page.s.viewPhoto='';page.draw()}
 else if(e.key==='Escape' && page.s.popup)page.back()
 else if(e.key==='Escape' && page.s.search){page.s.search=false;page.s.query='';page.draw()}
 else if((e.key==='Enter'||e.key===' ')&&e.target.getAttribute('role')==='button'){e.preventDefault();e.target.click()}
})
Vue.watch(()=>[page.data.cat,page.data.search,page.data.rank,page.data.board,page.data.popup,page.data.query],(v,o)=>{
 Vue.nextTick(()=>{
  if(v[0]!==o[0]||v[1]!==o[1]||v[5]!==o[5]) document.querySelector('.food-scroll')?.scrollTo(0,0)
  if(v[2]!==o[2]||v[3]!==o[3])document.querySelector('.feed')?.scrollTo(0,0)
  if(v[4]!==o[4])document.querySelector('.sheet-body,.recipe-scroll')?.scrollTo(0,0)
  if(v[1]&&!o[1])document.querySelector('.search-field input')?.focus()
 })
})
