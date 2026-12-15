const fs=require('fs'),path=require('path'),es=require('esbuild')
const src='src/main/assets',out='build/ax7'
fs.mkdirSync(out,{recursive:true})
for(const f of fs.readdirSync(src)){
 let content=fs.readFileSync(src+'/'+f,'utf8')
 if(f.endsWith('.js'))content=es.transformSync(content,{target:'chrome70',minify:f==='three.min.js'}).code
 if(f==='index.html')content=content.replace('<script src="boat.js">','<script src="compat.js"></script><script src="boat.js">').replace('</style><div id="launch"',`
 @supports not (width:min(10px,20px)){
 body{display:flex;align-items:center;justify-content:center;height:100vh}
 main{width:100vw;max-width:62vh}
 canvas,section,#launch,#league,#port{top:0;left:0;right:0;bottom:0}
 #launch b{font-size:16vw}h1{font-size:9vh}
 section{padding:10vh 5% 3vh}
 #play{height:52px}#cards button{height:86px}#score,#status,#direction,#rival{font-size:12px}
 header,#wallet{top:12px}#dash{top:65px;grid-gap:5px}
 #league input,#cards canvas,#badges span{margin-right:8px}
 #styleRow label{margin:0 2px}
 }
 </style><div id="launch"`)
 fs.writeFileSync(out+'/'+f,content)
}
fs.writeFileSync(out+'/compat.js',`
window.globalThis=window;
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){this.textContent='';this.append.apply(this,arguments)}
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=CanvasRenderingContext2D.prototype.rect
for(const p of [Array.prototype,String.prototype,Float32Array.prototype])if(!p.at)p.at=function(i){return this[i<0?this.length+i:i]}
if(!window.ResizeObserver)window.ResizeObserver=class{constructor(fn){this.fn=fn}observe(){window.addEventListener('resize',this.fn)}}
`)

