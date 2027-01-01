const {execFileSync}=require('node:child_process')
const record=require('./film.cjs')
;(async()=>{
 if(!process.argv.includes('--use-stills'))await record(true)
 execFileSync('montage',['stills/room0.jpg','stills/choice2.jpg','stills/act4.jpg','stills/ears.jpg','-background','#081e37','-tile','2x2','-geometry','960x450+3+3','-strip','-depth','8','release/Prop-Panic-Phase-12.png'])
})()
