const names=['点菜','饭桌','评价榜','我们']
const slots=['午餐','晚餐']
const clone=o=>JSON.parse(JSON.stringify(o))
const format=d=>d.slice(5).replace('-','.')
const selectors=['好评榜','常吃榜','最新评价']
const safe=(x)=>String(x||'').trim()
const stripSamples=db=>{
  db.meals=db.meals.filter(m=>!m.demo)
  db.reviews=db.reviews.filter(r=>!r.demo)
}
const titles={sort:'菜品排序',day:'选个日子',cart:'这顿吃什么',review:'写评价',pick:'想评价哪道菜？',detail:'菜品详情',manage:'菜谱管理',editor:'新增菜谱',names:'我们的昵称',connect:'体验说明',finish:'这顿吃完啦？',discard:'取消这顿饭？',clean:'清除示例记录？',remove:'移除这道菜？',dropReview:'删除这条评价？',random:'这顿吃什么',done:'这顿已经吃过啦'}
function init() {
  return {
    tab:0, date:M.day(),slot:new Date().getHours()<14?0:1, cat:0, sort:0, search:false, query:'',
    popup:'', board:0, rank:0, detailId:'', reviewId:'', editId:'', form:{}, note:'',cook:2,
    orderKey:'',viewPhoto:'',returnTo:'',choice:[],star:5,rtext:'',rphotos:[],jump:0
  }
}
const page = {
  data:{topHeight:66,capHeight:42,tab:0,categories:M.categories,tabs:names,selectors,slots,sorts:['默认排序','用时最短','评分最高','最常吃'],starList:[1,2,3,4,5],starsHint:['','还要练练','差点意思','还不错','很好吃','超好吃！'],busy:false,toast:'',loaded:false},
  onLoad(){
    this.s=init()
    this.drafts={}

    this.db=M.sample()
    this.seat=0
    this.setData(platform.layout())
    this.draw()
  },
  save(change,after,message) {
    const db=clone(this.db)
    change(db)
    this.db=db
    if(after)after()
    this.draw()
    if(message)this.say(message)
  },
  say(toast){
    clearTimeout(this.timer)
    this.setData({toast})
    this.timer=setTimeout(()=>this.setData({toast:''}),2200)
  },
  draft(key=this.s.date+'-'+this.s.slot) {
    const m=this.db.meals.find(o=>o.key===key)
    // 草稿仅存在当前页面。
    if(!this.drafts[key])this.drafts[key]={ids:(m&&m.ids||[]).slice(),cook:m?m.cook:2,note:m?m.note:''}
    const draft=this.drafts[key]
    draft.ids=draft.ids.filter(id=>this.db.menu.some(d=>d.id===id))
    return {key,m,draft}
  },
  // 饭桌可能在确认另一餐，始终按目标餐次查草稿。
  changesFor(meal){
    if(meal.done||!this.drafts[meal.key])return
    const {ids,cook,note}=this.draft(meal.key).draft
    if(cook===meal.cook&&safe(note)===meal.note&&ids.length===meal.ids.length&&ids.every((id,i)=>id===meal.ids[i]))return
    return {ids:ids.slice(),cook,note:safe(note)}
  },
  changePicks(ids,after){
    this.draft().draft.ids=ids
    after()
    this.draw()
  },
  draw(){
    const s=this.s,db=this.db,{key,m,draft}=this.draft()
    const menu=M.catalog(db,this.seat).map(d=>Object.assign(d,{chosen:draft.ids.includes(d.id)}))
    const lookup={}
    menu.forEach(d=>lookup[d.id]=d)
    this.map=lookup
    const dishes=ids=>ids.map(id=>lookup[id]).filter(Boolean)
    const list=menu.filter(d=>
      s.search ? (d.name+' '+d.taste+' '+d.categoryName).toLowerCase().includes(s.query.trim().toLowerCase()):
      !s.cat||(s.cat===1 ? d.liked : d.category===s.cat))
    if(s.sort===1)list.sort((a,b)=>(a.time||1000)-(b.time||1000))
    if(s.sort===2)list.sort((a,b)=>b.score-a.score||b.rated-a.rated)
    if(s.sort===3)list.sort((a,b)=>b.count-a.count)
    const rankList=s.rank===1 ? menu.filter(d=>d.count>0).sort((a,b)=>b.count-a.count||b.score-a.score)
      :menu.filter(d=>d.rated).sort((a,b)=>b.score-a.score||b.rated-a.rated||b.count-a.count)
    const reviewItems=db.reviews.map(r=>{
      const meal=r.mealKey&&db.meals.find(m=>m.key===r.mealKey)
      const dateLabel=meal?format(meal.date)+' · '+slots[meal.slot]:format(r.date)
      return Object.assign({},r,{dishName:lookup[r.dish]&&lookup[r.dish].name,author:db.names[r.by],dateLabel,mine:this.seat===r.by&&!r.demo})
    })
    const done=db.meals.filter(o=>o.done).length
    const presentMeal=meal=>{
      const changes=this.changesFor(meal)
      const o=Object.assign({},meal,changes)
      return Object.assign(o,{changed:!!changes,dateLabel:M.label(o.date),md:format(o.date),canFinish:o.date<=M.day(),items:dishes(o.ids),chef:o.cook===2?'一起做':db.names[o.cook]+'下厨'})
    }
    const current=db.meals.filter(o=>o.done===!!s.board).sort((a,b)=>(s.board?-1:1)*a.key.localeCompare(b.key)).map(presentMeal)
    const detail=lookup[s.detailId]||{}
    const reviews=s.popup==='detail'?reviewItems.filter(r=>r.dish===detail.id):s.tab===2&&s.rank===2?reviewItems:[]
    const target=db.meals.find(o=>o.key===s.orderKey)
    const ordered=target&&presentMeal(target)
    const finishChanged=s.popup==='finish'&&!!ordered&&ordered.changed
    const reviewMenu=s.popup==='pick'?(ordered?ordered.items:menu).map(d=>
      Object.assign({},d,{reviewed:!!this.myReview(d.id,this.reviewKey(d.id))})):[]
    let title=titles[s.popup]||''
    if(s.popup==='editor'&&s.editId)title='编辑菜品'
    if(s.popup==='review'&&s.reviewId)title='修改评价'
    if(finishChanged)title=ordered.ids.length?'保存修改并记餐？':'这顿还没有菜'
    this.setData(Object.assign({},s,{
      canExport:canMakeCard(s.popup==='random'?s.choice:draft.ids,lookup),
      title,menu,list,rankList,detail,reviews,loaded:true,days:M.days(),dateLabel:M.label(s.date),
      boardList:current, planCount:db.meals.length-done,doneCount:done,reviewCount:db.reviews.length,
      hasDemo:db.meals.some(o=>o.demo)||db.reviews.some(r=>r.demo), dishCount:menu.length,
      names:db.names,seat:this.seat,
      meal:m||{},ordered:ordered||{},finishChanged,cart:dishes(draft.ids),cartSize:draft.ids.length,
      cook:draft.cook,note:draft.note,cooks:db.names.concat(['一起做']),dateKey:key,randomItems:dishes(s.choice),
      header:['', '我们的饭桌','美味评价榜','两人小灶'][s.tab],
      reviewMenu,detailReviewed:s.popup==='detail'&&!!this.myReview(detail.id,this.reviewKey(detail.id)),
      categoryLabel:s.search?'搜索结果':s.cat===0?'全部菜品':s.cat===1?'我的收藏':M.categories[s.cat],
      pending:db.meals.filter(o=>!o.done).length, reviewDraft:s.rphotos, mealLabel:M.label(s.date)+' · '+slots[s.slot],
      editPic:s.form.photo||s.form.pic||'/img/mascot.png'
    }))
  },
  onInput(e){
    const s=this.s,field=e.currentTarget.dataset.field,value=e.detail.value
    if(field==='query'){s.query=value;this.draw();return}
    if(field==='note')this.draft().draft.note=value
    else if(['name','time','taste','p0','p1'].includes(field))s.form[field]=value
    else s[field]=value
  },
  open(popup){this.s.popup=popup;this.draw()},
  back(){
    if(this.s.popup==='editor')return this.open('manage')
    if(this.s.popup==='remove')return this.open('editor')
    this.close()
  },
  close(){this.s.popup='';this.s.viewPhoto='';this.s.returnTo='';this.s.orderKey='';this.draw()},
  refreshList(){
    this.s.jump=this.s.jump===0?0.1:0
    this.draw()
  },
  roll(){
    // 帮我选搭配一顿正餐，零食、饮料由两个人自己加。
    const mains=this.db.menu.filter(d=>d.category>=2&&d.category<=6)
    const menu=mains.length?mains:this.db.menu.filter(d=>d.category<8)
    if(!menu.length&&this.db.menu.length){this.say('零食和饮品请直接选哦');return}
    if(!menu.length){this.say('先添加一道菜吧');return}
    const pick=items=>items[Math.floor(Math.random()*items.length)]
    const savory=menu.filter(d=>[2,4].includes(d.category)),veg=menu.filter(d=>d.category===3)
    const a=pick(savory.length?savory:menu)
    const b=pick((veg.length&&a.category!==3?veg:menu).filter(d=>d.id!==a.id))
    this.s.choice=b?[a.id,b.id]:[a.id]
    this.open('random')
  },
  // 从饭桌进入时指定餐次。其他入口优先关联最近吃过的这道菜，没吃过则单独评价。
  reviewKey(dish){
    let latest=''
    for(const meal of this.db.meals){
      if(!meal.done||!meal.ids.includes(dish))continue
      if(meal.key===this.s.orderKey)return meal.key
      if(!meal.demo&&meal.key>latest)latest=meal.key
    }
    return latest
  },
  myReview(dish,mealKey){
    return this.db.reviews.find(r=>!r.demo&&r.by===this.seat&&r.dish===dish&&(r.mealKey||'')===mealKey)
  },
  review(dish,id){
    const mealKey=this.reviewKey(dish)
    const r=id?this.db.reviews.find(x=>x.id===id&&x.dish===dish&&x.by===this.seat&&!x.demo):this.myReview(dish,mealKey)
    if(id&&!r)return this.say('这条评价无法修改')
    Object.assign(this.s,{orderKey:r?r.mealKey||'':mealKey,detailId:dish,reviewId:r?r.id:'',rphotos:r?r.photos.slice():[],rtext:r?r.text:'',star:r?r.stars:5})
    this.open('review')
  },
  addPhoto(target){
    const s=this.s
    if(target==='form'){
      const n=Number((s.form.photo||'').replace(/\D/g,''))||0
      s.form.photo='/img/d'+(n%48+1)+'.jpg'
    }else if(!s.rphotos.length){
      s.rphotos.push(this.map[s.detailId].pic)
    }
    this.draw()
    this.say('已使用内置示例图')
  },
  noop(){},
  async tap(e){
    if(this.busy)return
    const {act,v,extra}=e.currentTarget.dataset
    const val=String(v),s=this.s,db=this.db,{m,key,draft}=this.draft(),seat=this.seat
    switch(act) {
      case 'poster': {
        const items=s.popup==='random'?s.choice:draft.ids
        if(!canMakeCard(items,this.map))return this.say('请选两道未修改的内置菜品')
        try{await showCard(items,s.slot)}catch{this.say('制图失败，请用新版浏览器再试')}
        return
      }
      case 'back':return this.back()
      case 'tab':
        Object.assign(s,{tab:+v,popup:'',search:false,query:'',orderKey:'',returnTo:''})
        break
      case 'close':return this.close()
      case 'open':return this.open(val)
      case 'search':s.search=!s.search;s.query='';return this.refreshList()
      case 'sort':s.sort=+v;s.popup='';return this.refreshList()
      case 'cat':s.cat=+v;s.search=false;s.query='';return this.refreshList()
      case 'date':s.date=val;s.popup='';break
      case 'slot':s.slot=+v;break
      case 'like':
        return this.save(next=>{
          const likes=next.likes[seat],i=likes.indexOf(val)
          if(i===-1)likes.unshift(val);else likes.splice(i,1)
        },null,this.map[val].liked?'已取消收藏':'已加入我的收藏')
      case 'toggle':
        if(m&&m.done)return this.open('done')
        return this.changePicks(draft.ids.includes(val)?draft.ids.filter(x=>x!==val):draft.ids.concat([val]),()=>{if(s.popup==='detail')s.popup=''})
      case 'detail':s.detailId=val;s.orderKey=extra||'';s.returnTo='';return this.open('detail')
      case 'basket':
        if(m&&m.done){s.tab=1;s.board=1;s.popup='';break}
        if(!draft.ids.length&&!m)return this.roll()
        return this.open('cart')
      case 'roll':return m&&m.done?this.open('done'):this.roll()
      case 'accept':
        if(m&&m.done)return this.open('done')
        return this.changePicks(Array.from(new Set(draft.ids.concat(s.choice))),()=>{s.popup='cart'})
      case 'cook':draft.cook=+v;break
      case 'confirm':
        if(m&&m.done)return this.open('done')
        if(!draft.ids.length)return this.say('请先选菜')
        if(s.date<M.day())return this.say('日期已过，请重新选个日子')
        return this.save(next=>{
          const record={key,date:s.date,slot:s.slot,ids:draft.ids.slice(),done:false,note:safe(draft.note),cook:draft.cook,by:seat}
          next.meals=next.meals.filter(x=>x.key!==key).concat([record])
        },()=>{delete this.drafts[key];Object.assign(s,{tab:1,board:0,popup:'',search:false,query:''})},'这顿安排好啦')
      case 'reviews':s.tab=2;s.rank=2;break
      case 'history':s.tab=1;s.board=1;s.popup='';break
      case 'board':s.board=+v;break
      case 'plan':s.date=val;s.slot=+extra;s.tab=0;s.cat=0;s.search=false;s.popup='';break
      case 'new':
        for(const d of M.days()){
          const slot=[0,1].find(i=>!db.meals.some(x=>x.key===d.date+'-'+i))
          if(slot!==undefined){s.date=d.date;s.slot=slot;break}
        }
        s.tab=0;s.cat=0;s.popup='';break
      case 'askFinish':s.orderKey=val;return this.open('finish')
      case 'finish':{
        const meal=db.meals.find(o=>o.key===s.orderKey)
        if(!meal||meal.done||meal.date>M.day())return this.say('这顿暂时无法完成')
        const changes=this.changesFor(meal)
        if(!(changes||meal).ids.length)return this.say('请先选菜')
        return this.save(next=>{
          Object.assign(next.meals.find(o=>o.key===meal.key),changes,{done:true})
        },()=>{delete this.drafts[meal.key];s.board=1;s.popup='pick'},'已记入吃过的次数')
      }
      case 'askDiscard':s.orderKey=val||key;return this.open('discard')
      case 'discard':
        return this.save(next=>{next.meals=next.meals.filter(o=>o.key!==s.orderKey||o.done)},
          ()=>{delete this.drafts[s.orderKey];s.popup=''},'已取消安排')
      case 'rank':s.rank=+v;break
      case 'pick':s.orderKey=v?val:'';return this.open('pick')
      case 'review':return this.review(val,extra)
      case 'rate':s.star=+v;break
      case 'photo':return this.addPhoto(val)
      case 'unphoto':s.rphotos.splice(+v,1);break
      case 'zoom':s.viewPhoto=val;break
      case 'unzoom':s.viewPhoto='';break
      case 'publish':{
        if(!safe(s.rtext)&&!s.rphotos.length)return this.say('写两句或添一张示例图吧')
        const existing=this.myReview(s.detailId,s.orderKey)
        const r={id:existing?existing.id:M.id(),mealKey:s.orderKey,dish:s.detailId,date:M.day(),by:seat,text:safe(s.rtext),stars:s.star,photos:s.rphotos.slice()}
        return this.save(next=>{next.reviews=[r].concat(next.reviews.filter(x=>x.id!==r.id))},
          ()=>{s.popup='detail'},'评价已保存')
      }
      case 'deleteReview':
        return this.save(next=>{next.reviews=next.reviews.filter(r=>!(r.id===s.reviewId&&r.by===seat&&!r.demo))},()=>{s.popup='detail'},'评价已删除')
      case 'editor':{
        const d=this.map[val]
        s.editId=d?d.id:''
        s.form=d?Object.assign({},d):{name:'',time:'',category:2,taste:'',photo:''}
        return this.open('editor')
      }
      case 'foodCat':s.form.category=+v;break
      case 'saveDish':{
        const f=s.form,name=safe(f.name),time=Number(f.time)
        if(!name)return this.say('给新菜起个名字吧')
        if(db.menu.some(d=>d.id!==s.editId&&d.name===name))return this.say('菜谱里已经有这道菜了')
        if(f.time&&(!Number.isInteger(time)||time<1||time>999))return this.say('时间请填 1 到 999 分钟')
        const entry={id:s.editId||M.id(),name,category:f.category,time:time||'',taste:safe(f.taste),photo:f.photo||''}
        return this.save(next=>{if(s.editId)next.menu=next.menu.map(d=>d.id===s.editId?entry:d);else next.menu.unshift(entry)},
          ()=>{s.popup='manage';s.cat=0;s.search=false},'菜谱保存好啦')
      }
      case 'remove':
        if(db.meals.some(o=>o.ids.includes(s.editId))||db.reviews.some(r=>r.dish===s.editId))return this.say('这道菜还有饭桌或评价记录，已保留')
        return this.save(next=>{
          next.menu=next.menu.filter(d=>d.id!==s.editId)
          next.likes=next.likes.map(ids=>ids.filter(id=>id!==s.editId))
        },()=>{s.popup='manage'},'已移除')
      case 'seat':
        this.seat=+v;this.say('现在是'+db.names[this.seat]);break
      case 'names':s.form={p0:db.names[0],p1:db.names[1]};return this.open('names')
      case 'saveNames':{
        const aliases=[safe(s.form.p0),safe(s.form.p1)]
        if(!aliases[0]||!aliases[1]||aliases[0]===aliases[1])return this.say('请填写两个不同的昵称')
        return this.save(next=>{next.names=aliases},()=>{s.popup=''},'昵称已保存')
      }
      case 'clean':return this.save(stripSamples,()=>{
        for(const meal of db.meals)if(meal.demo)delete this.drafts[meal.key]
        s.popup='';s.orderKey=''
      },'已清除示例餐次和评价')
    }
    this.draw()
  }
}
