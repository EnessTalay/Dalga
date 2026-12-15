const series=['Kıyı','Açık deniz','Tente','Kabin','Offshore']
;['Meltem','Kuzey','Ada','Şimşek','Bora','Atlas','İnci','Kasırga','Ege','Akıntı','Yakamoz','Volkan','Girdap','Okyanus','Safir','Kutup'].forEach((name,i)=>{
 fleet.push([name,140+i*45,series[1+Math.floor(i/4)]+' · '+['Sport','Twin','Yat','GT'][i%4]])
})
function paintColor(){return stats.paint||palette[skin]}
function miniature(ctx,id,X,Y,scale){
 ctx.save();ctx.translate(X,Y);ctx.scale(scale,scale)
 const k=Math.floor(id/4),col=paintColor()
 ctx.scale([1,.92,1.05,.9,1.09][k],[1,1.08,.94,1.14,1.04][k])
 vessel(ctx,0,0,0,col,id%4)
 ctx.fillStyle=col
 if(k===1){ctx.fillRect(-17,-4,3,23);ctx.fillRect(14,-4,3,23)}
 if(k===2)ctx.fillRect(-12,0,24,16)
 if(k===3){ctx.fillStyle='#164459';ctx.fillRect(-9,-6,18,21)}
 if(k===4){ctx.fillRect(-15,18,30,5);ctx.fillRect(-14,24,5,8);ctx.fillRect(9,24,5,8)}
 for(let j=0;j<stats.pattern;j++){ctx.fillStyle=j%2?'#fff':'#142c44';ctx.fillRect(-6+j*5,5,3,13)}
 ctx.restore()
}
function docks(){
 const board=$('#docks'),ctx=board.getContext('2d')
 board.width=640;board.height=216*Math.ceil(owned.length/5)
 ctx.fillStyle='#086883';ctx.fillRect(0,0,640,board.height)
 for(let i=0;i<board.height*2;i++){
 ctx.fillStyle='#a3f7ff35';ctx.fillRect(rand(i)*640,rand(i+9)*board.height,rand(i+1)*26,2)
 }
 owned.forEach((id,j)=>{
 const X=64+128*(j%5),Y=216*Math.floor(j/5)
 for(let k=0;k<8;k++){
 ctx.fillStyle=k%2?'#9f663e':'#c28b57';ctx.fillRect(X-64,Y+k*4,128,3)
 ctx.fillRect(X-61,Y+32+k*14,11,13)
 }
 if(ship===id){ctx.fillStyle='#ffd55a';ctx.fillRect(X-37,Y+33,74,5)}
 miniature(ctx,id,X,Y+108,1.9)
 ctx.fillStyle=ship===id?'#ffe583':'white';ctx.textAlign='center';ctx.font='bold 20px system-ui';ctx.fillText(fleet[id][0],X,Y+199)
 })
}
$('#docks').onclick=e=>{
 const r=e.currentTarget.getBoundingClientRect()
 const n=Math.floor((e.clientY-r.top)*e.currentTarget.height/r.height/216)*5+Math.floor((e.clientX-r.left)*5/r.width)
 if(owned[n]!==undefined){ship=owned[n];bank();port()}
}
function profile(){
 const badges=[['İlk on',stats.best>=10],['Uçuş',stats.air>0],['Kıl payı',stats.near>0],['Jet',stats.jet>0],['Kusursuz',stats.chain>=4],['Koleksiyon',owned.length>=5]]
 $('#profile').textContent=pilot+' · '+owned.length+'/20 tekne · '+stats.best+' kapı'
 const archive=JSON.parse(localStorage.dalgaLeague1||'null')
 const past=archive?.table?.find(r=>r.name===archive.pilot)
 const last=JSON.parse(localStorage.dalgaLeague4||'null')
 const best4=last?.table?.find(r=>r.name===last.pilot)
 const archive5=JSON.parse(localStorage.dalgaLeague5||'null')
 const best5=archive5?.table?.find(r=>r.name===archive5.pilot)
 $('#oldScore').textContent=[best5?'5–6 · '+fmt(best5.points):'',past?'3.0 · '+fmt(past.points):'',best4?'4.0 · '+fmt(best4.points):''].filter(Boolean).join('  /  ')
 $('#badges').replaceChildren()
 badges.forEach(([label,on])=>{const span=document.createElement('span');span.textContent=(on?'★ ':'☆ ')+label;span.style.color=on?'#ffe287':'#a2b6c5';$('#badges').append(span)})
 $('#paint').style.background=paintColor();$('#decal').textContent=patterns[stats.pattern]
 $('#wakeColor').textContent=['Köpük','Turkuaz','Gün batımı','Mor','Limon'][stats.trail]
 $('#steady').checked=stats.steady
 docks()
}
const customColors=['#ff5737','#ffc629','#32cbc7','#ea75ff','#1745ed','#a9ec34','#161830','#fefefe','#ed2087','#b87332']
$('#paint').onclick=()=>{stats.paint=customColors[(customColors.indexOf(paintColor())+1)%customColors.length];keep();port()}
$('#decal').onclick=()=>{stats.pattern=(stats.pattern+1)%4;keep();port()}
$('#wakeColor').onclick=()=>{stats.trail=(stats.trail+1)%5;keep();port()}
$('#steady').onchange=e=>{stats.steady=e.target.checked;keep()}
