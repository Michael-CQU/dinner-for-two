// 只渲染内置插画和固定文案。手动输入的文字、记录及昵称不参与制图。
const original = new Map(M.sample().menu.map(d=>[d.id,d]))
function canMakeCard(ids,lookup){
  return ids.length===2 && ids.every(id=>{
    const a=original.get(id),b=lookup[id]
    return a&&b&&!b.photo&&a.name===b.name&&a.time===b.time&&a.taste===b.taste&&a.category===b.category
  })
}
const dialog=document.getElementById('postcard')
document.getElementById('dismiss').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>{
  document.getElementById('preview').removeAttribute('src')
  document.getElementById('save').removeAttribute('href')
})
async function showCard(ids,slot){
  const dishes=ids.map(id=>original.get(id))
  const pictures=await Promise.all(dishes.map(async d=>{
    const image=new Image()
    image.src=assets['/img/d'+d.id+'.jpg']
    await image.decode()
    return image
  }))
  const c=document.createElement('canvas')
  c.width=1080
  c.height=1440
  const g=c.getContext('2d')
  const dark='#482818',orange='#d34e26',cream='#fffaf0',gold='#ffc24a',green='#356448'
  function rect(x,y,w,h,r,col){
    g.fillStyle=col
    g.beginPath()
    g.roundRect(x,y,w,h,r)
    g.fill()
  }
  function text(str,x,y,size,color,weight=700,align='left',max=920){
    g.font=weight+' '+size+'px "PingFang SC", "Microsoft YaHei", Arial, sans-serif'
    g.fillStyle=color
    g.textAlign=align
    g.fillText(str,x,y,max)
  }
  function star(x,y,r,color){
    g.save()
    g.translate(x,y)
    g.fillStyle=color
    g.beginPath()
    g.moveTo(0,-r)
    for(let k=0;k<4;k++){g.quadraticCurveTo(0,0,r*.78,0);g.rotate(Math.PI/2)}
    g.fill()
    g.restore()
  }
  rect(0,0,1080,1440,0,'#ffdf83')
  for(let i=0;i<1440;i+=94){
    rect(i,0,47,1440,0,'#ec9b302d')
    rect(0,i,1080,47,0,'#ec9b302d')
  }
  rect(53,67,974,1320,58,'#b269303d')
  rect(53,53,974,1320,58,cream)
  rect(107,107,250,75,38,dark)
  text('两 人 小 灶',232,158,38,cream,800,'center')
  text('M E N U   F O R   T W O',958,158,28,'#81583b',700,'right')
  const title=slot?'今晚吃这俩！':'午饭吃这俩！'
  text(title,561,326,121,dark,900,'center')
  star(146,272,43,gold)
  star(931,306,36,orange)
  star(962,243,18,gold)
  dishes.forEach((d,i)=>{
    const y=394+390*i
    const col=i?green:orange
    rect(100,y,880,358,44,i?'#e8efd9':'#ffe8c5')
    const x=i?624:120,tx=i?161:507
    g.save()
    g.beginPath()
    g.roundRect(x,y+21,316,316,32)
    g.clip()
    g.drawImage(pictures[i],x,y+21,316,316)
    g.restore()
    rect(tx,y+59,142,57,29,col)
    text('0'+(i+1)+'  /  '+M.categories[d.category],tx+71,y+99,28,'white',700,'center',115)
    text(d.name,tx,y+211,66,dark,800,'left',420)
    text(d.taste+(d.time?'   ·   '+d.time+' 分钟':''),tx,y+281,36,col,600,'left',420)
  })
  for(let x=113;x<970;x+=32)rect(x,1194,16,4,2,'#dfc7a2')
  text('幸福时刻',540,1306,62,dark,800,'center')
  for(const x of [357,723]){
    g.fillStyle='#e45a3f'
    g.beginPath()
    g.moveTo(x,1299)
    g.bezierCurveTo(x-39,1273,x-12,1256,x,1272)
    g.bezierCurveTo(x+12,1256,x+39,1273,x,1299)
    g.fill()
  }
  const url=c.toDataURL('image/png')
  document.getElementById('preview').src=url
  document.getElementById('save').href=url
  dialog.showModal()
}
