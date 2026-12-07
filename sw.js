const CACHE_NAME = 'vigivan-v5';

const ARQUIVOS_CACHE = [
  './painel.html',
  './sensores.html',
  './cameras.html',
  './perfil.html',
  './alertas.html',
  './config.html',
  './ajuda.html',
  './cadastro.html',
  './login.html',
  './senha.html',
  './setup.html',
  './mobile.css',
  './navegacao-mobile.js',
  './painel.js',
  './transicao.js',
  './manifest.json',
  './logo.png',
  './logo2.png',
  './banner.png',
  './frota.png',
  './rota.png',
  './segurança.png',
  './viko.png',
  './viko1.png',
  './viko2.png',
  './viko3.png',
  './viko4.png',
  './viko5.png',
  './viko8.png',
  './viko9.gif'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(
        ARQUIVOS_CACHE.map((url) => cache.add(url))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(
        nomes
          .filter((nome) => nome !== CACHE_NAME)
          .map((nome) => caches.delete(nome))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Páginas HTML: sempre prioriza rede para não exibir telas antigas ou offline indevidas
  if (event.request.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(event.request)
        .then((resposta) => {
          if (resposta && resposta.ok) {
            const copia = resposta.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
          }
          return resposta;
        })
        .catch(() =>
          caches.match(event.request)
            .then((salvo) => salvo || caches.match('./login.html') || caches.match('./painel.html'))
        )
    );
    return;
  }

  // Arquivos estáticos (CSS, JS, imagens): rede com atualização em segundo plano
  event.respondWith(
    caches.match(event.request).then((salvo) => {
      const buscaRede = fetch(event.request)
        .then((resposta) => {
          if (resposta && resposta.status === 200) {
            const copia = resposta.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
          }
          return resposta;
        })
        .catch(() => salvo);

      return salvo || buscaRede;
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
      for (const cliente of lista) {
        if ('focus' in cliente) return cliente.focus();
      }
      return self.clients.openWindow('./painel.html');
    })
  );
});