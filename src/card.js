// 只使用内置菜品、固定文案和可选的公开体验码。手动输入的文字、记录及昵称不参与制图。
const original = new Map(M.sample().menu.map(d=>[d.id,d]))
function canMakeCard(ids,lookup){
  return ids.length===2 && ids.every(id=>{
    const a=original.get(id),b=lookup[id]
    return a&&b&&!b.photo&&a.name===b.name&&a.time===b.time&&a.taste===b.taste&&a.category===b.category
  })
}
const dialog=document.getElementById('postcard')
const includeQR=document.getElementById('include-qr')
const cardImage=document.getElementById('preview')
const saveCard=document.getElementById('save')
document.getElementById('dismiss').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>{
  includeQR.onchange=null
  includeQR.checked=false
  cardImage.removeAttribute('src')
  saveCard.removeAttribute('href')
})
async function showCard(ids,slot){
  const dishes=ids.map(id=>original.get(id))
  const pictures=await Promise.all(dishes.map(async d=>{
    const image=new Image()
    image.src=assets['/img/d'+d.id+'.jpg']
    await image.decode()
    return image
  }))
  function updateCard(){
    const withQR=includeQR.checked
    const url=drawCard(dishes,pictures,slot,withQR)
    cardImage.src=url
    saveCard.href=url
    saveCard.download=withQR?'menu-for-two-qr.png':'menu-for-two.png'
    document.getElementById('qr-hint').textContent=withQR?'好友长按识别，打开公开体验页':'纯净版，适合发小红书'
  }
  includeQR.checked=false
  includeQR.onchange=updateCard
  updateCard()
  dialog.showModal()
}
function drawCard(dishes,pictures,slot,withQR){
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
  const height=withQR?308:358
  const side=height-42
  dishes.forEach((d,i)=>{
    const y=withQR?375+330*i:394+390*i
    const col=i?green:orange
    rect(100,y,880,height,44,i?'#e8efd9':'#ffe8c5')
    const x=i?940-side:120,tx=i?161:191+side
    const mid=y+height/2
    g.save()
    g.beginPath()
    g.roundRect(x,y+21,side,side,32)
    g.clip()
    g.drawImage(pictures[i],x,y+21,side,side)
    g.restore()
    rect(tx,mid-120,142,57,29,col)
    text('0'+(i+1)+'  /  '+M.categories[d.category],tx+71,mid-80,28,'white',700,'center',115)
    text(d.name,tx,mid+32,66,dark,800,'left',420)
    text(d.taste+(d.time?'   ·   '+d.time+' 分钟':''),tx,mid+102,36,col,600,'left',420)
  })
  for(let x=113;x<970;x+=32)rect(x,withQR?1042:1194,16,4,2,'#dfc7a2')
  const cx=withQR?382:540,cy=withQR?1188:1306
  text('幸福时刻',cx,cy,62,dark,800,'center')
  for(const x of [cx-183,cx+183]){
    g.fillStyle='#e45a3f'
    g.beginPath()
    g.moveTo(x,cy-7)
    g.bezierCurveTo(x-39,cy-33,x-12,cy-50,x,cy-34)
    g.bezierCurveTo(x+12,cy-50,x+39,cy-33,x,cy-7)
    g.fill()
  }
  if(withQR){
    text('长按识别，体验两人小灶',cx,1271,36,'#81583b',600,'center')
    // 每个模块用整数像素绘制，四周留出至少四个模块的白边。
    const unit=Math.floor(288/(shareQR.length+8))
    const half=Math.floor(shareQR.length*unit/2)
    rect(674,1066,292,292,22,'#fff')
    g.fillStyle='#21170f'
    shareQR.forEach((row,y)=>{
      for(let x=0;x<row.length;x++){
        if(row[x]==='1')g.fillRect(820-half+x*unit,1212-half+y*unit,unit,unit)
      }
    })
  }
  return c.toDataURL('image/png')
}
