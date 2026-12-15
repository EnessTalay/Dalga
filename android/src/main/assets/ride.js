const regions=['Foça','Kaş','Gökova','İstanbul Boğazı','Alaçatı','Seyşeller','Norveç Fiyortları','Maldivler','Venedik']
const climates=['Açık','Gün batımı','Gece','Fırtına','Sis','Güneşli']
let nitro=0,flight=0,perfect=0,elapsed=0,kick=0,season=0,runNear=0
let stats={best:0,near:0,air:0,jet:0,chain:0,pattern:0,trail:0,steady:false}
try{Object.assign(stats,JSON.parse(localStorage.dalgaStyle))}catch{}
function keep(){try{localStorage.dalgaStyle=JSON.stringify(stats)}catch{}}
const trails=['#e4fcff','#45fff0','#ffab54','#f086ff','#96ef52']
const patterns=['Düz','Yarış şeridi','Dama','Çapraz']
function resetRun(){nitro=flight=perfect=elapsed=kick=season=runNear=0}
function obstacle(g){
 if(!g.rock)return -500
 const shift=g.kind==='Gemi'?27:g.kind==='Kütük'?12:0
 return g.rock+shift*Math.sin((dist-g.d)/103+g.d)
}
function danger(g){return g.kind==='Gemi'?45:g.kind==='Kütük'?38:32}
function stunt(g,dt){
 elapsed+=dt;kick=Math.max(0,kick-dt);flight=Math.max(0,flight-dt);nitro=Math.max(0,nitro-dt)
 const dz=dist-g.d+150
 if(g.event&&!g.used&&dz>=0&&dz<10&&Math.abs(x-g.place)<34){
 g.used=true;ttl=.76;spark=0
 if(g.event==='ramp'){flight=.72;stats.air++;score+=100;msg='Uçuş  +100';tone(770)}
 else{nitro=g.event==='tunnel'?2.3:1.65;stats.jet++;msg='NİTRO · Kapı başına +100';tone(440)}
 checkGoal();hud()
 }
 const delta=obstacle(g)-x
 if(g.kind==='Girdap'&&Math.abs(dz)<67&&Math.abs(delta)<78&&!flight)v+=Math.sign(delta)*dt*(78-Math.abs(delta))*14
 const gap=Math.hypot(delta,dz*.78)-danger(g)
 if(g.rock&&!flight&&Math.abs(dz)<70)g.minGap=Math.min(g.minGap??999,gap)
 if(dz>53&&g.minGap>=0&&g.minGap<17&&!g.near&&!g.crashed){
 g.near=true;runNear++;stats.near++;const reward=g.minGap<5?400:g.minGap<10?250:150;score+=reward;ttl=.78;msg='Kıl payı!  +'+reward;tone(1230);checkGoal();hud()
 }
 return !flight&&gap<0
}
function altitude(){return flight?3.6*4*(flight/.72)*(1-flight/.72):0}
let engine
function soundscape(){
 if(!audio)return
 if(!engine){
 const master=audio.createGain(),filter=audio.createBiquadFilter()
 master.gain.value=0;master.connect(audio.destination)
 filter.frequency.value=250;filter.connect(master)
 const motor=audio.createOscillator();motor.type='triangle';motor.connect(filter);motor.start()
 const harmonic=audio.createOscillator(),layer=audio.createGain()
 harmonic.type='sawtooth';layer.gain.value=.36;harmonic.connect(layer);layer.connect(filter);harmonic.start()
 const wave=audio.createBufferSource(),buff=audio.createBuffer(1,2*audio.sampleRate,audio.sampleRate)
 const samples=buff.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 wave.buffer=buff;wave.loop=true
 const wind=audio.createBiquadFilter();wind.type='bandpass';wind.Q.value=.5
 wave.connect(wind);wind.connect(master);wave.start()
 const heart=audio.createOscillator(),pulse=audio.createGain()
 heart.frequency.value=62;heart.connect(pulse);pulse.connect(master);heart.start()
 engine={master,motor,wind,pulse,harmonic}
 }
 const {master,motor,wind,pulse}=engine,now=audio.currentTime
 master.gain.setTargetAtTime(mode==='run'&&!muted?.065:0,now,.045)
 motor.frequency.setTargetAtTime(47+Math.min(idx,70)*.59+Math.abs(v)*.03+(nitro?35:0)+Math.sin(elapsed*8)*2,now,.06)
 engine.harmonic.frequency.setTargetAtTime(motor.frequency.value*2.014,now,.035)
 wind.frequency.setTargetAtTime(900+Math.sin(elapsed*3)*280+(nitro?1200:0),now,.08)
 const beat=elapsed%.84
 pulse.gain.setTargetAtTime(lives===1&&(beat<.085||beat>.18&&beat<.24)?2.4:0,now,.025)
}
function overlay(){
 if(mode!=='run')return
 if(lives===1&&!stats.steady){c.strokeStyle='rgba(255,42,30,'+(.33+.22*Math.sin(elapsed*7.5))+')';c.lineWidth=17;c.strokeRect(0,0,400,760)}
 if(nitro&&!stats.steady)for(let i=0;i<25;i++){
 const f=(rand(i)+elapsed*1.8)%1,a=i*2.4
 line(200+Math.cos(a)*f*370,320+Math.sin(a)*f*590,200+Math.cos(a)*f*435,320+Math.sin(a)*f*710,'#ceffff55',2)
 }
 if(routeWeather===3){
 for(let j=0;j<65;j++){const X=(rand(j)*420-elapsed*135%420+420)%420,Y=(rand(j+46)*760+elapsed*680)%760;line(X,Y,X-4,Y+16,'#c7e5ff78',1)}
 if(!stats.steady&&elapsed%7<.24){c.fillStyle='#e4eeee26';c.fillRect(0,0,400,760);let a=95;for(let j=0;j<9;j++){const b=a+rand(j)*45-16;line(a,j*24,b,j*24+24,'#eefaff',2);a=b}}
 }
 const label=regions[season]+' · '+climates[routeWeather]+(nitro?'   ⚡ NİTRO':'')+(perfect>1?'   ×'+Math.min(4,perfect):'')
 c.font='bold 13px system-ui';c.textAlign='center';const w=c.measureText(label).width+22
 c.fillStyle='#05243bbd';c.fillRect(200-w/2,652,w,26);c.fillStyle='#fff3c2';c.fillText(label,200,670)
}
