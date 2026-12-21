const CACHE_PREFIX="npc-village-";
const APP_VERSION="3.0.4";
const CACHE_NAME=CACHE_PREFIX+APP_VERSION;
const VERSION_URL=new URL("__npc_installed_version__",self.registration.scope).href;
const SHELL=["./","./index.html","./manifest.json","./icon.svg","./version.json"];

async function saveInstalledVersion(){
  const cache=await caches.open(CACHE_NAME);
  await cache.put(VERSION_URL,new Response(APP_VERSION,{headers:{"Content-Type":"text/plain","Cache-Control":"no-store"}}));
}
async function readInstalledVersion(){
  const cache=await caches.open(CACHE_NAME);
  const response=await cache.match(VERSION_URL);
  return response?response.text():APP_VERSION;
}
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(SHELL);
  await saveInstalledVersion();
  // Deliberately do not skipWaiting: the user must approve an update.
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)));
  await saveInstalledVersion();
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
  if(new URL(event.request.url).pathname.endsWith("/version.json")){
    event.respondWith(fetch(event.request,{cache:"no-store"}).catch(()=>caches.match(event.request)));
    return;
  }
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok)caches.open(CACHE_NAME).then(cache=>cache.put(event.request,response.clone()));
    return response;
  }).catch(()=>caches.match(event.request).then(response=>response||(event.request.mode==="navigate"?caches.match("./index.html"):undefined))));
});
self.addEventListener("message",event=>{
  if(event.data==="GET_VERSION"){
    event.waitUntil(readInstalledVersion().then(version=>event.ports[0]?.postMessage({version})));
  }
  if(event.data==="SKIP_WAITING")self.skipWaiting();
});