const base=self.registration.scope
const cacheName='trip-v3-'+base
const assets=['index.html','manifest.json','icon-192.png','icon-512.png'].map(p=>new URL(p,base).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(assets.map(p=>new Request(p,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.delete('trip-v2-'+base)])))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url)
 url.search='';url.hash=''
 const target=url.href===base?assets[0]:url.href
 if(!assets.includes(target))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const saved=await cache.match(target)
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000)
  try{
   const r=await fetch(e.request,{signal:controller.signal,cache:'no-cache'})
   if(!r.ok)return saved||r
   if(!r.redirected)await cache.put(target,r.clone()).catch(()=>{})
   return r
  }catch{return saved||Response.error()}finally{clearTimeout(timer)}
 })())
})

