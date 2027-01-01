// The bank is independent of the map and station artwork. A pack can supply
// new conversations, four-part sentences and [English, Turkish] pairs.
// Each print run contains two jams. The fourth entry of each row is the
// misprint before shuffling. The sorter uses two shelf names and four books.
export const extras={
 press:[
  [['Fruits','apple','pear','grape','carrot'],['School supplies','ruler','pen','eraser','pillow']],
  [['Animals','goat','rabbit','horse','kitchen'],['Buildings','school','hospital','cinema','bicycle']],
  [['Days','Friday','Monday','Sunday','June'],['Months','April','May','July','winter']],
  [['Clothes','coat','scarf','skirt','spoon'],['Body parts','elbow','knee','shoulder','glove']],
  [['Sports','tennis','football','hockey','cooking'],['Meals','breakfast','lunch','dinner','pencil']],
  [['Vehicles','bus','train','car','bridge'],['Rooms','kitchen','bedroom','bathroom','garden']],
  [['Family members','uncle','aunt','cousin','teacher'],['Jobs','doctor','artist','pilot','parent']],
  [['Past tense','went','found','took','bring'],['Present tense','reads','walks','sings','wrote']],
  [['Question words','where','when','why','with'],['Subject pronouns','he','they','we','her']],
  [['School subjects','English','maths','science','lunchtime'],['Weather','windy','foggy','rainy','sleepy']],
  [['Feelings','happy','angry','excited','square'],['Colours','yellow','purple','blue','round']],
  [['Furniture','desk','chair','sofa','window'],['Kitchen tools','knife','fork','spoon','sock']]
 ],
 shelves:[
  ['Animals','Food','turtle','rabbit','bread','cheese'],
  ['Clothes','Furniture','sweater','jacket','shelf','table'],
  ['Sports','Music','swimming','tennis','violin','drum'],
  ['Places','People','library','museum','dentist','driver'],
  ['School','Weather','classroom','textbook','sunny','cloudy'],
  ['Fruit','Drinks','peach','melon','tea','milk'],
  ['Singular','Plural','child','woman','mice','feet'],
  ['Regular verbs','Irregular verbs','play','open','see','go'],
  ['Past tense','Future tense','I walked','She ran','I will sing','We will go'],
  ['Countable','Uncountable','pencil','banana','rice','water'],
  ['Adjectives','Adverbs','brave','quiet','slowly','happily'],
  ['Comparatives','Superlatives','bigger','better','fastest','best']
 ]
}
function printOrSort(type,data,random){
 const press=type===3,n=press?2:4
 const orders=Array.from({length:press?2:1},()=>shuffle([0,1,2,3],random))
 const used=[]
 let mistakes=0
 return {type,data,n,orders,used,joined:[],focus:-1,
  get done(){return used.length===n},get mistakes(){return mistakes},
  get page(){return Math.min(used.length,n-1)},
  get subject(){return press?data[this.page][0]:data[orders[0][this.page]+2]},
  label(i){return press?data[this.page][orders[this.page][i]+1]:data[i]},
  disabled(){return this.done},
  pick(i){
   if(this.done||!Number.isInteger(i)||i<0||i>=(press?4:2))return 'ignore'
   const ok=press?orders[this.page][i]===3:Math.floor(orders[0][this.page]/2)===i
   if(!ok){mistakes++;return 'wrong'}
   used.push(i)
   return this.done?'done':'right'
  }
 }
}

export const school={
 ...extras,
 calls:[
  {to:'Library',at:[-.43,13.25],pairs:[['Where is my book?','In the library.'],['What colour is it?','It’s blue.'],['Whose book is it?','It’s mine.']]},
  {to:'Courtyard',at:[7.6,25.7],pairs:[['Where is the match?','In the courtyard.'],['When does it start?','At two o’clock.'],['What are we playing?','Football.']]},
  {to:'Art room',at:[11.45,16.8],pairs:[['What do you need?','A paintbrush.'],['Where are you?','In the art room.'],['How many do you need?','Just one.']]},
  {to:'Science lab',at:[15.2,2.25],pairs:[['Where is the robot?','In the science lab.'],['Can it walk?','Yes, it can.'],['Who built it?','My sister did.']]},
  {to:'Library',at:[-.43,13.25],pairs:[['How do I get there?','Turn left.'],['Where are we going?','To the library.'],['Who is coming?','My friends.']]},
  {to:'Art room',at:[11.45,16.8],pairs:[['What are you drawing?','A funny cat.'],['Where is your bag?','In the art room.'],['Is the cat asleep?','No, it isn’t.']]}
 ],
 bolts:[
  ['The key','is','under','the desk.'],['Can','you','open','the door?'],
  ['My sister','has','a red','pencil case.'],['The robot','is','behind','the door.'],
  ['We','are playing','in','the courtyard.'],['Where','did','you','hide?'],
  ['I','can hear','someone','coming.'],['Please','put','the book','back.'],
  ['There','are','two','windows.'],['He','doesn’t','like','running.'],
  ['Why','are','you','whispering?'],['I','left','my bag','at home.'],
  ['The ball','rolled','across','the floor.'],['They','are looking','for','the key.'],
  ['She','can','run','very fast.'],['Who','is','knocking','on the door?']
 ],
 mixes:[
  [['key','anahtar'],['door','kapı'],['window','pencere']],
  [['hide','saklanmak'],['run','koşmak'],['wait','beklemek']],
  [['under','altında'],['behind','arkasında'],['next to','yanında']],
  [['quiet','sessiz'],['loud','gürültülü'],['fast','hızlı']],
  [['turn left','sola dön'],['turn right','sağa dön'],['go straight','düz git']],
  [['book','kitap'],['pen','kalem'],['desk','sıra']],
  [['red','kırmızı'],['green','yeşil'],['blue','mavi']],
  [['upstairs','üst katta'],['outside','dışarıda'],['inside','içeride']],
  [['scared','korkmuş'],['excited','heyecanlı'],['tired','yorgun']],
  [['morning','sabah'],['evening','akşam'],['night','gece']],
  [['slowly','yavaşça'],['quickly','hızlıca'],['quietly','sessizce']],
  [['sunny','güneşli'],['rainy','yağmurlu'],['windy','rüzgârlı']]
 ]
}
export const devices=[
 {id:0,type:0,x:5.722,z:-1.362,side:1,area:4,name:'Intercom',where:'Main hall',action:'Draw Mr. Saymaz away',range:3.92},
 {id:1,type:1,x:9.48,z:1.285,side:-1,area:4,name:'Secret locker',where:'Near 6-C',action:'Open a route to the library doors',range:2.98},
 {id:2,type:1,x:5.72,z:13.67,side:1,area:4,name:'Secret locker',where:'Near the library',action:'Open a route back to 6-C',range:2.98},
 {id:3,type:2,x:11.145,z:.5,side:1,area:1,name:'Mist mixer',where:'Science lab',action:'Become invisible for 12 seconds',range:3.15},
 {id:4,type:3,x:11.16,z:13.42,side:1,area:3,name:'Copy press',where:'Art room (7‑A)',action:'Find odd words to print two decoys',range:2.82},
 {id:5,type:4,x:-4.59,z:13.2,side:1,area:2,name:'Book sorter',where:'Library',action:'Sort books for 20 seconds of quiet steps',range:2.14}
]
export const types=['Intercom','Secret locker','Mist mixer','Copy press','Book sorter']
export function approach(d){return {x:d.x+d.side*.94,z:d.z,at:[d.x+d.side*.94,.4,d.z],station:d.id}}
function shuffle(a,random){
 const b=[...a]
 for(let i=b.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
export function puzzle(type,data,random=Math.random){
 if(type>=3)return printOrSort(type,data,random)
 const n=type===1?4:3
 const seq=Array.from({length:n},(_,i)=>i),order=shuffle(seq,random)
 if(order.every((v,i)=>v===i))order.push(order.shift())
 const requests=type===2?shuffle(seq,random):seq
 if(type===2&&order.every((v,i)=>v===requests[i]))order.push(order.shift())
 const used=[],joined=[]
 let focus=-1,mistakes=0,lastQuestion=-1
 function pick(id){
  if(used.length===n||!Number.isInteger(id)||id<0||id>=(type===0?6:n)||used.includes(id))return 'ignore'
  if(type===0){
   if(focus<0||Math.floor(focus/3)===Math.floor(id/3)){
    focus=focus===id?-1:id
    return 'select'
   }
   const left=Math.min(id,focus),right=Math.max(id,focus)
   lastQuestion=left
   if(order[right-3]!==left){mistakes++;return 'wrong'}
   joined.push([left,right]);used.push(left);focus=-1
  }else{
   if(order[id]!==requests[used.length]){mistakes++;return 'wrong'}
   used.push(id)
  }
  return used.length===n?'done':'right'
 }
 return {type,data,order,requests,used,joined,n,
  get lastQuestion(){return lastQuestion},get focus(){return focus},get mistakes(){return mistakes},get done(){return used.length===n},
  disabled(id){return used.includes(id)||joined.some(pair=>pair[1]===id)},
  label(id){
   if(type===0)return id<3?data.pairs[id][0]:data.pairs[order[id-3]][1]
   if(type===1)return data[order[id]]
   return data[order[id]][0]
  },
  pick(id){return this.disabled(id)?'ignore':pick(id)}
 }
}
export class Stations{
 constructor(bank=school,random=Math.random){
  this.bank=bank;this.random=random
  this.reset()
 }
 reset(){
  this.cool=[0,0,0,0,0];this.opened=false;this.unfinished=[];this.wins=[0,0,0,0,0];this.rides=0
  this.decks??=[this.bank.calls,this.bank.bolts,this.bank.mixes,this.bank.press,this.bank.shelves].map(a=>this.bank.id?shuffle(a,this.random):[a[0],...shuffle(a.slice(1),this.random)])
 }
 tick(dt){for(let i=0;i<this.cool.length;i++)this.cool[i]=Math.max(0,this.cool[i]-dt)}
 nearest(x,z,area,priority){
  let best=-1,score=Infinity
  for(const d of devices){
   if(d.area!==area||(x-d.x)*d.side<-.18)continue
   let r=Math.hypot(x-d.x,z-d.z)
   if(r>d.range)continue
   if(d.id===priority)return d.id
   if(r<score){score=r;best=d.id}
  }
  return best
 }
 begin(type){
  if(this.cool[type]||type===1&&this.opened)return null
  const deck=this.decks[type]
  if(!deck.length)deck.push(...shuffle([this.bank.calls,this.bank.bolts,this.bank.mixes,this.bank.press,this.bank.shelves][type],this.random))
  return this.unfinished[type]??=puzzle(type,deck.shift(),this.random)
 }
 award(p,h){
  const type=p.type
  if(!p.done||this.unfinished[type]!==p)return false
  this.unfinished[type]=null;this.wins[type]++
  this.cool[type]=[28,0,32,22,32][type]
  if(type===0)h.radio(p.data)
  if(type===1)this.opened=true
  if(type===2)h.mist()
  if(type===3)h.copies+=2
  if(type===4)h.quiet=20
  return true
 }
}
