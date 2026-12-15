const key="dalga-ios-3857ee1b9ace30c7",files=["180.png", "192.png", "512.png", "art.js", "boat.js", "career.js", "extras.js", "game.js", "helm.js", "hull.js", "index.html", "iphone.js", "league.js", "manifest.webmanifest", "marina.js", "marine.js", "motion.js", "nature.js", "pilot.js", "port.js", "quality.js", "ride.js", "routes.js", "scene.js", "THREE-LICENSE.txt", "three.min.js"]
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('dalga-ios-')&&k!==key)await caches.delete(k)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET')e.respondWith(caches.open(key).then(async c=>(await c.match(e.request.mode==='navigate'?'index.html':e.request))||fetch(e.request)))
})
