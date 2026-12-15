const pw=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
const server=require('http').createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^[\w.-]+$/.test(file)||!fs.existsSync('dist/Dalga-iPhone/'+file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.png')?'image/png':file.endsWith('.webmanifest')?'application/manifest+json':'text/html; charset=utf-8')
 res.end(fs.readFileSync('dist/Dalga-iPhone/'+file))
})
server.listen(0,'127.0.0.1',async()=>{
 let b
 try{
 let engine=process.argv[2]||'webkit'
 b=await pw[engine].launch(engine==='chromium'?{channel:'msedge',args:['--enable-unsafe-swiftshader']}:{})
 const ctx=await b.newContext({viewport:{width:414,height:896},isMobile:true,hasTouch:true})
 const p=await ctx.newPage();p.setDefaultTimeout(8000)
 p.on('pageerror',e=>console.log(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForSelector('main:not([inert])')
 console.log(engine,await p.evaluate(()=>[typeof race3D,!!navigator.serviceWorker]))
 await p.addStyleTag({content:(await p.locator('style').allTextContents()).join(' ').replaceAll('env(safe-area-inset-top)','44px').replaceAll('env(safe-area-inset-bottom)','34px')});await p.screenshot({path:'dist/iphone11-'+engine+'.png'})
 await p.tap('#dailyMode');await p.tap('#play')
 await p.waitForFunction(()=>dist>75);await p.screenshot({path:'dist/iphone11-race.png'});await p.mouse.move(180,530);await p.mouse.down();await p.mouse.move(240,530);await p.mouse.up()
 console.log(await p.evaluate(()=>{let state=[mode,target];dalgaPause();return [...state,mode]}))
 await p.tap('#play');await p.tap('#pause');await p.tap('#home');await p.tap('#wallet');await p.waitForSelector('#career button')
 {
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 server.close();server.closeAllConnections();await p.reload();await p.waitForSelector('main:not([inert])')
 assert(await p.evaluate(()=>daily));console.log('PASS offline')
 }
 }finally{if(b)await b.close();server.close()}
})




