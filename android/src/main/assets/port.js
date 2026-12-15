let gold=0,ship=0,owned=[0],loot=0,spark=0
try{
 const data=JSON.parse(localStorage.dalgaPort)
 if(data){gold=data.gold;ship=data.ship;owned=data.owned}
}catch{}
function bank(){
 try{localStorage.dalgaPort=JSON.stringify({gold,ship,owned})}
 catch{$('#wallet').textContent='Kayıt yapılamadı';return}
 $('#wallet').textContent='⚓ Marina  ·  '+gold+' altın'
}
function refreshPort(){port()}
function port(){
 career.render()
 pilotSession.show()
 profile()
 $('#port').hidden=false
 $('#balance').textContent=gold+' altın'
 $('#cards').replaceChildren()
 fleet.forEach(([name,price,info],id)=>{
 const card=document.createElement('button')
 const has=owned.includes(id)
 card.disabled=id===ship||(!has&&gold<price)
 card.innerHTML='<canvas width="100" height="160"></canvas><div>'+name+'<small>'+info+'</small></div><b>'+(id===ship?'Seçili':has?'Seç':price+' altın')+'</b>'
 const ctx=card.firstChild.getContext('2d')
 ctx.scale(2,2);miniature(ctx,id,25,40,1)
 card.onclick=()=>{
 if(!owned.includes(id)){
 if(gold<price)return
 gold-=price;owned.push(id)
 }
 ship=id;bank();port();tone(780)
 }
 $('#cards').append(card)
 })
}
$('#wallet').onclick=port
$('#close').onclick=()=>{$('#port').hidden=true}
bank()

panel('menu');requestAnimationFrame(()=>requestAnimationFrame(()=>{initRaceView();requestAnimationFrame(frame)}))
