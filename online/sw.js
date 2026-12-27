const prefix='bg-planner-'+self.registration.scope+'-'
const version=prefix+'online-26b9ac69a184be83'
const assets=["index.html","app.js","settings.js","themes.css","journal.png","rose.png","platform.js","icon-180.png","icon-192.png","icon-512.png","cloud.js","manifest.webmanifest","edition.js"]
const urls=assets.map(f=>new URL(f,self.registration.scope).href)
self.oninstall=e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version||/^bg-budget-[1-4]$/.test(name))await caches.delete(name)
 await self.clients.claim()
})())
self.onfetch=e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url)
 if(url.origin!==location.origin)return
 url.search=''
 const key=url.href===self.registration.scope?urls[0]:url.href
 if(urls.includes(key))e.respondWith(caches.open(version).then(c=>c.match(key)).then(hit=>hit||fetch(e.request)))
}
