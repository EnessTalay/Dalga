const $=q=>document.querySelector(q), cv=$('canvas'),c=cv.getContext('2d')
const courses=['Foça','Kaş','Gökova'], colors=['#ff5737','#ffc628','#ec4787']
let mode='menu',level=0,x=200,v=0,target=200,dist=0,t=0,score=0,hit=0,combo=0,idx=0,gates=[],wake=[],msg='',ttl=0,muted=false,audio,key=0,records=[0,0,0],last=0
try{records=JSON.parse(localStorage.dalgaEndlessRecords)||records}catch{}
const paints=['Mercan','Güneş','Orkide','Buz','Gece'], palette=[...colors,'#00bfce','#1a2553']
const thresholds=[0,1,3,6,9]
let medals=[0,0,0],skin=0,earned=0,unlocked='',fresh=false
try{
 const save=JSON.parse(localStorage.dalgaSave)
 if(save){medals=save.medals;skin=save.skin;muted=save.muted;level=save.level}
}catch{}
function saveGame(){
 try{localStorage.dalgaSave=JSON.stringify({medals,skin,muted,level})}catch{}
}
const total=()=>medals.reduce((a,b)=>a+b,0)
function garage(){
 const need=thresholds.find(n=>n>total())
 $('#garage').textContent=(stats.paint?'Özel boya':paints[skin])+'  ·  '+total()+'/9 ★  '+(need?' · Yeni renk '+need+' ★':' · Tüm renkler')+'  ›'
}
$('#garage').onclick=()=>{
 if(stats.paint){stats.paint=null;keep();garage();return}
 if(!total()){$('#garage').textContent='İlk renk için 10 kapı geç';return}
 skin=(skin+1)%thresholds.filter(n=>n<=total()).length;garage();saveGame();tone(720)
}
function backGame(){
 if(!$('#league').hidden){closeBoard();return true}
 if(!$('#port').hidden){$('#port').hidden=true;return true}
 if(mode==='menu')return false
 panel(mode==='run'?'pause':'menu');return true
}
function tone(f){
 if(muted||!window.AudioContext)return
 audio??=new AudioContext()
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=f;g.gain.value=.1;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.24)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.25)
}
function panel(m){
 mode=m; soundscape()
 if(m==='menu')syncLeague()
 $('#modes').hidden=m!=='menu'
 $('#metrics').hidden=m!=='run'||!stats.metrics
 if(m!=='run'){if(race3D)c.clearRect(0,0,400,760);pilotSession.save();finger=null;bank();keep()}
 if(m==='run')$('#metrics').textContent='Ölçülüyor…'
 $('#wallet').hidden=m!=='menu'
 $('#garage').hidden=m!=='menu'
 $('#dash').hidden=$('#bar').hidden=$('#status').hidden=m!=='run'
 $('#sound').textContent=muted?'Ses kapalı':'Ses açık'
 $('#ranking').hidden=m==='run'||m==='pause'
 $('#rival').hidden=m!=='run'
 $('#stars').textContent='★'.repeat(medals[level])+'☆'.repeat(3-medals[level])
 garage();saveGame()
 const menu=m==='menu',paused=m==='pause',run=m==='run'
 $('section').hidden=run;$('#pause').hidden=!run;$('#home').hidden=menu
 $('#score').hidden=!run;$('nav').hidden=!menu
 $('#tag').textContent=menu?(daily?'GÜNLÜK ROTA   /   08':'SERBEST ROTA   /   08'):regions[season].toLocaleUpperCase('tr')+'  /  '+(paused?'MOLA':'YARIŞ BİTTİ')
 $('h1').textContent=menu?'DALGA':paused?'Mola':fmt(score)
 $('#best').textContent=(m==='end'&&fresh?'Yeni rekor! · ':pilot+' · ')+rankText()
 const challenge=table.find(r=>r.name===selected)||table.find(r=>r.name!==pilot)
 $('strong').textContent=challenge?'Hedef · '+challenge.name:daily?'Günün parkuru':'Her yarış yeni rota'
 $('#stars').textContent=challenge?fmt(challenge.points)+' puan':daily?raceDay.slice(6)+'.'+raceDay.slice(4,6)+'.'+raceDay.slice(0,4):'9 bölge · 3 can'
 $('p').innerHTML=menu?(daily?'Herkes aynı rotada · Her gece 00.00’da yenilenir.':'Sürükle ve bayrakların arasından geç.'):paused?'Geçilen kapı · '+hit+'　 En iyi seri · '+longest:hit+' kapı  ·  En iyi seri '+longest+'<br>'+('★'.repeat(earned)+'☆'.repeat(3-earned))+'  '+(unlocked?'Yeni renk · '+unlocked:'Dalga '+(1+Math.floor(idx/10)))
 if(m==='end')$('p').append(document.createElement('br'),'+'+loot+' altın · '+reward8)
 if(paused)$('p').innerHTML+='<br>+'+loot+' altın · '+(goal?goal.name+' için +'+fmt(goal.points-score+10):'Lidersin')
 $('#play').textContent=menu?'Yarışa başla   →':paused?'Devam et':'Tekrar yarış'
 key=0
 if(menu){resetRun();routeWeather=level=0;flash=boost=0;x=target=200;v=dist=0;wake=[];ttl=0}
}
let motor8=1,helm8=1,armor8=Infinity,reward8=""
let lives=3,longest=0,boost=0,flash=0
let voyage,routeWeather=0
function stageAt(i){
 const sky=voyage.stage(i)
 season=sky.region;routeWeather=sky.weather;level=routeWeather%3
}
function beginRoute(){
 syncLeague()
 if(daily)voyage=makeVoyage(dailySeed(raceDay))
 else{
 let lastRegion=-1
 try{lastRegion=Number(localStorage.getItem('lastFreeRegion')??-1)}catch{}
 voyage=newFreeVoyage(lastRegion).route
 try{localStorage.setItem('lastFreeRegion',String(voyage.stage(0).region))}catch{}
 }
 stageAt(0)
}
function extend(){gates.push(voyage.next(gates[gates.length-1]))}
function hud(){
 $('#bar i').style.width=(combo%6)*100/6+'%'
 $('#score').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives)+'   '+score.toLocaleString('tr')+'  ·  '+hit+' kapı'
 $('#status').textContent='● '+loot+' altın    ·    '+(boost?'×2 puan · '+boost+' kapı':'Seri '+combo+'  ·  '+(6-combo%6)+' kaldı')
}
function start(){
 if(mode!=='pause'){
 pilotSession.attempt();newTrial();resetRun();beginRoute();motor8=1+.03*career.level(0);helm8=1+.04*career.level(1);armor8=[Infinity,30,20,10][career.level(2)];passed='';acc=0
 x=target=200;v=dist=score=idx=combo=hit=ttl=0;wake=[]
 lives=3;loot=spark=boost=longest=flash=0
 gates=[{x:200,d:540,coins:[240,325,410].map(d=>({x:200,d}))}]
 while(gates.length<5)extend()
 }
 chooseTarget();hud()
 tone(440);panel('run');last=performance.now()
}
$('#play').onclick=start
setInterval(()=>{if(mode==='menu'&&daily&&$('#league').hidden&&dailyKey()!==raceDay)panel('menu')},15000)
$('#home').onclick=()=>panel('menu')
$('#pause').onclick=()=>panel('pause')
$('#sound').onclick=()=>{muted=!muted;soundscape();saveGame();$('#sound').textContent=muted?'Ses kapalı':'Ses açık';tone(600)}
onblur=()=>{if(mode==='run')panel('pause')}
document.onvisibilitychange=()=>{if(document.hidden)onblur()}
onkeydown=e=>{
 if(e.key==='Escape'&&mode==='run')panel('pause')
 if(mode==='run'&&e.key.startsWith('Arrow'))key=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
}
onkeyup=()=>key=0
let down,base,finger=null
addEventListener("pagehide",()=>{bank();keep()})
cv.onpointerdown=e=>{
 if(mode!=='run'||finger!==null)return
 finger=e.pointerId;cv.setPointerCapture(finger);down=e.clientX;base=x
}
cv.onlostpointercapture=e=>{if(e.pointerId===finger)finger=null}
cv.onpointermove=e=>{
 if(mode!=='run'||e.pointerId!==finger)return
 const next=base+(e.clientX-down)*520/cv.clientWidth
 target=Math.max(35,Math.min(365,next))
 if(target!==next){base=target;down=e.clientX}
}
function update(dt){
 if(mode!=='run')return
 const limit=490
 if(key)target+=key*dt*(limit-90)
 target=Math.max(35,Math.min(365,target))
 ;[x,v]=helm(x,v,target,dt,helm8)
 dist+=dt*motor8*Math.min(410,195+idx*3)*(nitro>0?1+.16*Math.min(1,nitro*4,(2.4-nitro)*6):1);ttl-=dt;flash=Math.max(0,flash-dt)
 const g=gates[0]
 spark=Math.max(0,spark-dt)
 for(const coin of g.coins){
 if(!coin.got&&Math.hypot(x-coin.x,dist-coin.d)<36){
 coin.got=true;gold++;loot++;spark=.25;hud();tone(970+loot%3*95)
 }}
 if(stunt(g,dt)&&g.rock&&!g.crashed){
 pilotSession.crash(nitro)
 if(trial)trial[nitro?'bumpN':'bump']++
 g.crashed=true;if(hit>=armor8){armor8=Infinity;msg="Gövde korudu!";ttl=.8;tone(430)}else{perfect=combo=boost=0;lives--;flash=.45;ttl=.6;msg=g.kind+'! −1 CAN';tone(105);hud()
 if(!lives){finishRace();return}}
 }
 if(dist<g.d)return
 const error=Math.abs(g.x-x)
 idx++;ttl=.62
 if(trial)trial[nitro?"nitro":"normal"]++
 const inside=error<=56-Math.min(12,Math.floor((idx-1)/5))
 pilotSession.gate(nitro,!inside)
 if(inside){
 hit++;combo++;longest=Math.max(combo,longest)
 perfect=error<16?perfect+1:0;stats.chain=Math.max(stats.chain,perfect)
 const bonus=gatePoints(combo,perfect,error<16,boost,nitro)
 score+=bonus;msg=(nitro?'Nitro!  ':error<16?'Tam merkez!  ':'Seri '+combo+'  ')+'+'+bonus
 if(boost)boost--
 if(combo%6===0){
 if(lives<3){lives++;msg='+1 CAN ♥'}
 else{boost=4;msg='4 KAPI ×2 PUAN'}
 }
 tone(520+Math.min(combo,8)*60)
  }else{if(trial)trial[nitro?'missN':'miss']++
 perfect=combo=boost=0;lives--;flash=.42;msg='−1 CAN';tone(145)}
 checkGoal()
 if(idx%15===0&&lives){stageAt(idx/15);msg=regions[season]+' · '+idx+' kapı';ttl=1.3}
 gates.shift();extend();hud();if(idx%5===0)bank()
 if(!lives)finishRace()
}
function finishRace(){
 reward8=career.finish(hit,loot,runNear);trialResult()
 stats.best=Math.max(stats.best,hit);keep()
 fresh=score>myBest()
 const before=total()
 earned=hit>=50?3:hit>=25?2:hit>=10?1:0
 const stars=[10,15,20,25,30,35,40,45,50].filter(n=>hit>=n).length
 for(let j=0;j<3;j++)medals[j]=Math.max(medals[j],Math.max(0,Math.min(3,stars-3*j)))
 unlocked=paints[thresholds.findIndex(n=>n>before&&n<=total())]||''
 if(score>0)submitRecord(pilot,score)
 panel('end')
}
function dot(x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()
}
function line(x,y,X,Y,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
const rand=i=>Math.abs(Math.sin(i*78.35)*4711)%1
function draw(dt){
 const menu=mode==='menu',Y=menu?373:535
 const bg=c.createLinearGradient(0,0,400,80)
 ;[['#51e1ce','#129eb2','#066186','#037e9c','#34d2bf'],['#fbbe89','#bf6977','#753e69','#964973','#ff995c'],['#15728e','#164b78','#0e2350','#243269','#207c92']][level].forEach((s,i)=>bg.addColorStop(i/4,s))
 c.fillStyle=bg;c.fillRect(0,0,400,760)
 const scroll=menu?t*125:dist
 sea(scroll)
 for(let j=0;j<6;j++){
 const a=j%2?432:-32,b=(j*186+scroll)%1116-160
 if(b>-145&&b<810)for(let i=0;i<4;i++)stone(a+rand(i+j)*14-7,b+i*27,24+rand(j+i)*12,j+i)
 }
 if(mode==='run'&&flash){
 c.fillStyle='rgba(255,45,40,'+flash*.65+')';c.fillRect(0,0,400,760)
}
if(!menu)for(const g of gates){
 const y=Y+dist-g.d,w=62-Math.min(12,Math.floor(idx/5))
 if(y< -300||y>790)continue
 if(g.rock&&y>-190){stone(obstacle(g),y+150,danger(g)-12,g.d);c.fillStyle='white';c.textAlign='center';c.font='bold 11px system-ui';c.fillText(g.kind,obstacle(g),y+150)}
 if(g.event&&!g.used){c.fillStyle=g.event==='ramp'?'#ed8e25':'#20e7ed';c.fillRect(g.place-32,y+138,64,24);c.fillStyle='#183552';c.textAlign='center';c.font='bold 13px system-ui';c.fillText(g.event==='ramp'?'RAMPA':'NİTRO',g.place,y+155)}
 for(const coin of g.coins)if(!coin.got&&Y+dist-coin.d>-25)treasure(coin.x,Y+dist-coin.d)
 if(y< -20)continue
 if(g===gates[0]){
 const shine=c.createLinearGradient(0,y-62,0,y)
 shine.addColorStop(0,'#fff6ae00');shine.addColorStop(1,'#fff6ae6a')
 c.fillStyle=shine;c.fillRect(g.x-w,y-62,w*2,62)
 line(g.x-9,y-15,g.x,y-23,'#fffbd4',4);line(g.x,y-23,g.x+9,y-15,'#fffbd4',4)
}
 c.setLineDash([7,6]);line(g.x-w,y,g.x+w,y,'#fffbd4bb',3);c.setLineDash([])
 for(const side of [-1,1]){
 const a=g.x+w*side
 dot(a+2,y+5,12,'#00374f88');dot(a,y,11,'white');dot(a,y,8,side<0?'#ff4b35':'#ffcb17');dot(a-2,y-2,3,'#ffffffb0')
 }
 }
 if(menu){
 for(let j=0;j<3;j++){
 const a=275+Math.sin(t*.44+j)*30+j*26,b=235+Math.cos(j*2+t*.42)*18
 const dy=4*Math.sin(t*4+j)
 line(a-8,b+dy,a,b+3,'#fff9',2);line(a,b+3,a+8,b+dy,'#fff9',2)
 }
}
if(mode==='run'||menu){
 for(const p of wake){p.y+=dt*(menu?155:225+level*42);p.x+=p.v*dt}
 wake=wake.filter(p=>p.y<780)
 for(let i=0;i<Math.round(dt*240);i++){
 const side=i%2?1:-1
 wake.push({x:x+side*Math.random()*14,y:Y+19+Math.random()*11,v:side*Math.random()*56-v*.12})
 }}
 for(const p of wake){c.globalAlpha=Math.max(0,.44-(p.y-Y)/620);dot(p.x,p.y,2+rand(p.v)*4,'#efffff')}
 c.globalAlpha=1
 c.save();c.translate(x,Y+Math.sin(t*5)*1.5);if(menu)c.scale(1.75,1.75);else c.scale(1+altitude()*.09,1+altitude()*.09)
 vessel(c,0,0,v*.00086,paintColor(),ship%4);c.restore()
 if(spark&&mode==='run'){
 c.fillStyle='#ffe26a';c.font='900 18px system-ui';c.textAlign='center';c.fillText('+1',x,460+spark*96)
 }
 if(ttl>0&&mode==='run'){
 c.textAlign='center';c.font='bold 21px system-ui';c.fillStyle='#052c46';c.fillText(msg,200,443);c.fillStyle='#fffad1';c.fillText(msg,200,441)
 }
}
const arrow=$('#direction')
function showDirection(){
 const offset=gates[0].x-x
 const label=Math.abs(offset)<=40?'ORTA':offset<0?'◀ SOL':'SAĞ ▶'
 if(arrow.textContent!==label||!arrow.dataset.ok){arrow.textContent=label;arrow.dataset.ok=label==='ORTA'?'1':'0'}
}
function frame(now){
 const raw=Math.max(0,(now-last)/1000)
 if(mode==='menu'&&raw<.032){requestAnimationFrame(frame);return}
 const dt=Math.min(.15,raw);last=now
 if(mode==='run'||mode==='menu')t+=dt
 if(mode==='run'||(mode==='menu'&&$('#port').hidden&&$('#league').hidden)){
 if(mode==='run'){
 pilotSession.tick(raw);sampleFrame(raw);acc+=dt*(flash>.32&&!stats.steady?.55:1)
 while(acc>=1/60&&mode==='run'){update(1/60);acc-=1/60}
 }
 if(mode==='run'||mode==='menu'){if(race3D)race3D();else draw(dt);overlay();if(mode==='run')showDirection()
 if(!$('#launch').hidden){$('#launch').hidden=true;$('main').removeAttribute('inert')}
 if(mode==='run')soundscape()}
 }
 requestAnimationFrame(frame)
}
const hudScale=Math.min(1.5,Math.max(1,devicePixelRatio*.8))
cv.width=400*hudScale;cv.height=760*hudScale;c.scale(cv.width/400,cv.height/760)


