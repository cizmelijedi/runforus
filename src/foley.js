// Short, non-musical one-shots at a fixed rate. Cache the samples and keep the
// generator independent of the patrol and question random number streams.
const rate=24000,bank=new Map()
export function waveform(key){
 if(bank.has(key))return bank.get(key)
 const data=new Float32Array(Math.floor(rate*(key==='meow'?.61:.47)))
 let rng=812
 const noise=()=>((rng=rng*16807%2147483647)/2147483647)*2-1
 function hit(at,hz,fall,decay,level,grain=0,filter=.1){
  let low=0,phase=0
  for(let j=Math.floor(at*rate),k=0;j<data.length;j++,k++){
   const t=k/rate,u=t*decay
   if(u>9)break
   const f=hz*(1+fall*Math.exp(-u))
   phase+=Math.PI*2*f/rate;low+=(noise()-low)*filter
   const a=(1-grain)*(Math.sin(phase)+.21*Math.sin(phase*2.314)) +grain*low*2.29
   data[j]+=a*level*Math.exp(-u)*(1-Math.exp(-t*1060))
  }
 }
 function knock(t=0,n=116){hit(t,n,.79,26,.258,.45,.31)}
 switch(key){
  case 0: knock();hit(.038,188,.12,16,.24,.99,.14);hit(.118,528,-.61,23,.119,.92,.488);break // bag
  case 1: knock(0,133);knock(.201,178);hit(.015,944,-.15,40,.082,.78,.55);break
  case 2: knock();for(let j=0;j<5;j++)hit(.025+j*.029,300,1,56,.112,.98,.612);break
  case 3: for(let j=0;j<6;j++)hit(j*.044,1210,.8,22,.118,.99,.32);knock(.09,186);break
  case 4: knock();hit(.042,628,1.1,17,.127,.08);hit(.163,1167,-.36,24,.127,.13);break
  case 5: hit(0,106,.7,14,.214,.78,.089);hit(.046,789,-.58,14,.082,.049);break
  case 6: knock(0,298);hit(.077,186,.67,21,.171,.79,.26);break
  case 7: knock(0,91);hit(.022,206,.83,21,.205,.85,.097);knock(.132,118);break
  case 8: for(let i=0;i<4;i++)hit(.067*i,354+108*i,-.61,27,.107,.12);knock(.004,215);break
  case 9: for(let i=0;i<8;i++)hit(.016*i,482+i*71,.048,84,.1,.53,.39);knock(.083,258);break
  case 10: hit(.02,522,2.8,11,.127,.32);hit(0,122,.3,10,.224,.96,.19);knock(.15);break
  case 11: knock(0,267);for(const f of [1228,2134,3447])hit(.039,f,0,10,.089);hit(.162,1510,.04,14,.069);break
  case 'meow':{
   let phase=0
   for(let j=0;j<data.length;j++){
    const s=j/data.length,q=Math.sin(Math.PI*s)
    const freq=391+271*Math.sin(Math.PI*Math.pow(s,.67))-97*s+8*Math.sin(s*36)
    phase+=freq*2*Math.PI/rate
    data[j]=.13*Math.pow(q,.7)*(Math.sin(phase)+(.39+.19*q)*Math.sin(2*phase)+.24*q*Math.sin(3*phase)+.11*Math.sin(4*phase)+.029*noise())
   }
   break
  }
  case 'yes':hit(0,654,-.57,14,.16);hit(.057,1248,-.37,13,.131);hit(.09,2400,0,9,.044);break
  case 'no':hit(0,166,.91,18,.139,.206);hit(.084,127,.87,22,.105);break
 }
 for(let i=0;i<48;i++)data[data.length-1-i]*=i/48
 bank.set(key,data);return data
}
export function foley(ctx,key){
 if(!ctx||ctx.state!=='running')return
 try{
  const samples=waveform(key)
  const src=ctx.createBufferSource(),buffer=ctx.createBuffer(1,samples.length,rate)
  buffer.getChannelData(0).set(samples);src.buffer=buffer;src.connect(ctx.destination);src.start()
 }catch{}
}
