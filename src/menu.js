const M = (()=>{
// 示范菜单。所有统计都从真实记录或可清除的示例饭桌、评价中计算。
// 分类和插画编号在历史记录中有引用，扩充时只在末尾追加。
const categories = ['全部','收藏','荤菜','素菜','海鲜','汤羹','主食','甜品','零食','饮品']
const dishes = [
  ['番茄炒蛋',3,10,'酸甜开胃'], ['红烧排骨',2,50,'浓油赤酱'],
  ['蒜蓉西兰花',3,12,'清爽脆嫩'], ['可乐鸡翅',2,30,'甜香软糯'],
  ['麻婆豆腐',2,20,'麻辣下饭'], ['青椒肉丝',2,15,'鲜香微辣'],
  ['虾仁滑蛋',4,10,'鲜嫩滑口'], ['清蒸鲈鱼',4,20,'葱香鲜美'],
  ['手撕包菜',3,10,'香辣爽脆'], ['酸辣土豆丝',3,15,'酸辣爽口'],
  ['玉米排骨汤',5,60,'清甜鲜香'], ['紫菜蛋花汤',5,8,'清淡暖胃'],
  ['扬州炒饭',6,15,'粒粒分明'], ['葱油拌面',6,12,'葱香浓郁'],
  ['草莓奶油蛋糕',7,80,'奶香绵密'], ['芒果西米露',7,25,'清甜冰爽'],
  ['豆豉鲮鱼油麦菜',4,10,'豉香爽脆'], ['红烧翅根',2,35,'酱香入味'],
  ['土豆炖牛腩',2,90,'软糯浓香'], ['宫保鸡丁',2,20,'酸甜微辣'],
  ['红烧肉',2,60,'酱香软糯'], ['鱼香肉丝',2,20,'酸甜微辣'],
  ['糖醋里脊',2,30,'外酥里嫩'], ['农家小炒肉',2,15,'椒香下饭'],
  ['地三鲜',3,25,'咸香软糯'], ['家常烧豆腐',3,15,'外焦里嫩'],
  ['香菇油菜',3,12,'清鲜爽口'], ['凉拌黄瓜',3,5,'蒜香爽脆'],
  ['蒜蓉粉丝虾',4,20,'蒜香鲜甜'], ['香煎带鱼',4,25,'咸香酥脆'],
  ['冬瓜丸子汤',5,25,'清甜鲜嫩'], ['菌菇豆腐汤',5,15,'菌香清鲜'],
  ['白米饭',6,30,'米香软糯'], ['番茄鸡蛋面',6,15,'酸甜汤浓'],
  ['猪肉白菜水饺',6,15,'皮薄多汁'], ['鲜肉馄饨',6,10,'鲜香滑嫩'],
  ['原味薯片',8,'','薄脆咸香'], ['爆米花',8,'','焦糖酥脆'],
  ['薯条',8,'','外酥里软'], ['脆海苔',8,'','鲜咸薄脆'],
  ['曲奇饼干',8,'','巧克力香'], ['每日坚果',8,'','混合果仁'],
  ['可乐',9,'','冰爽气泡'], ['橙味汽水',9,'','橙香清甜'],
  ['啤酒',9,'','麦香微苦'], ['柠檬汽水',9,'','酸甜气泡'],
  ['冰红茶',9,'','清凉茶香'], ['珍珠奶茶',9,'','奶香弹糯']
]
const words = [
  ['今天的番茄汁刚好够拌一碗饭，鸡蛋也嫩嫩的。','下次还想吃这个！记得多留一点汤汁。'],
  ['排骨炖得轻轻一咬就脱骨了，要给大厨加颗星。','最后一块留给你，我负责拌饭。','土豆吸饱了汤汁，跟排骨一样好吃。','多炖一会儿就更软啦。','糖色漂亮，奖励大厨少洗一个碗！'],
  ['脆脆的好吃，蒜末可以再多一点。','焯水时间刚刚好，颜色真漂亮。'],
  ['今天的鸡翅甜度刚好，连手指都想舔干净。','下次想要多撒点白芝麻。','冷了也好吃，忍不住又拿了一只。'],
  ['这个辣度我可以，太下饭了。'],['青椒还有点脆，配粥很香。'],
  ['虾仁好大一颗，鸡蛋很滑。'],['鱼肉超嫩，葱丝也好香。'],
  ['带一点点焦边，跟小时候吃的一样。'],['喜欢这个酸度，再加点辣就更好啦。'],
  ['玉米煮出了甜味，喝了两碗。'],['忙碌的一天，有这碗汤就很满足了。'],
  ['剩米饭大变身，冰箱里的小菜都用上了。'],['葱油太香啦，明天早上还想吃。'],
  ['我们一起做的第一块蛋糕！'],['冰一下更好吃，夏天的味道。']
]
const image = id => '/img/d' + id + '.jpg'
// 自建菜谱保留原 ID。匹配到同名插画时优先使用，用户自己的照片始终排第一。
const artByName = new Map(dishes.map(([name],i)=>[name,i+1]))
function picture(d) {
  if(d.photo)return d.photo
  const code=artByName.get(d.name) || (/^[1-9]\d*$/.test(d.id) && +d.id<=dishes.length ? d.id : 0)
  return code ? image(code) : '/img/mascot.png'
}
const pad = n => ('0'+n).slice(-2)
function day(offset=0) {
  const now = new Date()
  now.setDate(now.getDate()+offset)
  return [now.getFullYear(), pad(now.getMonth()+1), pad(now.getDate())].join('-')
}
function label(date) {
  return date===day() ? '今天' : date===day(1) ? '明天' : date===day(-1) ? '昨天' : (+date.slice(5,7)+'月'+ +date.slice(8)+'日')
}
function days() {
  const result = []
  for(let i=0;i<7;i++) {
    const date=day(i)
    result.push({date,main: label(date),sub:'周'+'日一二三四五六'[(new Date().getDay()+i)%7]})
  }
  return result
}
function sample() {
  const menu=dishes.map(([name,category,time,taste],i)=>({id:String(i+1),name,category,time,taste}))
  const meals=[], reviews=[]
  const sets=[
    [1,2,3],[4,9,12],[7,10,11],[1,2,16],[3,5,13],[1,8,15],
    [4,10,11],[1,6,12],[2,3,14],[1,7,9],[2,10,11],[1,4,12],
    [3,5,14],[1,2,9],[6,7,12],[1,4,10],[2,3,11],[1,8,13],
    [4,6,9],[1,2,3],[5,7,10],[1,3,4],[2,12,14],[1,6,11]
  ]
  sets.forEach((ids,i)=>{
    const date=day(-1-Math.floor(i/2)),slot=1-(i%2)
    meals.push({key:date+'-'+slot,date,slot,ids:ids.map(String),done:true,cook:(i+1)%3,note:'',by:i%2,demo:true})
  })
  const scores=[[5,5],[5,5,5,4,5],[4,5],[5,4,5],[4],[4],[4],[4],[4],[4],[4],[4],[4],[4],[4],[4]]
  scores.forEach((a,i)=>a.forEach((stars,j)=>{
    const id=String(i+1),m=meals.filter(x=>x.ids.includes(id))[j]
    reviews.push({id:'ex'+i+'-'+j,dish:id,by:(i+j)%2,stars,text:words[i][j],date:m.date,photos: i===1&&j===0 ? [image(id)] : [],demo:true})
  }))
  reviews.sort((a,b)=>b.date.localeCompare(a.date))
  return {names:['饭团','豆包'], menu,meals,reviews,likes:[['1','4','7','14'],['2','4','16']]}
}
function catalog(db,seat) {
  const totals={}
  db.menu.forEach(d=>{totals[d.id]={count:0,sum:0,n:0}})
  db.meals.forEach(m=>{if(m.done) m.ids.forEach(id=>{if(totals[id])totals[id].count++})})
  db.reviews.forEach(r=>{if(totals[r.dish]) {totals[r.dish].sum+=r.stars; totals[r.dish].n++}})
  return db.menu.map(d=>{
    const t=totals[d.id]
    return Object.assign({}, d, {pic:picture(d),count:t.count,
      rated:t.n, score:t.n?(t.sum/t.n).toFixed(1):'',liked:db.likes[seat].includes(d.id),categoryName:categories[d.category]})
  })
}
function id() { return 'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6) }
return {categories,day,days,label,sample,catalog,id}
})()
