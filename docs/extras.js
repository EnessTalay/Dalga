function courseArt(T,world,mesh){
 const group=(p=world)=>{const o=new T.Group();p.add(o);return o}
 const box=(p,x,y,z,w,h,d,col)=>mesh(p,new T.BoxGeometry(w,h,d),col,x,y,z)
 const bridge=group(),waterfront=makeWaterfront(T,world),isles=group()
 box(bridge,0,13,0,82,1.3,4,0x818e98)
 for(const s of [-1,1]){
 for(const z of [-2,2]){
 box(bridge,s*26,16,z,1,32,1,0xabaaaa)
 const curve=[]
 for(let j=0;j<=12;j++){
 const y=17+14*(j/12)**2
 curve.push(new T.Vector3(s*j*26/12,y,z))
 box(bridge,s*j*26/12,(13+y)/2,z,.09,y-13,.09,0xaaaaaa)
 }
 mesh(bridge,new T.TubeGeometry(new T.CatmullRomCurve3(curve),16,.19,5,false),0xe6d5cd,0,0,0)
 }
 for(let i=0;i<4;i++){
 const palm=group(isles);palm.position.set(s*24,0,10-38*i)
 const beach=mesh(palm,new T.SphereGeometry(1,14,8),0xffdc91,0,0,0);beach.scale.set(5,1,9)
 mesh(palm,new T.CylinderGeometry(.24,.44,8,8),0x8c5b38,0,4,0)
 for(let j=0;j<7;j++){
 const a=j*.898
 const leaf=mesh(palm,new T.SphereGeometry(1,8,5),j%2?0x428a3f:0x74af41,Math.cos(a)*2,7.6,Math.sin(a)*2)
 leaf.scale.set(2.7,.22,.8);leaf.rotation.order='YXZ';leaf.rotation.y=-a;leaf.rotation.z=-.26
 }
 }
 }
 for(const m of [bridge,isles])batchRigid(T,m)
 const slots=Array.from({length:3},()=>{
 const ship=group(),log=group(),swirl=group(),ramp=group(),ring=group(),boostPad=group()
 box(ship,0,.56,0,6.5,1.6,2.75,0xc03524);box(ship,0,1.8,0,5.9,1.1,2.5,0xf2f0dc)
 box(ship,.6,2.7,0,2.7,1.5,1.9,0xf2f0dc);box(ship,.6,2.9,1,2.5,.68,.12,0x12334b)
 box(ship,-1.75,3.1,0,.64,1.6,.64,0x283a48)
 mesh(log,new T.CylinderGeometry(.68,.87,5.8,12),0x774323,0,.46,0).rotation.z=Math.PI/2
 for(let j=0;j<3;j++){
 const r=mesh(swirl,new T.TorusGeometry(.9+j*.84,.23,6,28,5.1),j===0?0x052143:0x78e2ed,0,.25,0)
 r.rotation.order='YXZ';r.rotation.x=Math.PI/2;r.rotation.y=j*2
 }
 box(ramp,0,.64,0,6.8,.32,5.4,0xf7851e).rotation.x=.29
 for(const s of [-1,1]){
 box(ramp,s*2.6,.89,0,.37,.1,5.4,0xfff4d1).rotation.x=.29
 box(boostPad,s*1.15,.35,0,.62,.18,3.5,0x1cfede).rotation.y=s*.75
 }
 for(let j=0;j<3;j++)mesh(ring,new T.TorusGeometry(3.65,.22,8,28,Math.PI),0x21ffe6,0,.16,j*2,false)
 batchRigid(T,ship);batchRigid(T,ramp);batchRigid(T,boostPad)
 return {ship,log,swirl,ramp,tunnel:ring,nitro:boostPad}
 })
 return (travel,menu)=>{
 bridge.visible=!menu&&season===3;bridge.position.z=travel%175-145
 waterfront(travel,menu,season)
 isles.visible=!menu&&season===5;isles.position.z=travel%38
 slots.forEach((slot,i)=>{
 for(const obj of Object.values(slot))obj.visible=false
 const g=gates[i]
 if(menu||!g)return
 const z=(dist-g.d+150)/10
 if(z>7)return
 const obj=slot[{'Gemi':'ship','Kütük':'log','Girdap':'swirl'}[g.kind]]
 if(obj&&g.rock){
 obj.visible=true;obj.position.set(obstacle(g)/10-20,0,z)
 obj.rotation.y=g.kind==='Girdap'?elapsed*4:0
 }
 if(g.event){const item=slot[g.event];item.visible=true;item.position.set(g.place/10-20,0,z)}
 })
 }
}
function fitHull(T,craft,id,color){
 const variant=Math.floor(id/4)
 craft.scale.set([1,.92,1.05,.9,1.09][variant],1+variant*.032,[1,1.08,.94,1.14,1.04][variant])
 function add(w,h,d,x,y,z,col){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col}));craft.add(o);o.position.set(x,y,z);return o
 }
 if(variant===1)for(const s of [-1,1])add(.27,.33,3.45,s*1.51,.45,.98,color)
 if(variant===2){add(2.43,.16,1.68,0,1.68,.57,color);for(const s of [-1,1])add(.09,1.2,.1,s,1.07,1.12,0xffffff)}
 if(variant===3){add(1.8,.6,1.54,0,.91,.5,0x103554);add(1.9,.12,1.7,0,1.25,.5,color)}
 if(variant===4){for(const s of [-1,1]){add(.11,1,.86,s*1.22,.9,2.5,color);add(.44,.7,.76,s*1.05,.54,3.14,0x233443)}add(2.6,.12,.56,0,1.4,2.5,0x182731)}
 for(let i=0;i<stats.pattern*3;i++){
 const k=add(.21,.045,.68,(i%3-1)*.32,.58,2.48-Math.floor(i/3)*.79,i%2?0x122030:color)
 if(stats.pattern===3)k.rotation.y=.45
 }
}

function makeWaterfront(T,world){
 const SLOTS=20,TOTAL=40,STEP=13,SPAWN_Z=205,KILL_Z=24
 const WALLS=[0xf2b580,0xd97d62,0xfce0b2,0xf7eccb,0xe8a89a,0xf0cc7a,0xd4dfd0,0xd6e4ec]
 const ROOFS=[0x9c4a32,0x853b27,0xb05b3c,0x733a2c,0xa66346]
 const TRIMS=[0x1d5659,0x2a4d69,0x4a6b4e,0x7a4b3a,0x365b6d,0x8c3b3b]
 const WINS=[0x18303b,0x1f3d47,0x263849,0xffd996]
 const geo=new T.BoxGeometry(1,1,1),tmpCol=new T.Color(0xffffff)
 const mkMesh=(n,mat)=>{
  const m=new T.InstancedMesh(geo,mat,n),a=m.instanceMatrix.array
  m.visible=false;m.frustumCulled=false
  for(let i=0;i<n;i++){a[(i<<4)+15]=1;a[(i<<4)+13]=-999;m.setColorAt(i,tmpCol)}
  m.instanceMatrix.needsUpdate=true
  m.instanceColor.needsUpdate=true
  world.add(m)
  return m
 }
 const mBody=mkMesh(TOTAL*3,new T.MeshLambertMaterial({color:0xffffff}))
 const mWin=mkMesh(TOTAL*4,new T.MeshBasicMaterial({color:0xffffff}))
 const mTrim=mkMesh(TOTAL*5,new T.MeshLambertMaterial({color:0xffffff}))
 const aB=mBody.instanceMatrix.array,aW=mWin.instanceMatrix.array,aT=mTrim.instanceMatrix.array
 const slotK=new Int32Array(TOTAL).fill(-1)
 const pX=new Float32Array(TOTAL),pW=new Float32Array(TOTAL),pH=new Float32Array(TOTAL)
 const pD=new Float32Array(TOTAL),pZ=new Float32Array(TOTAL),pRh=new Float32Array(TOTAL)
 const pFx=new Float32Array(TOTAL),pFy=new Float32Array(TOTAL),pFz=new Float32Array(TOTAL)
 const pFw=new Float32Array(TOTAL),pFh=new Float32Array(TOTAL),pFd=new Float32Array(TOTAL)
 const pWw=new Float32Array(TOTAL),pWh=new Float32Array(TOTAL)
 const hash=(n)=>{
  n=(n^61)^(n>>>16);n+=n<<3;n^=n>>>4;n=Math.imul(n,0x27d4eb2d)
  return((n^(n>>>15))>>>0)/4294967296
 }
 const setBox=(a,i,x,y,z,sx,sy,sz)=>{
  const o=i<<4;a[o]=sx;a[o+5]=sy;a[o+10]=sz;a[o+12]=x;a[o+13]=y;a[o+14]=z
 }
 const hideBox=(a,i)=>{const o=i<<4;a[o]=a[o+5]=a[o+10]=0;a[o+13]=-999}
 const hideSlot=(i)=>{
  for(let j=0;j<3;j++)hideBox(aB,i*3+j)
  for(let j=0;j<4;j++)hideBox(aW,i*4+j)
  for(let j=0;j<5;j++)hideBox(aT,i*5+j)
 }
 let inR4=false,nextK=-1,prevTravel=0,active=0,dirtyClear=false,colDirty=false
 const clearAll=()=>{
  for(let i=0;i<TOTAL;i++){if(slotK[i]>=0){hideSlot(i);slotK[i]=-1}}
  active=0
  mBody.instanceMatrix.needsUpdate=mWin.instanceMatrix.needsUpdate=mTrim.instanceMatrix.needsUpdate=true
 }
 const spawn=(si,k)=>{
  const i=si*SLOTS+(((k%SLOTS)+SLOTS)%SLOTS)
  if(slotK[i]===k)return
  if(slotK[i]<0)active++
  slotK[i]=k
  const s=si?1:-1,seed=(k*73856093)^(si?19349663:83492791)
  const w=7.2+hash(seed+1)*3.4,h=7.5+hash(seed+2)*10.5,d=9.6+hash(seed+3)*2.5
  const x=s*(23.2+hash(seed+4)*2.2),rh=0.65+hash(seed+5)*0.55
  pX[i]=x;pW[i]=w;pH[i]=h;pD[i]=d;pRh[i]=rh
  pZ[i]=(hash(seed+6)-0.5)*(12.5-d)
  pWw[i]=1.1+hash(seed+7)*0.45;pWh[i]=1.45+hash(seed+8)*0.8
  const wallHex=WALLS[(hash(seed+9)*WALLS.length)|0]
  const roofHex=ROOFS[(hash(seed+10)*ROOFS.length)|0]
  const trimHex=TRIMS[(hash(seed+11)*TRIMS.length)|0]
  const bi=i*3,wi=i*4,ti=i*5
  mBody.setColorAt(bi,tmpCol.setHex(wallHex))
  mBody.setColorAt(bi+1,tmpCol.setHex(roofHex))
  if(hash(seed+12)>0.45){
   const fw=w*(0.45+hash(seed+13)*0.3),fh=1.4+hash(seed+14)*2.3,fd=d*(0.4+hash(seed+15)*0.3)
   pFx[i]=x+s*(w-fw)*0.2;pFy[i]=h+rh+fh*0.5;pFz[i]=(hash(seed+16)-0.5)*2
   pFw[i]=fw;pFh[i]=fh;pFd[i]=fd
   mBody.setColorAt(bi+2,tmpCol.setHex(wallHex))
  }else{
   pFx[i]=x;pFy[i]=0.7;pFz[i]=0;pFw[i]=w+0.7;pFh[i]=1.4;pFd[i]=d+0.6
   mBody.setColorAt(bi+2,tmpCol.setHex(0xc7bda6))
  }
  for(let j=0;j<4;j++){
   const lit=hash(seed+20+j)>0.82?3:(hash(seed+24+j)*3)|0
   mWin.setColorAt(wi+j,tmpCol.setHex(WINS[lit]))
   mTrim.setColorAt(ti+j,tmpCol.setHex(trimHex))
  }
  mTrim.setColorAt(ti+4,tmpCol.setHex(TRIMS[(hash(seed+17)*TRIMS.length)|0]))
  colDirty=dirtyClear=true
 }
 return function update(travel,menu,region){
  if(menu||travel<prevTravel){
   if(dirtyClear){clearAll();dirtyClear=false}
   inR4=false;nextK=-1;prevTravel=menu?0:travel
   if(menu){mBody.visible=mWin.visible=mTrim.visible=false;return}
  }
  prevTravel=travel
  colDirty=false
  if(region===4){
   const kFar=Math.ceil((travel+SPAWN_Z)/STEP)
   if(!inR4){inR4=true;nextK=travel<2?0:kFar}
   else if(nextK<kFar-SLOTS+1)nextK=kFar-SLOTS+1
   while(nextK<=kFar){spawn(0,nextK);spawn(1,nextK);nextK++}
  }else inR4=false
  mBody.visible=mWin.visible=mTrim.visible=active>0; if(!active)return
  let matDirty=false
  for(let i=0;i<TOTAL;i++){
   const k=slotK[i]
   if(k<0)continue
   const z=travel-k*STEP+pZ[i]
   if(z>KILL_Z){hideSlot(i);slotK[i]=-1;active--;matDirty=true;continue}
   const s=i<SLOTS?-1:1,x=pX[i],w=pW[i],h=pH[i],d=pD[i],rh=pRh[i]
   const bi=i*3,wi=i*4,ti=i*5,face=x-s*w*0.5,ww=pWw[i],wh=pWh[i]
   let l1=(z+175)/60;l1=l1<=0?0:l1>=1?1:l1*l1*(3-2*l1)
   let l2=(z+135)/60;l2=l2<=0?0:l2>=1?1:l2*l2*(3-2*l2)
   setBox(aB,bi,x,h*0.5,z,w,h,d)
   setBox(aB,bi+1,x,h+rh*0.5,z,w+0.9,rh,d+0.8)
   setBox(aB,bi+2,pFx[i],pFy[i],z+pFz[i],pFw[i],pFh[i],pFd[i])
   for(let j=0;j<4;j++){
    const wy=j<2?h*0.72:h*0.36,wz=z+(j&1?0.24:-0.24)*d
    setBox(aW,wi+j,face-s*0.12,wy,wz,0.08*l1,wh*l1,ww*l1)
    setBox(aT,ti+j,face-s*0.05,wy,wz,0.1*l2,(wh+0.14)*l2,ww*1.95*l2)
   }
   setBox(aT,ti+4,face-s*0.52*l1,h*0.54,z,1.05*l1,0.32*l1,d*0.58*l1)
   matDirty=true
  }
  if(!active)mBody.visible=mWin.visible=mTrim.visible=false
  if(matDirty)mBody.instanceMatrix.needsUpdate=mWin.instanceMatrix.needsUpdate=mTrim.instanceMatrix.needsUpdate=true
  if(colDirty)mBody.instanceColor.needsUpdate=mWin.instanceColor.needsUpdate=mTrim.instanceColor.needsUpdate=true
 }
}
