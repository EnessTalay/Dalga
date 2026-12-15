const vm=require('vm'),fs=require('fs'),ctx={}
vm.runInNewContext(fs.readFileSync('android/src/main/assets/helm.js','utf8'),ctx)
const prev=(x,v,target,dt)=>{v+=(Math.max(-490,Math.min(490,(target-x)*15))-v)*(1-Math.exp(-19*dt));return [x+v*dt,v]}
for(const fn of [prev,ctx.helm]){
 let x=200,v=0,peak=0,arrived=0
 for(let j=1;j<=60;j++){
 ;[x,v]=fn(x,v,320,1/60);peak=Math.max(peak,x-320)
 if(!arrived&&x>=304)arrived=j
 }
 console.log(fn.name,'overshoot',peak,'within center ms',arrived*1000/60)
 x=200;v=490
 for(let k=0;k<60;k++){
 ;[x,v]=fn(x,v,65,1/60)
 if(x<=81){console.log('reversal ms',(k+1)*1000/60);break}
 }
}
