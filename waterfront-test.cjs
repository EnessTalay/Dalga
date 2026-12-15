const T=require('./android/src/main/assets/three.min.js')
const assert=require('node:assert/strict')
const src=require('fs').readFileSync('android/src/main/assets/extras.js','utf8')
const world=new T.Group()
const update=new Function(src+'\nreturn makeWaterfront')()(T,world)
const body=world.children[0],a=body.instanceMatrix.array
assert.equal(world.children.length,3)
update(0,true,0)
let n=0
for(let t=0;t<20000;t+=2){
 const region=t%1000<500?4:2
 const prev=a.slice()
 update(t,false,region)
 for(let i=0;i<a.length;i+=48){
 if(prev[i+13]>0&&prev[i+14]<20){
 assert.equal(prev[i],a[i])
 assert.equal(prev[i+12],a[i+12])
 assert.ok(Math.abs(a[i+14]-prev[i+14]-2)<0.0001)
 n++
 }
 }
 if(t%1000>770)assert.equal(body.visible,false)
 if(t%1000===300)assert.equal(body.visible,true)
}
assert.ok(n>100000)
console.log('PASS continuous house positions',n)
