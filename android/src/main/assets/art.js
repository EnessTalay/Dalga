const fleet=[
 ['Poyraz',0,'Klasik sürat teknesi'],
 ['Lodos',20,'Çift gövde'],
 ['Orka',55,'Spor yat'],
 ['Fırtına',110,'Yarış katamaranı']
]
function vessel(ctx,X,Y,a,color,id){
 ctx.save();ctx.translate(X,Y);ctx.rotate(a)
 const fill=(path,style)=>{ctx.fillStyle=style;ctx.fill(new Path2D(path))}
 const alloy=ctx.createLinearGradient(-18,0,18,0)
 ;['#657580','#eef8ff','#a1b7c1','#fff','#577083'].forEach((v,i)=>alloy.addColorStop(i/4,v))
 const glass=ctx.createLinearGradient(0,-20,0,9)
 glass.addColorStop(0,'#9cecfa');glass.addColorStop(.42,'#164764');glass.addColorStop(1,'#091826')
 if(id%2){
 for(const s of [-1,1]){
 ctx.save();ctx.scale(s,1)
 fill('M10 22 L12 -13 L18 -32 Q22 -4 19 24 Z',alloy)
 fill('M15 17 L18 -21 L18 19 Z',color);ctx.restore()
 }}
 if(id!==3){
 ctx.save();if(id===1)ctx.scale(.77,.93)
 boat(ctx,0,0,0,color)
 fill('M-10 1 Q0 -12 10 1 L8 5 Q0 0 -8 5Z',glass)
 ctx.restore()
 }
 if(id===2){
 fill('M0 -36 Q17 -21 16 25 L-16 25 Q-17 -21 0 -36',alloy)
 fill('M-11 7 L-10 -8 Q0 -23 10 -8 L11 7Z',glass)
 fill('M-7 5L-7 -5 Q0 -12 7 -5 L7 5Z',color)
 ctx.fillStyle='#965931';ctx.fillRect(-12,11,24,12)
 for(let j=-11;j<=11;j+=3){ctx.fillStyle='#eec58b';ctx.fillRect(j,11,1,12)}
 }
 if(id===3){
 fill('M-17 -7L0 -25L17 -7L16 20L-16 20Z','#121e2f')
 fill('M0 -35L11 17L0 26L-11 17Z',color)
 fill('M0 -18Q8 -8 6 7L-6 7Q-8 -8 0 -18',glass)
 ctx.fillStyle=alloy;ctx.fillRect(-20,16,40,5)
 }
 ctx.restore()
}
// Two seamless height fields give the water independent ripple speeds.
function surface(seed){
 const tile=document.createElement('canvas');tile.width=512;tile.height=512
 const pen=tile.getContext('2d'),im=pen.createImageData(512,512)
 const tau=Math.PI*2
 for(let j=0;j<512;j++){
 const y=j*tau/512
 for(let i=0;i<512;i++){
 const x=i*tau/512,k=(j*512+i)*4
 const q=Math.sin(5*x+3*y+seed)+.45*Math.cos(12*x-8*y)
 const z=Math.sin(y*23+q*3)+.56*Math.sin(y*44-x*4+q*5)+.33*Math.cos(x*17+y*87+q*6)
 const v=z>0?255:0
 im.data[k]=im.data[k+1]=im.data[k+2]=v
 im.data[k+3]=Math.min(190,Math.abs(z)*18+Math.max(0,z-1.38)*260)
 }}
 pen.putImageData(im,0,0);return tile
}
let water
function sea(scroll){
 water??=[surface(1),surface(7)]
 for(let n=0;n<2;n++){
 c.globalAlpha=n?.46:.78
 const h=n?242:358,offset=(scroll+t*(n?-16:12))%h
 for(let y=offset-h;y<760;y+=h)c.drawImage(water[n],-46+Math.sin(t*.6+n)*38,y,500,h+1)
 }
 c.globalAlpha=1
 const light=level===1?'255,214,128':'210,255,255'
 for(let j=0;j<112;j++){
 const y=(rand(j+10)*760+scroll)%760,a=208+Math.sin(y*.009+t*.3)*30+(rand(j+73)-.5)*145
 const f=Math.max(0,Math.sin(t*3+j))
 line(a,y,a+f*10,y-.7,'rgba('+light+','+f*.65+')',1.4)
 }
}
function stone(a,b,r,seed){
 c.save();c.translate(a,b);c.scale(r/20,r/20)
 dot(3,6,22,'#00273975')
 for(let i=0;i<30;i++){
 const q=i*2.4,u=19+rand(i+seed)*7+Math.sin(t*3+i)*2
 dot(Math.sin(q)*u,Math.cos(q)*u,1+rand(i)*3,'#d7ffff96')
 }
 const pts=Array.from({length:9},(_,i)=>{let u=15+rand(seed+i)*7;return [Math.cos(i*.698)*u,Math.sin(i*.698)*u]})
 for(let i=0;i<9;i++){
 c.beginPath();c.moveTo(-5,-7);c.lineTo(...pts[i]);c.lineTo(...pts[(i+1)%9]);c.closePath()
 c.fillStyle=['#45505c','#293942','#34444c','#56616b','#988d7f','#c5b8a0','#a99d88','#687377','#44535b'][i];c.fill()
 }
 c.restore()
}
function treasure(a,b){
 c.save();c.translate(a,b)
 const halo=c.createRadialGradient(0,0,3,0,0,23)
 halo.addColorStop(0,'#fff880ac');halo.addColorStop(1,'#ffd50000')
 dot(0,0,23,halo);c.scale(.82+.18*Math.cos(t*6+b*.01),1)
 dot(0,2,11,'#995009');dot(0,0,11,'#fff4a2');dot(0,0,9,'#ec8a09');dot(0,1,8,'#ffce27')
 c.fillStyle='#fff9cd';c.fill(new Path2D('M0 -7L2 -2L6 0L2 2L0 7L-2 2L-6 0L-2 -2Z'))
 c.restore()
}
