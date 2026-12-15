from pathlib import Path
import shutil,json,hashlib
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parent
native=root/'ios'
game=native/'Game'
web=root/'dist'/'Dalga-iPhone'
for d in [game,web]:d.mkdir(parents=True,exist_ok=True)
assets=root/'android/src/main/assets'
for f in assets.iterdir():
 if f.suffix in ['.js','.txt']:shutil.copy(f,game)
shutil.copy(native/'iphone.js',game)
h=(assets/'index.html').read_text(encoding='utf8').replace('</html>','<script src="iphone.js"></script></html>')
h=h.replace('</style>','''
body,button,input,textarea{font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif}
html,body{overflow:hidden;overscroll-behavior:none;-webkit-touch-callout:none}
#port,#league{padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(20px,env(safe-area-inset-bottom));touch-action:pan-y}
input,textarea{font-size:16px;user-select:text;-webkit-user-select:text}
</style>''')
(game/'index.html').write_text(h,encoding='utf8')
for f in game.iterdir():shutil.copy(f,web)
(web/'index.html').write_text(h.replace('<title>','''<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><title>'''),encoding='utf8')
def dump(f,data):f.write_text(json.dumps(data),encoding='utf8')
icon=native/'Assets.xcassets/AppIcon.appiconset'
icon.mkdir(parents=True,exist_ok=True)
info=dict(version=1,author='xcode')
dump(icon.parent/'Contents.json',dict(info=info))
dump(icon/'Contents.json',dict(info=info,images=[dict(filename='Icon.png',idiom='universal',platform='ios',size='1024x1024')]))
im=Image.new('RGB',(2160,2160),'#053052')
def poly(color,pts):ImageDraw.Draw(im).polygon([(x*20,y*20) for x,y in pts],fill=color)
for side in [1,-1]:poly('#00babc',[(54+side*x,y) for x,y in [(54,95),(4,29),(28,108),(54,108)]])
def arc(a,b,c):
 return [tuple((1-t)**2*x+2*(1-t)*t*y+t*t*z for x,y,z in zip(a,b,c)) for t in [i/64 for i in range(65)]]
poly('white',arc((54,17),(75,45),(70,82))+arc((38,82),(33,45),(54,17)))
poly('#fa5029',[(54,24),(63,46),(45,46)])
poly('#fa5029',[(42,67),(66,67),(66,78),(42,78)])
poly('#092944',arc((42,57),(54,42),(66,57))+arc((66,61),(54,54),(42,61)))
im.resize((1024,1024)).save(icon/'Icon.png')
for n in [180,192,512]:im.resize((n,n)).save(web/f'{n}.png')
dump(web/'manifest.webmanifest',dict(name='DALGA',short_name='DALGA',start_url='./index.html',scope='./',display='standalone',orientation='portrait',theme_color='#05253b',background_color='#05253b',icons=[dict(src=f'{i}.png',sizes=f'{i}x{i}',type='image/png') for i in (192,512)]))
files=sorted(f for f in web.iterdir() if f.is_file() and f.name!='sw.js')
version=hashlib.sha256(b''.join(f.read_bytes() for f in files)).hexdigest()[:16]
(web/'sw.js').write_text('const key="dalga-ios-'+version+'",files='+json.dumps([f.name for f in files])+"""
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('dalga-ios-')&&k!==key)await caches.delete(k)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET')e.respondWith(caches.open(key).then(async c=>(await c.match(e.request.mode==='navigate'?'index.html':e.request))||fetch(e.request)))
})
""",encoding='utf8')
shutil.make_archive(str(root/'dist'/'Dalga-iOS-source'),'zip',native)
shutil.make_archive(str(root/'dist'/'Dalga-PWA'),'zip',web)


