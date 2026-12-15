const assert=require('node:assert/strict')
require('./android/src/main/assets/routes.js')
assert.equal(dailyKey(new Date('2026-12-15T20:59:59Z')),'20261215')
assert.equal(dailyKey(new Date('2026-12-15T21:00:00Z')),'20261216')
let region=-1
for(let j=0;j<1000;j++){
 const a=makeVoyage(j),b=makeVoyage(j)
 const f=newFreeVoyage(region)
 assert.notEqual(f.route.stage(0).region,region)
 region=f.route.stage(0).region
 for(let i=0;i<30;i++){
 const k=a.stage(i)
 assert.deepEqual(k,b.stage(i))
 if(i)for(const field of ['region','weather'])assert.notEqual(k[field],a.stage(i-1)[field])
 }
 let prev={x:200,d:540},events=[]
 for(let i=1;i<=120;i++){
 const g=a.next(prev)
 assert.deepEqual(g,b.next(prev))
 assert.ok(g.x>=85&&g.x<=315)
 assert.ok(Math.abs(g.x-prev.x)<=Math.round(100+32*Math.max(0,Math.min(1,(i-10)/50))))
 assert.equal(g.place,(g.x+prev.x)/2)
 assert.ok(!g.rock||Math.abs(g.rock-g.place)>=(g.kind==='Gemi'?106:95))
 assert.ok(!g.event||!prev.event)
 if(g.event)events.push(g.event)
 if(i%12===0){assert.deepEqual(events.sort(),['nitro','nitro','ramp','ramp','tunnel']);events=[]}
 prev=g
 }
}
console.log('PASS: 120000 gates, 30000 stage pairs, UTC+3, free route repeats')
