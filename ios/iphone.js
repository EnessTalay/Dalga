window.dalgaPause=()=>{
 if(mode==='run')panel('pause')
 finger=null;key=0;bank();keep()
 if(audio&&audio.state==='running')audio.suspend().catch(()=>{})
}
addEventListener('pagehide',dalgaPause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)dalgaPause()})
addEventListener('pointerdown',()=>{
 if(audio&&audio.state!=='running')audio.resume().catch(()=>{})
},true)
cv.addEventListener('pointercancel',()=>{finger=null})
cv.addEventListener('webglcontextlost',()=>{if(mode==='run')panel('pause')})
if(location.protocol!=='file:'&&'serviceWorker' in navigator)
 navigator.serviceWorker.register('./sw.js').catch(console.warn)
