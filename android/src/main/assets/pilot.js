const pilotSession=(()=>{
 const key='dalgaPilot61',duration=900
 const block=()=>({seconds:0,frames:0,slow:0,freeze:0})
 const empty=()=>({all:block(),first:block(),last:block(),attempts:0,jet:0,normal:0,jetMiss:0,miss:0,jetCrash:0,crash:0,webgl:0,canvas:0})
 let data=empty(),dirty=false
 try{data=JSON.parse(localStorage.getItem(key))||data}catch{}
 const fmtTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
 function save(){
  if(!dirty)return
  try{localStorage.setItem(key,JSON.stringify(data));dirty=false}
  catch{$('#pilotWarn').textContent='Cihaz kaydı yapılamadı. Raporu kopyala.'}
 }
 function active(){return stats.metrics&&data.all.seconds<duration}
 function tick(dt){
  if(!active()||mode!=='run'||document.hidden||dt<=0||!Number.isFinite(dt))return
  const start=data.all.seconds
  function add(b){b.frames++;b.seconds+=dt;if(dt>.05)b.slow++;if(dt>.25)b.freeze++}
  add(data.all)
  if(start<180)add(data.first)
  if(start>=720)add(data.last)
  data[race3D?'webgl':'canvas']++
  dirty=true
  if(!active())save()
 }
 function gate(jet,missed){
  if(!active())return
  data[jet?'jet':'normal']++
  if(missed)data[jet?'jetMiss':'miss']++
  dirty=true
 }
 function crash(jet){if(active()){data[jet?'jetCrash':'crash']++;dirty=true}}
 function attempt(){if(active()){data.attempts++;dirty=true}}
 function row(label,b){
  return label+' · '+(b.frames?(b.frames/b.seconds).toFixed(1)+' FPS · '+b.slow+'/'+b.frames+' uzun kare (%'+(100*b.slow/b.frames).toFixed(1)+') · '+b.freeze+' kare >250 ms':'Henüz veri yok')
 }
 function show(){
  $('#pilotBox').hidden=!stats.metrics
  const b=data.all
  $('#pilotProgress').value=b.seconds
  $('#pilotTitle').textContent='Cihaz testi · '+fmtTime(Math.min(900,b.seconds))+' / 15:00'
  const result=b.seconds<900?'Eksik ölçüm':b.frames/b.seconds>=30&&b.slow/b.frames<.05?'Kare hızı ve süre eşikleri geçti':'Performansı incele'
  $('#pilotText').value=[
   'DALGA 6.1 · '+result+' · '+b.seconds.toFixed(2)+' sn · '+data.attempts+' yarış',
   row('Toplam',b),row('İlk 3 dk',data.first),row('Son 3 dk',data.last),
   'Nitro · '+data.jet+' kapı / '+data.jetMiss+' kaçan / '+data.jetCrash+' çarpma',
   'Normal · '+data.normal+' kapı / '+data.miss+' kaçan / '+data.crash+' çarpma',
   '3B '+data.webgl+' kare · 2B '+data.canvas+' kare'
  ].join('\n')
 }
 $('#copyTrial').onclick=async()=>{
  const el=$('#pilotText')
  el.focus();el.select();el.setSelectionRange(0,el.value.length)
  try{if(navigator.clipboard)await navigator.clipboard.writeText(el.value)
   else if(!document.execCommand('copy'))throw Error()
   $('#pilotWarn').textContent='Rapor kopyalandı.'
  }catch{$('#pilotWarn').textContent='Metni basılı tutarak kopyala.'}
 }
 $('#restartTrial').onclick=()=>{$('#resetTrial').hidden=false}
 $('#cancelTrial').onclick=()=>{$('#resetTrial').hidden=true}
 $('#confirmTrial').onclick=()=>{
  data=empty();dirty=true;save();show()
  $('#resetTrial').hidden=true;$('#pilotWarn').textContent='Yeni ölçüm hazır.'
 }
 $('#monitor').addEventListener('change',show)
 addEventListener('pagehide',save)
 return {tick,gate,crash,attempt,save,show}
})()
