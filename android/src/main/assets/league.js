const fmt=n=>n.toLocaleString('tr-TR')
const nameOK=s=>/^[A-Za-z0-9ÇĞİÖŞÜçğıöşü_-]{2,14}$/.test(s)
let pilot='Kaptan'+Math.floor(1000+Math.random()*9000),table=[],selected='',goal=null,passed='',acc=0,daily=false,raceDay=''
let persist,syncLeague,myBest,rankText,submitRecord,chooseTarget,checkGoal,code,board,closeBoard
;(()=>{
 const sortTable=t=>t.sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name,'tr'))
 const cleanTable=a=>Array.isArray(a)?sortTable(a.filter(r=>r&&typeof r.name==='string'&&nameOK(r.name)&&Number.isFinite(r.points)&&r.points>=0).map(r=>({name:r.name,points:r.points}))):[]
 const fmtDay=k=>/^\d{8}$/.test(k)?k.slice(6,8)+'.'+k.slice(4,6)+'.'+k.slice(0,4):''
 const shortDay=k=>/^\d{8}$/.test(k)?k.slice(6,8)+'.'+k.slice(4,6):''
 const pruneDays=(days,today,keep)=>{
  if(!/^\d{8}$/.test(today))return
  const d=new Date(Date.UTC(+today.slice(0,4),+today.slice(4,6)-1,+today.slice(6,8)-6))
  const min=d.getUTCFullYear()+String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0')
  for(const k of Object.keys(days)){
   if(k!==keep&&(!/^\d{8}$/.test(k)||k<min))delete days[k]
  }
 }
 const store={free:{table:[],selected:''},days:{}}
 try{
  const saved=JSON.parse(localStorage.dalgaLeague7||'null')
  if(saved&&typeof saved==='object'){
   if(typeof saved.pilot==='string'&&nameOK(saved.pilot))pilot=saved.pilot
   daily=Boolean(saved.daily)
   if(saved.free&&typeof saved.free==='object'){
    store.free={table:cleanTable(saved.free.table),selected:typeof saved.free.selected==='string'?saved.free.selected:''}
   }
   if(saved.days&&typeof saved.days==='object'){
    for(const [k,v] of Object.entries(saved.days)){
     if(/^\d{8}$/.test(k)&&v&&typeof v==='object'){
      store.days[k]={table:cleanTable(v.table),selected:typeof v.selected==='string'?v.selected:''}
     }
    }
   }
  }else{
   for(const key of ['dalgaLeague1','dalgaLeague4','dalgaLeague5']){
    const old=JSON.parse(localStorage[key]||'null')
    if(old&&typeof old.pilot==='string'&&nameOK(old.pilot))pilot=old.pilot
   }
  }
 }catch{}
 const updateModeUI=()=>{
  const f=$('#freeMode'),d=$('#dailyMode')
  if(f){
   f.setAttribute('aria-pressed',String(!daily))
   f.textContent='Serbest'
  }
  if(d){
   d.setAttribute('aria-pressed',String(daily))
   d.textContent=raceDay?'Günlük · '+shortDay(raceDay):'Günlük'
  }
 }
 persist=()=>{
  const snap={table:table.map(r=>({name:r.name,points:r.points})),selected}
  if(daily){
   if(!raceDay&&typeof dailyKey==='function')raceDay=dailyKey()
   if(raceDay){
    if(snap.table.length||snap.selected)store.days[raceDay]=snap
    else delete store.days[raceDay]
   }
  }else{
   store.free=snap
  }
  const today=typeof dailyKey==='function'?dailyKey():raceDay
  pruneDays(store.days,today,raceDay)
  try{
   localStorage.dalgaLeague7=JSON.stringify({pilot,daily,free:store.free,days:store.days})
  }catch{
   $('#best').textContent='Bu cihazda kayıt yapılamıyor'
  }
 }
 syncLeague=()=>{
  if(typeof mode!=='undefined'&&(mode==='run'||mode==='pause'))return
  if(typeof dailyKey==='function')raceDay=dailyKey()
  pruneDays(store.days,raceDay,raceDay)
  const active=daily?store.days[raceDay]:store.free
  table=active?active.table.map(r=>({name:r.name,points:r.points})):[]
  selected=active?active.selected:''
  updateModeUI()
  if(!$('#league').hidden)board()
 }
 myBest=()=>table.find(r=>r.name===pilot)?.points||0
 rankText=()=>{
  const r=table.findIndex(a=>a.name===pilot)
  return r<0?'İlk rekorunu oluştur':(1+table.filter(a=>a.points>table[r].points).length)+'. sıra · '+fmt(myBest())+' puan'
 }
 submitRecord=(name,points)=>{
  const row=table.find(r=>r.name===name)
  if(!row)table.push({name,points})
  else if(points>row.points)row.points=points
  sortTable(table)
  persist()
 }
 chooseTarget=()=>{
  goal=table.find(r=>r.name===selected&&r.name!==pilot&&r.points>=score)
  if(!goal)goal=table.slice().reverse().find(r=>r.name!==pilot&&r.points>=score)
  if(!goal&&myBest()>=score&&myBest())goal={name:'Rekorun',points:myBest()}
  $('#rival').textContent=goal?goal.name+'  ·  Geçmek için +'+fmt(goal.points-score+10):table.length?'Zirvedesin · Farkı aç':'İlk rekorunu belirle'
 }
 checkGoal=()=>{
  if(goal&&score>goal.points){
   passed=goal.name;msg=passed==='Rekorun'?'Yeni kişisel rekor!':passed+' geçildi!'
   ttl=1.1;spark=0
  }
  chooseTarget()
 }
 // Transfer codes detect typing mistakes. They do not authenticate the sender.
 code=(name,points,prefix)=>{
  const day=raceDay||(typeof dailyKey==='function'?dailyKey():'')
  const tag=prefix||(daily?'D7'+day:'D7F')
  const value=tag+'.'+name+'.'+(points/10).toString(36).toUpperCase()
  let check=0
  for(const ch of value)check=(check*31+ch.charCodeAt(0))%1296
  return value+'.'+check.toString(36).toUpperCase().padStart(2,'0')
 }
 board=()=>{
  $('#league').hidden=false;$('#nick').value=pilot
  $('#notice').textContent=''
  $('#mycode').value=myBest()?code(pilot,myBest()):''
  $('#copy').disabled=!myBest()
  $('#rows').replaceChildren()
  const label=daily?'Günlük '+fmtDay(raceDay):'Serbest'
  $('#summary').textContent=label+' · '+pilot+' · '+rankText()
  if(!table.length)$('#rows').textContent='Henüz skor yok. Yarışı bitir veya arkadaşının kodunu ekle.'
  table.forEach(r=>{
   const btn=document.createElement('button')
   const rank=table.findIndex(a=>a.points===r.points)+1
   btn.textContent=rank+'.  '+r.name+(r.name===pilot?'  (sen)':r.name===selected?'  ✓':'')+'   ·   '+fmt(r.points)
   btn.disabled=r.name===pilot
   btn.className=r.name===selected?'chosen':''
   btn.onclick=()=>{selected=r.name;persist();closeBoard()}
   $('#rows').append(btn)
  })
 }
 closeBoard=()=>{
  $('#league').hidden=true
  if(mode==='menu')panel('menu')
 }
 const setMode=isDaily=>{
  if(mode!=='menu')return
  daily=isDaily
  syncLeague()
  persist()
  panel('menu')
 }
 $('#freeMode').onclick=()=>setMode(false)
 $('#dailyMode').onclick=()=>setMode(true)
 $('#leagueClose').onclick=closeBoard
 $('#ranking').onclick=board
 $('#saveNick').onclick=()=>{
  const name=$('#nick').value.trim()
  if(!nameOK(name)){$('#notice').textContent='2–14 harf veya sayı kullan. Boşluk yerine _ yaz.';return}
  if(name!==pilot){
   const boards=[table,store.free.table,...Object.values(store.days).map(b=>b.table)]
   if(boards.some(t=>t.some(r=>r.name===name))){$('#notice').textContent='Bu takma ad zaten kullanılıyor.';return}
   for(const t of boards){
    const me=t.find(r=>r.name===pilot)
    if(me){me.name=name;sortTable(t)}
   }
   pilot=name;persist()
  }
  board();$('#notice').textContent='Takma ad kaydedildi.'
 }
 $('#addCode').onclick=()=>{
  const value=$('#invite').value.trim()
  const parts=value.split('.')
  if(parts.length!==4){$('#notice').textContent='Kod geçersiz. Büyük ve küçük harfleri kontrol et.';return}
  const [tag,name,str]=parts,points=parseInt(str,36)*10
  const isFree=tag==='D7F',isDaily=/^D7\d{8}$/.test(tag)
  if((!isFree&&!isDaily)||!name||!nameOK(name)||!Number.isSafeInteger(points)||points<100||code(name,points,tag)!==value){
   $('#notice').textContent='Kod geçersiz. Büyük ve küçük harfleri kontrol et.';return
  }
  if(daily&&isFree){$('#notice').textContent='Bu kod Serbest mod için. Günlük modda kullanılamaz.';return}
  if(!daily&&isDaily){$('#notice').textContent='Bu kod Günlük mod için. Serbest modda kullanılamaz.';return}
  if(daily&&isDaily&&tag.slice(2)!==raceDay){
   $('#notice').textContent='Bu kod '+fmtDay(tag.slice(2))+' gününe ait. Bu tablo '+fmtDay(raceDay)+' için.';return
  }
  if(name===pilot){$('#notice').textContent='Takma adlar aynı. Önce kendi adını değiştir.';return}
  selected=name;submitRecord(name,points);$('#invite').value='';board()
  $('#notice').textContent=name+' hedef seçildi.'
 }
 $('#copy').onclick=async()=>{
  const field=$('#mycode')
  field.focus();field.select();field.setSelectionRange(0,field.value.length)
  try{
   if(navigator.clipboard)await navigator.clipboard.writeText(field.value)
   else if(!document.execCommand('copy'))throw Error()
   $('#notice').textContent='Kopyalandı. Kodu arkadaşına gönderebilirsin.'
  }catch{$('#notice').textContent='Kodu seçip kopyala.'}
 }
 syncLeague()
 persist()
})()

