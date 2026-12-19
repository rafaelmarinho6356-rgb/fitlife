const CACHE_NAME = 'fitlife-v14-3-athlete-nutrition';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './assets/login-feminino.webp','./assets/login-masculino.webp','./assets/atleta-destaque.webp','./assets/refeicao-cafe.webp','./assets/refeicao-almoco.webp','./assets/refeicao-lanche.webp'];
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    // O vídeo é grande: tenta pré-carregar separadamente para não impedir a instalação se faltar espaço.
    try { await cache.add('./assets/intro-fitlife.mp4'); } catch(e) { console.warn('Vídeo ficará disponível pela rede:',e); }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async()=>{
    try {
      const response=await fetch(request);
      if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}
      return response;
    } catch(e) {
      const cached=await caches.match(request);
      if(cached)return cached;
      // Só navegações HTML recebem fallback; nunca entregar index.html como se fosse um MP4.
      if(request.mode==='navigate')return caches.match('./index.html');
      return new Response('Recurso indisponível offline',{status:503,headers:{'Content-Type':'text/plain'}});
    }
  })());
});
