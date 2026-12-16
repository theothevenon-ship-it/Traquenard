import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rehearsal} from '../solo.js'
import {catalog} from '../party.js'
test("Répétition à douze, toutes les affaires, DM et bilan",()=>{
for(let iter=0;iter<10;iter++){
const sim=rehearsal()
let s=sim.dispatch("state")
assert.equal(s.players.length,12)
assert.equal(s.task.title,"Sans décence")
assert.equal(s.kinds.length,Object.keys(catalog).length)
for(let [kind] of s.kinds){
 s=sim.dispatch("next",{kind})
 assert(s.task,kind)
 if(kind==="swap")for(let i=0;i<2;i++)s=sim.dispatch("advance")
 if(kind==='rat')assert.equal(s.task.options[1],"Trahir en dévoilant le plan")
 const first=s.task.id
 for(let tries=0; tries<12&&s.task;tries++){
 const m=s.task,o=m.options
 if(!o.length||m.done){s=sim.dispatch("advance");continue}
 const value=m.count?o.slice(0,m.count):o==='list'?['terre','Mars','jupiter','Uranus','Venus']:o==='number'?20:o==='long'||o==='text'?'ma petite entreprise':o==='reaction'?250:o.at(-1)
 s=sim.dispatch("answer",{event:m.id,version:m.version,value})
 }
 assert.equal(s.task,null,kind)
 assert.equal(s.paper[0].id,first,kind)
 assert.equal(s.result.id,first,kind)
}
s=sim.dispatch("chat",{to:2,text:"Chut",nonce:"test"})
assert.equal(s.messages.length,2)
assert.equal(s.messages[1].from,2)
let again=rehearsal(JSON.parse(sim.save()))
assert.equal(again.dispatch('state').paper.length,s.paper.length)
assert.equal(again.dispatch("end").phase,"end")
}})
