function createRace3D(T){
 const view=document.createElement('canvas')
 view.style.pointerEvents='none'
 const renderer=new T.WebGLRenderer({canvas:view,antialias:false,alpha:false,powerPreference:'low-power'})
 cv.before(view)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.2,420)
 const world=new T.Group()
 scene.add(world)
 let resolution=1
 function size(){
 const w=cv.clientWidth,h=cv.clientHeight
 if(!w||!h)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.45,800/w)*resolution)
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 size();new ResizeObserver(size).observe(cv)
 const hemi=new T.HemisphereLight(0xd8edff,0x7898a5,1.8)
 const sun=new T.DirectionalLight(0xffefcd,2.1)
 sun.position.set(-32,42,-60);scene.add(hemi,sun)
 const bytes=new Uint8Array(128*128*4)
 let seed=1761
 for(let i=0;i<bytes.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;bytes[i]=seed>>>24}
 const noiseMap=new T.DataTexture(bytes,128,128,T.RGBAFormat)
 noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping
 noiseMap.minFilter=noiseMap.magFilter=T.LinearFilter
 noiseMap.needsUpdate=true
 const u={noiseMap:{value:noiseMap},swell:{value:1},trail:{value:new T.Color()},time:{value:0},travel:{value:0},deep:{value:new T.Color()},shallow:{value:new T.Color()},haze:{value:new T.Color()},topSky:{value:new T.Color()},glow:{value:new T.Color()},sunH:{value:.22},boatX:{value:0},lean:{value:0}}
 const sky=new T.Mesh(new T.SphereGeometry(300,24,14),new T.ShaderMaterial({
 uniforms:u,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 pos;uniform vec3 topSky,haze,glow;uniform float sunH;
 void main(){
 vec3 d=normalize(pos);float h=max(0.,d.y);
 vec3 col=mix(haze,topSky,smoothstep(0.,.53,h));
 float wisps=.5+.5*sin(87.*h+sin(11.*d.x)*2.+sin(39.*h+6.*d.x));
 col=mix(col,haze,.17*wisps*smoothstep(.025,.14,h)*(1.-smoothstep(.15,.32,h)));
 float r=length(d-normalize(vec3(-.145,sunH,-1.)));
 col+=glow*(.22*exp(-r*6.)+.5*exp(-r*23.)+1.8*(1.-smoothstep(.029,.031,r)));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(sky)
 const ocean=new T.Mesh(new T.PlaneGeometry(270,270,62,74),new T.ShaderMaterial({
 uniforms:u,
 vertexShader:`uniform float time,travel,swell;varying vec3 p;
 void main(){
 vec3 q=position;float z=-q.y-travel;
 p=vec3(q.x,swell*(.115*sin(q.x*.65+z*.54+time*2.)+.065*sin(z*1.25-q.x*.23-time*1.4)),-q.y-95.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`uniform float time,travel,boatX,lean,sunH;
 uniform vec3 deep,shallow,haze,glow,trail; varying vec3 p;
 uniform sampler2D noiseMap;

vec2 ripple(vec2 uv,float t){
  vec4 a=texture2D(noiseMap,uv*vec2(.006,.019)+vec2(t*0.04,-t*0.07));
  vec4 b=texture2D(noiseMap,uv*vec2(.017,.047)+vec2(-t*0.09,t*0.13)+(a.ba-0.5)*.013);
  return clamp(mix(a.rg,b.rg,0.45)+(b.ba-0.5)*0.22,0.0,1.0);
}
 void main(){
 vec2 uv=vec2(p.x,p.z-travel);
 vec2 ripples=ripple(uv,time*.16);
 float a=ripples.x,b=ripples.y;
 float broad=.5+.5*sin(uv.y*.53+uv.x*.86+time);
 vec3 n=normalize(vec3((b-.5)*.32+(broad-.5)*.27,1.,(a-.5)*.56+(b-.5)*.22));
 vec3 v=normalize(cameraPosition-p);
 vec3 r=reflect(-v,n);
 float fres=pow(1.-clamp(dot(v,n),0.,1.),3.);
 vec3 col=mix(deep,shallow,.13+.26*broad+.45*smoothstep(11.,29.,abs(p.x)));
 col=mix(col,haze,.72*fres)+shallow*.09*a;
 float spec=max(0.,dot(r,normalize(vec3(-.145,sunH,-1.))));
 col+=glow*(pow(spec,70.)*.37+pow(spec,460.)*1.33);
 float dx=abs(p.x-boatX+lean*p.z*.42);
 float edge=abs(dx-(1.15+.32*p.z));
 float foam=(1.-smoothstep(.08,1.15,edge))*(.35+b);
 foam+=.65*(1.-smoothstep(.1,1.+.12*max(0.,p.z),dx))*smoothstep(2.,4.,p.z)*a;
 col=mix(col,trail,clamp(foam*smoothstep(-1.,2.,p.z)*(1.-smoothstep(5.,23.,p.z)),0.,1.));
 col*=1.-.44*(1.-smoothstep(.4,1.,length(vec2(dx*.52,p.z*.29))));
 gl_FragColor=vec4(mix(col,haze,smoothstep(42.,210.,-p.z)*.85),1.);
 #include <colorspace_fragment>
 }`}))
 ocean.frustumCulled=false;scene.add(ocean)
 const mesh=(parent,geo,color,x,y,z,lit=true)=>{
 const m=new T.Mesh(geo,lit?new T.MeshStandardMaterial({color,flatShading:true}):new T.MeshBasicMaterial({color}))
 m.position.set(x,y,z);parent.add(m);return m
 }
 const stoneGeo=new T.DodecahedronGeometry(1,1)
 const coast=[]
 for(let i=0;i<32;i++){
 const side=i%2?1:-1
 const m=mesh(world,stoneGeo,i%3?0x687e70:0x8e927c,side*(39+rand(i)*22),-3,0)
 m.scale.set(11+rand(i+4)*7,7+rand(i+6)*16,19)
 m.rotation.y=0;coast.push(m)
 }
 const headlands=new T.InstancedMesh(stoneGeo,new T.MeshLambertMaterial({flatShading:true}),32)
 headlands.frustumCulled=false
 world.add(headlands)
 coast.forEach((m,i)=>{m.updateMatrix();headlands.setMatrixAt(i,m.matrix);headlands.setColorAt(i,m.material.color);world.remove(m)})
 const ridge=new T.Group();world.add(ridge)
 for(let j=0;j<18;j++){
 const m=mesh(ridge,stoneGeo,0x546678,(j-9)*18,-9,-165-rand(j)*37)
 m.scale.set(39,12+rand(j+12)*18,36)
 }
 batchRigid(T,ridge)
 // A single instanced canopy follows the moving headlands.
 const trees=new T.InstancedMesh(new T.ConeGeometry(1,1,5),new T.MeshLambertMaterial({color:0xffffff}),32*8)
 trees.frustumCulled=false
 const dummy=new T.Object3D()
 for(let k=0;k<trees.count;k++)trees.setColorAt(k,new T.Color([0x164439,0x395f39,0x2e5133][k%3]))
 world.add(trees)
 const treeOffsets=new Float32Array(256),particles=new Float32Array(1320),spraySpeed=new Float32Array(330)
 for(let k=0;k<256;k++){
 const m=coast[k>>3],q=rand(k+60)*6.28,r=.82*Math.sqrt(rand(k+420)),h=1.6+rand(k+770)*2.7
 treeOffsets[k]=Math.cos(q)*m.scale.z*r
 dummy.position.set(m.position.x+Math.sin(q)*m.scale.x*r,m.position.y+m.scale.y*(Math.sqrt(1-r*r)-.09)+h*.25,0)
 dummy.scale.set(h*.32,h,h*.32);dummy.updateMatrix();trees.setMatrixAt(k,dummy.matrix)
 }
 for(let i=0;i<330;i++){
 particles.set([rand(i+2),1.65+rand(i+5),.75+rand(i)*1.8,1+rand(i+134)*3.6],i*4)
 spraySpeed[i]=3+rand(i+43)*6
 }
 const drops=new Float32Array(330*3)
 const sprayGeom=new T.BufferGeometry()
 sprayGeom.setAttribute('position',new T.BufferAttribute(drops,3))
 const mist=document.createElement('canvas')
 mist.width=mist.height=32
 const brush=mist.getContext('2d'),fade=brush.createRadialGradient(16,16,1,16,16,16)
 fade.addColorStop(0,'white');fade.addColorStop(.5,'#ffffffbc');fade.addColorStop(1,'#ffffff00')
 brush.fillStyle=fade;brush.fillRect(0,0,32,32)
 const spray=new T.Points(sprayGeom,new T.PointsMaterial({map:new T.CanvasTexture(mist),color:0xdaf8ff,transparent:true,opacity:.75,size:.156,depthWrite:false}))
 spray.frustumCulled=false
 world.add(spray)
 const objects=Array.from({length:3},()=>{
 const buoys=[-1,1].map(s=>{
 const g=new T.Group();world.add(g)
 const red=s<0?0xff3826:0xffb900
 mesh(g,new T.CylinderGeometry(.68,.96,1.3,16),red,0,.52,0)
 mesh(g,new T.CylinderGeometry(.76,.84,.35,16),0xffffff,0,.66,0)
 mesh(g,new T.CylinderGeometry(.055,.055,2.6,8),0xffffff,0,1.9,0)
 mesh(g,new T.BoxGeometry(1.36,.8,.075),red,s*.66,2.82,0,false)
 batchRigid(T,g);return g})
 const rock=mesh(world,new T.DodecahedronGeometry(2,0),0x655e55,0,0,0)
 rock.scale.y=1.23;rock.rotation.z=.56
 const foam=mesh(rock,new T.TorusGeometry(2,.085,5,28),0xd0faff,0,0,0,false)
 rock.rotation.z=0;foam.rotation.x=Math.PI/2
 const coins=Array.from({length:3},()=>{
 const m=mesh(world,new T.CylinderGeometry(.92,.92,.29,16),0xffa500,0,0,0)
 m.material.emissive.setHex(0x995000);m.geometry.rotateX(Math.PI/2)
 mesh(m,new T.TorusGeometry(.76,.075,4,14),0xfff3a3,0,0,.16,false)
 mesh(m,new T.OctahedronGeometry(.41),0xfff4ae,0,0,.16,false)
 return m})
 const guide=mesh(world,new T.BoxGeometry(1,.035,.17),0xfff1a3,0,0,0,false)
 return {rock,coins,buoys,guide}
 })
 const themes=[
 [0x00577a,0x0fc5ba,0xd1edfa,0x307cc7,0xffebbf,.125],
 [0x273954,0x966a79,0xffba91,0x694982,0xffb659,.075],
 [0x042249,0x03678b,0x6a89ac,0x050c28,0xbddcff,.13]]
 const scenery=courseArt(T,world,mesh),wildlife=marineLife(T,world)
 const motion8=makeMotion(cam),nature8=voyageNature(T,world)
 const blendSky=makeSkyBlend(T,u,scene,sun,themes)
 let thrust=0,craft,variant=''
 scene.fog=new T.FogExp2(0xc6dded,.009)
 return ()=>{
 if(resolution!==perf.ratio){resolution=perf.ratio;size()}
 const menu=mode==='menu',travel=menu?t*9:dist/10,bx=(x-200)/10
 blendSky(travel,menu,routeWeather,level)
 u.trail.value.setHex(nitro?0x16ffed:parseInt(trails[stats.trail].slice(1),16))
 scenery(travel,menu);wildlife(t,travel);nature8(t,travel,season,menu)
 if(variant!==ship+'-'+paintColor()+'-'+stats.pattern){
 if(craft){world.remove(craft);craft.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})}
 variant=ship+'-'+paintColor()+'-'+stats.pattern;craft=buildHull(T,ship%4,paintColor());fitHull(T,craft,ship,paintColor());batchRigid(T,craft);world.add(craft)
 }
 u.time.value=t;u.travel.value=travel;u.boatX.value=bx;u.lean.value=v*.001
 const swell=u.swell.value+((routeWeather===3?1.85:1)-u.swell.value)*.08
 u.swell.value=swell
 const height=(X,Z)=>swell*(.115*Math.sin(X*.65+(Z+95-travel)*.54+t*2)+.065*Math.sin((Z+95-travel)*1.25-X*.23-t*1.4))
 motion8(craft,height,bx,v,flight,altitude(),travel,t,menu,stats.steady,nitro,flash)
 
 coast.forEach((m,i)=>{m.position.z=(i*13+travel)%208-170;headlands.instanceMatrix.array[i*16+14]=m.position.z})
 headlands.instanceMatrix.needsUpdate=true
 const matrices=trees.instanceMatrix.array
 for(let i=0;i<256;i++)matrices[i*16+14]=treeOffsets[i]+coast[i>>3].position.z
 trees.instanceMatrix.needsUpdate=true
 for(let i=0;i<330;i++){
 const j=i*4,age=(particles[j]+t*particles[j+1])%1,side=i%2?1:-1
 drops[3*i]=bx+side*(1.24+age*particles[j+2]*(1+flash*4))-u.lean.value*age*3
 drops[3*i+1]=.15+age*(1-age)*particles[j+3]*(1+flash*6)
 drops[3*i+2]=.48+age*spraySpeed[i]
 }
 spray.visible=!flight||altitude()<.45; sprayGeom.attributes.position.needsUpdate=true
 objects.forEach(({rock,coins,buoys,guide},i)=>{
 const g=gates[i],show=!menu&&!!g&&i<3
 const z=show?(dist-g.d)/10:0,w=6.2-Math.min(12,Math.floor(idx/5))*.1
 buoys.forEach((m,j)=>{m.visible=show;if(show)m.position.set(g.x/10-20+(j?1:-1)*w,.13*Math.sin(t*3+j),z)})
 guide.visible=show&&i===0
 if(guide.visible){guide.position.set(g.x/10-20,.18,z);guide.scale.x=2*w}
 rock.visible=show&&g.kind==='Kaya'&&!!g.rock&&z<-10
 if(rock.visible)rock.position.set(g.rock/10-20,.12,z+15)
 coins.forEach((m,j)=>{
 const a=show&&g.coins[j];m.visible=!!a&&!a.got&&dist<a.d+24
 if(m.visible){m.position.set(a.x/10-20,1.24+.23*Math.sin(t*4+j),(dist-a.d)/10);m.rotation.y=.78*Math.sin(t*3+j)}
 })
 })
 thrust+=((!menu&&nitro?1:0)-thrust)*.14
 if(menu){
 const a=.80+.29*Math.sin(t*.42),radius=Math.max(12.9,6.55/cam.aspect)
 cam.position.set(Math.sin(a)*radius,radius*.47,Math.cos(a)*radius);cam.lookAt(0,.35,0)
 }else{
 const shake=stats.steady?0:flash*.58+(nitro?.045:0)
 cam.position.set(bx*.86+shake*Math.sin(elapsed*62),14+shake*Math.cos(elapsed*48),21+thrust)
 cam.rotation.set(-.35,0,0)
 }
 sky.position.copy(cam.position);renderer.render(scene,cam);perf.calls=renderer.info.render.calls;perf.tris=renderer.info.render.triangles
 c.clearRect(0,0,400,760)
 if(!menu){

 if(idx<2&&trial&&stats.best<5){
 c.fillStyle='#061f37eb';c.beginPath();c.roundRect(74,575,252,34,15);c.fill()
 c.fillStyle='#fefaf1';c.textAlign='center';c.font='bold 14px system-ui'
 c.fillText(idx===0?'←  Yön vermek için sürükle  →':(gates[0].event==='ramp'?'Turuncu rampa · +100':gates[0].event?'Turkuaz ok · Nitro +100 / kapı':'Altınları topla, engellerden kaç'),200,597)
 }
 if(flash>0){c.fillStyle='rgba(255,48,25,'+flash*.52+')';c.fillRect(0,0,400,760)}
 if(ttl>0||spark>0){c.textAlign='center';c.font='900 20px system-ui';c.shadowColor='#002038';c.shadowBlur=6;c.fillStyle='#fff8bd';c.fillText(spark>0&&ttl<.4?'+1 altın':msg,200,402);c.shadowBlur=0}
 }
 }
}
let race3D
function initRaceView(){
 try{race3D=createRace3D(THREE)}catch(e){console.warn('2D fallback',e)}
}

function makeSkyBlend(T,u,scene,sun,themes){
 const keys=['deep','shallow','haze','topSky','glow']
 const tmp=new T.Color()
 const fromC=[new T.Color(),new T.Color(),new T.Color(),new T.Color(),new T.Color()]
 const toC=[new T.Color(),new T.Color(),new T.Color(),new T.Color(),new T.Color()]
 const fromSunC=new T.Color()
 const toSunC=new T.Color()
 let ready=false,wasMenu=false,blending=false
 let curWeather=-1,curLevel=-1,lastTravel=0,startTravel=0
 let fromSunH=0,fromFogD=0,fromSunI=0
 return function(travel,menu,routeWeather,level){
  const immediate=!ready||menu||wasMenu||travel<lastTravel
  if(immediate){
   blending=false
   curWeather=routeWeather
   curLevel=level
  }else if(routeWeather!==curWeather||level!==curLevel){
   for(let i=0;i<5;i++)fromC[i].copy(u[keys[i]].value)
   fromSunC.copy(sun.color)
   fromSunH=u.sunH.value
   fromFogD=scene.fog.density
   fromSunI=sun.intensity
   curWeather=routeWeather
   curLevel=level
   startTravel=travel
   blending=true
  }
  const daylight=menu?1:routeWeather===5?.94:.5+.5*Math.cos(travel*.00465)
  const dusk=routeWeather===3||routeWeather===4
  const duskHex=routeWeather===3?0x35445d:0xb5cbc8
  const values=themes[routeWeather===5?0:level]
  const nightMix=(1-daylight)*.52
  const toSunH=.045+.13*daylight
  const toFogD=routeWeather===4?.016:routeWeather===3?.013:.009
  const toSunI=routeWeather===2?.78:1.1+daylight*1.3
  let s=1
  if(blending){
   const t=(travel-startTravel)/75
   if(t>=1){
    blending=false
   }else{
    const c=t>0?t:0
    s=c*c*(3-2*c)
   }
  }
  if(blending){
   for(let i=0;i<5;i++){
    toC[i].setHex(values[i]).lerp(tmp.setHex(themes[2][i]),nightMix)
    if(dusk)toC[i].lerp(tmp.setHex(duskHex),.48)
    u[keys[i]].value.copy(fromC[i]).lerp(toC[i],s)
   }
   toSunC.setHex(values[4])
   sun.color.copy(fromSunC).lerp(toSunC,s)
   u.sunH.value=fromSunH+(toSunH-fromSunH)*s
   scene.fog.color.copy(u.haze.value)
   scene.fog.density=fromFogD+(toFogD-fromFogD)*s
   sun.intensity=fromSunI+(toSunI-fromSunI)*s
  }else{
   for(let i=0;i<5;i++){
    const c=u[keys[i]].value
    c.setHex(values[i]).lerp(tmp.setHex(themes[2][i]),nightMix)
    if(dusk)c.lerp(tmp.setHex(duskHex),.48)
   }
   sun.color.setHex(values[4])
   u.sunH.value=toSunH
   scene.fog.color.copy(u.haze.value)
   scene.fog.density=toFogD
   sun.intensity=toSunI
  }
  ready=true
  wasMenu=!!menu
  lastTravel=travel
 }
}
