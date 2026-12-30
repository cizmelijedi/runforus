import {skyMoves,skyTask} from './sky.js';
import {cityMoves,cityTask} from './city.js';
export const routes=[
 {name:'Galata Rooftops',types:['fork','listen','wall','gap','spell','fork'],info:'Tram roofs, ferry lifts and tower balconies'},
 {name:'Bosphorus Express',types:['fork','sort','halves','listen','tram','spell','wall'],info:'Sky rails, market awnings and cable cars'},
 {name:'Summit Sprint',types:['clue','repair','listen','sort','delivery','wall','gap','spell'],info:'Clock lifts, air mail and a balloon ascent'}
];
export const teams=[['Gryffindor','#e5383b','flame'],['Hufflepuff','#f5b616','swirl'],['Slytherin','#23a55a','leaf'],['Ravenclaw','#2f8fe8','wave']];
const pick=a=>a[Math.floor(a.length*Math.random())];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>s.trim().toLowerCase().replace(/[.,!?…]/g,'');
function step(prompt,answer,options,other={}){const items=shuffle([...new Set(options.filter(o=>o!==answer))]);
 const limit=Math.max(answer.length,...items.slice(0,2).map(x=>x.length))>23?1:2;
 const choices=shuffle([answer,...items.slice(0,limit)]);return {prompt,answer,choices,...other}}
const title={fork:'Split paths',listen:'Ferry call',wall:'Sentence climb',gap:'Broken bridge',spell:'Flying letters',sort:'Bazaar dash',tram:'Sky tram',repair:'Clock repair',halves:'Galata zipline',clue:'Landmark hunt',delivery:'Secret delivery'};
export const events=[...skyMoves,...cityMoves,
 ['hook','Grappling Hook','Match endings, swing and release'],
 ['train','Sentence Express','Couple the carriages in order'],
 ['smash','Grammar Smash','Break a brick and fit the repair'],
 ['magnet','Magnetic Scarf','Catch only the matching cargo']
];
const orders=[['hook','train','smash','magnet'],['train','magnet','hook','smash'],['smash','hook','magnet','train']];
function newTask(d,type,level){
 const [,name,note]=events.find(a=>a[0]===type);
 let steps=[],summary='',pieces=[],target,order;
 if(type==='hook'){
  const h=pick(d.halves.filter(t=>t.start.length<=42&&t.end.length<=34&&t.wrongEndings.filter(v=>v.length<=34).length>=2));
  const wrong=shuffle(h.wrongEndings.filter(v=>v.length<=34));
  const end=h.end.replace(/^…/,'');
  const choices=shuffle([end,...wrong.slice(0,level&&[...wrong,h.end].every(v=>v.length<24)?2:1).map(v=>v.replace(/^…/,''))]);
  summary=h.start.replace(/…$/,'')+' '+end;
  steps=[{prompt:h.start,choices,answer:end}];
 }else if(type==='train'){
  let rows=d.sentences.filter(t=>t.tr&&t.blocks.length>=3&&t.blocks.length<=4&&t.blocks.every(b=>b.length<=(t.blocks.length===4?11:14))&&new Set(t.blocks).size===t.blocks.length&&t.blocks.join(' ')===t.answer);
  let hard=rows.filter(t=>t.blocks.length===4);
  const row=pick(level&&hard.length?hard:rows.filter(t=>t.blocks.length===3));
  order=row.blocks;pieces=shuffle(order);summary=row.answer;
  if(pieces.join(' ')===summary)pieces.unshift(pieces.pop());
  const alt=[pieces.join(' '),[...row.blocks.slice(1),row.blocks[0]].join(' ')];
  steps=[{prompt:row.tr,choices:shuffle([...new Set([summary,...alt])]),answer:summary}];
 }else if(type==='smash'){
  const row=pick(d.repairs.filter(t=>t.prompt.split('___').every(u=>u.trim()&&u.length<=22)&&t.prompt.length+t.broken.length<=48&&t.broken.length<=12&&t.answer.length<=12&&t.options.filter(o=>o!==t.broken&&o.length<=13).length>1));
  const [a,b]=row.prompt.split('___').map(v=>v.trim());
  pieces=[a,row.broken,b];
  // Vary the position of the cracked phrase. Never mark the faulty brick in advance.
  const before=a.split(' '),after=b.split(' ');
  const split=[];
  if(before.length>=2)split.push('before');
  if(after.length>=2)split.push('after');
  const side=pick(split);
  if(side==='before')pieces.splice(0,1,before.slice(0,-1).join(' '),before.at(-1));
  if(side==='after')pieces.splice(2,1,after[0],after.slice(1).join(' '));
  target=side==='before'?2:1;
  summary=row.fullCorrect;
  const bad=row.prompt.replace('___',row.broken);
  steps=[{prompt:'Find the mistake. '+bad,choices:[...pieces],answer:row.broken},
    {prompt:row.prompt,answer:row.answer,choices:shuffle(row.options.filter(o=>o!==row.broken&&o.length<=13))}];
 }else{
  const compact=v=>v.length<=15;
  const c=pick(d.categories.filter(x=>x.yes.filter(compact).length>=3&&x.no.filter(compact).length>=3));
  const yes=shuffle(c.yes.filter(compact)).slice(0,3),no=shuffle(c.no.filter(compact)).slice(0,level?3:2);
  const items=shuffle([...yes,...no]);
  if(items.slice(0,3).every(t=>yes.includes(t))||items.slice(0,3).every(t=>no.includes(t)))[items[1],items[3]]=[items[3],items[1]];
  summary=c.title+' · '+yes.join(', ');
  steps=items.map(label=>({label,group:c.title,prompt:c.title+' · '+label,choices:['Catch','Pass'],answer:yes.includes(label)?'Catch':'Pass'}))
 }
 return {type,title:name,note,steps,summary,pieces,target,order,wrong:false,action:true}
}


export function makeTasks(d,level,opening=false,practice='',rotation=0,grade=5,challenge=false){
 const used=new Set();
 const make=type=>skyMoves.some(c=>c[0]===type)?skyTask(d,type,level,grade,challenge,used):cityMoves.some(c=>c[0]===type)?cityTask(type,level,grade,challenge):newTask(d,type,level);
 if(practice)return [make(practice)];
 const actions=orders[level].map((_,i,arr)=>newTask(d,arr[(i+rotation)%arr.length],level));
 const sky=skyMoves.map((_,i)=>make(skyMoves[(i+rotation)%4][0]));
 const fresh=list=>{const possible=list.filter(x=>!used.has(x[0]));const v=pick(possible.length?possible:list);used.add(v[0]);return v};
 const city=cityMoves.map((_,i)=>make(cityMoves[(i+level+rotation)%4][0]));
 const rooftops=routes[level].types.map((type,index)=>{
 let steps=[],summary='',note='';
 const short=d.words.filter(([en,tr])=>en.length<=14&&tr.length<=21);
 if(type==='fork'||type==='listen'){
  const listen=type==='listen',start=opening&&!index&&d.words.some(([w,t])=>w==='tower'&&t==='kule');
  const [en,tr]=start?['tower','kule']:fresh(short.filter(([en])=>!listen||d.audio[en]));used.add(en);
  const alt=shuffle(short.filter(([a,b])=>norm(en)!==norm(a)&&norm(tr)!==norm(b)&&!d.words.some(([e,t])=>norm(e)===norm(a)&&norm(t)===norm(tr))));
  const answer=listen?tr:en, others=start?['bridge']:alt.map(v=>v[+listen]).slice(0,level===2?2:1);
  steps=[step(listen?'Which word did you hear?':tr,answer,others,listen?{audio:en}:{})];summary=en+'  ·  '+tr;
  note=listen?'Listen and choose the Turkish meaning':'Land on the English word';
 }else if(type==='wall'){
  const row=pick(d.sentences.filter(s=>s.tr&&s.blocks.length>=3&&s.blocks.length<=4&&s.blocks.every(b=>b.length<=(s.blocks.length===4?11:14))&&new Set(s.blocks).size===s.blocks.length));
  const blocks=shuffle(row.blocks);summary=row.answer;note='Climb in sentence order';
  steps=row.blocks.map((word,i)=>({prompt:row.tr,answer:word,choices:blocks.filter(v=>!row.blocks.slice(0,i).includes(v)),built:row.blocks.slice(0,i).join(' ')}));
 }else if(type==='spell'){
  const [en,tr]=fresh(d.words.filter(([a])=>/^[a-zA-Z]{3,6}$/.test(a)));
  const word=en.toUpperCase();summary=en+'  ·  '+tr;note='Spell the English word';
  steps=Array.from(word,(letter,i)=>step(tr,letter,shuffle(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ').filter(l=>l!==letter)).slice(0,2),{built:word.slice(0,i)+'_'.repeat(word.length-i),spelling:true}));
 }else if(type==='sort'){
  const c=pick(d.categories);note='Pick one item in the category';summary=c.title;
  const wrong=shuffle(c.no.filter(a=>!c.yes.includes(a)));
  steps=shuffle(c.yes).slice(0,3).map((a,i)=>step(c.title,a,[wrong[i%wrong.length],wrong[(i+1)%wrong.length]]));
  summary+='  ·  '+steps.map(s=>s.answer).join(', ');
 }else if(type==='tram'){
  const ids=pick(d.questionMatchGroups),group=ids.map(id=>d.questionMatches.find(q=>q.id===id));
  note='Match each passenger to a reply';steps=shuffle(group).map(q=>step(q.prompt,q.answer,group.map(t=>t.answer)));summary=steps.map(s=>s.answer).join('  ·  ');
 }else if(type==='halves'){
  const h=pick(d.halves);steps=[step(h.start,h.end,h.wrongEndings)];summary=h.start.replace(/…/,'')+' '+h.end.replace(/…/,'');note='Find the ending and ride the zipline';
 }else{
  const repair=type==='repair',gap=type==='gap';
  let list=gap?d.gaps:repair?d.repairs:type==='clue'?d.descriptions:d.questions.filter(a=>a.familyId);
  if(!list?.length)list=d.questions;
  const r=pick(list),p=r.prompt||r.clue;
  steps=[step(repair?p.replace('___','['+r.broken+']'):p,r.answer,r.options)];
  note=gap?'Fill the gap to fix the bridge':repair?'Replace the word in brackets':type==='clue'?'Solve the clue':'Read the message and choose';
  summary=gap||repair?p.replace('___',r.answer):r.answer;
 }
 if(steps.some(s=>!s.answer||!s.prompt||s.choices.length<(type==='wall'?1:2)||s.choices.some(v=>!v)))throw Error('Incomplete challenge '+type);
 return {type,title:title[type],note,steps,summary,index,wrong:false};
 });
 // Open with Sky Adventures. Replay rotates the first activity.
 return [...sky,...city,...rooftops.flatMap((row,i)=>i<actions.length?[actions[i],row]:[row])];
}
export function reviewStep(miss){const s=miss.step;return {...s,choices:shuffle(s.choices)}}
export function section(n,level,speed,isLast=false,short=false){
 const items=[],coins=[],gaps=[];let count=short?(n===0?1:level===2?3:2):isLast?3:(n===0?2:3)+level;
 const kinds=['box','rail','skip','arch','box','skip','rail','arch','box','skip','arch'];
 let z=0;
 for(let j=0;j<count;j++){
 z+=(j?1.96:2.65)*speed;
 let kind=kinds[(j+3*n+level)%kinds.length],lane=0;
 if(kind==='box')lane=j===0?0:pick([-1,0,1]);
 if(kind==='skip')gaps.push([z-1.03,z+1.03]);
 if(kind==='box'&&level===2&&j>0)items.push({kind,lane:(lane?0:1),z});
 items.push({kind,lane,z});
 let safe=kind==='box'?(level===2&&j>0?(lane?-lane:-1):pick(lane===0?[-1,1]:[0])):pick([-1,0,1]);
 for(let k=-2;k<=2;k++){
 const h=kind==='rail'||kind==='skip'?0.8+Math.max(0,1.45-Math.abs(k)*.48):kind==='arch'?.48:.92;
 coins.push({z:z+k*1.28,x:safe*2.35,y:h,taken:false})}
 }
 return {items,coins,gaps,end:z+speed*1.7,passed:0};
}
