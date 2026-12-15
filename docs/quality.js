// Batch rigid geometry in local space. Glass, textures and emissive details stay separate.
function batchRigid(T,root){
 const buckets=new Map()
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert()
 root.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||m.children.length||!m.material.isMeshStandardMaterial)return
  const mat=m.material
  if(mat.map||mat.transparent||mat.emissive.getHex())return
  const key=[mat.metalness,mat.roughness,mat.side,mat.flatShading].join('/')
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(m)
 })
 for(const items of buckets.values()){
  if(items.length<2)continue
  const pos=[],norm=[],rgb=[]
  for(const m of items){
   const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld))
   const p=geo.attributes.position,n=geo.attributes.normal,col=m.material.color
   for(let i=0;i<p.count;i++){
    pos.push(p.getX(i),p.getY(i),p.getZ(i));norm.push(n.getX(i),n.getY(i),n.getZ(i));rgb.push(col.r,col.g,col.b)
   }
   m.removeFromParent();geo.dispose()
  }
  const g=new T.BufferGeometry(),mat=items[0].material.clone()
  mat.vertexColors=true;mat.color.setHex(0xffffff)
  for(const [k,v] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
  root.add(new T.Mesh(g,mat))
 }
}
const perf={ratio:1,fps:0,calls:0,tris:0,slow:0,time:0,frames:0,interval:0,fast:0}
function sampleFrame(dt){
 if(mode!=='run'||!dt)return
 if(trial&&stats.metrics){trial.seconds+=dt;trial.frames++;if(dt>.05)trial.stalls++}
 perf.frames++;perf.time+=dt;perf.interval+=dt
 if(dt>.05)perf.slow++
 if(perf.interval<1)return
 perf.fps=Math.round(perf.frames/perf.interval)
 if(perf.fps<28){perf.ratio=Math.max(.65,perf.ratio-.12);perf.fast=0}
 else if(perf.fps>52&&++perf.fast>=4){perf.ratio=Math.min(1,perf.ratio+.06);perf.fast=0}
 else if(perf.fps<=52)perf.fast=0
 perf.frames=0;perf.interval=0
 if(stats.metrics)$('#metrics').textContent=perf.fps+' FPS · '+Math.round(perf.ratio*100)+'% · '+perf.calls+' çizim'
}
let trial=null
function newTrial(){
 trial={frames:0,seconds:0,stalls:0,nitro:0,normal:0,missN:0,miss:0,bumpN:0,bump:0}
 perf.interval=perf.frames=0
}
function trialResult(){
 if(!trial||!stats.metrics||!trial.frames)return
 const a=trial
 stats.lastTrial='Son yarış · '+Math.round(a.frames/a.seconds)+' FPS · '+a.stalls+'/'+a.frames+' uzun kare (>50 ms) · '+Math.round(a.seconds)+' sn. Nitroda '+a.nitro+' kapı, '+a.missN+' kaçış, '+a.bumpN+' çarpma. Normalde '+a.normal+' kapı, '+a.miss+' kaçış, '+a.bump+' çarpma.'
 $('#report').textContent=stats.lastTrial;keep()
}
function gatePoints(chain,streak,center,double,jet){
 const base=100+Math.min(chain-1,5)*20+(center?50:0)
 const mult=Math.min(4,Math.max(1,Math.min(streak,4))*(double?2:1))
 return base*mult+(jet?100:0)
}
$('#monitor').checked=!!stats.metrics
$('#report').textContent=stats.lastTrial||''
$('#monitor').onchange=e=>{
 stats.metrics=e.target.checked
 if(!stats.metrics){stats.lastTrial='';$('#report').textContent=''}
 keep()
}
