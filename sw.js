// فائلیں بدلنے پر ورژن بڑھائیں
const CACHE="paxtoon-static-v5";
const FILES=["./","manifest.webmanifest","logo.png","cover.jpg","icon-192.png","icon-512.png"];
const URLS=FILES.map(f=>new URL(f,self.registration.scope).href);
const good=(r,url)=>r.ok&&!r.redirected&&(url===URLS[0]||!(r.headers.get("content-type")||"").includes("text/html"));
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await Promise.allSettled(URLS.map(async u=>{const r=await fetch(u,{cache:"reload"});if(good(r,u))await c.put(u,r)}));
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith("paxtoon-")&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 // API، بکنگ، ایڈمن اور بیرونی درخواستیں کبھی کیش نہیں ہوتیں
 if(req.method!=="GET"||url.origin!==location.origin||url.pathname.startsWith("/api/"))return;
 let key=url.origin+url.pathname;
 if(key===URLS[0]+"index.html")key=URLS[0];
 if(!URLS.includes(key))return;
 // پہلے نیٹ ورک، آف لائن ہونے پر کیش
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{const r=await fetch(req);if(good(r,key))await c.put(key,r.clone());return r}
  catch(err){return (await c.match(key))||Response.error()}
 })());
});
