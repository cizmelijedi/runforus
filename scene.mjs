import {build} from './src/room.js'
import fs from 'node:fs'
const {V,N,C,I,solid,parts,targets,cards,skyBegin}=build(true)
console.log(V.length/3,'vertices',I.length/3,'tri',solid.length,'collision',parts,targets.length,[...new Set(targets.map(t=>t.name))])
const bytes=t=>Buffer.from(t.buffer)
fs.writeFileSync('env.dat',Buffer.concat([bytes(new Uint32Array([V.length/3,I.length/3,skyBegin,parts[parts.length-2].to/3])),...([V,N,C].map(x=>bytes(Float32Array.from(x)))),bytes(Uint32Array.from(I))]))
fs.writeFileSync('roster.json',JSON.stringify({targets,cards,solid,parts},null,1))
