/* حفظ برامج مجموعة سعد النفيسة التقنية على الجهاز والعمل دون نت.
   التحديث التلقائي: عند فتح أي برنامج والنت موجود تُجلب الصفحة الجديدة أولاً
   وتُستبدل بها النسخة المحفوظة، وملفات البيانات تُراجَع بالخلفية وتُحدَّث،
   فلا يحتاج المستخدم تحميلاً من جديد. دون نت تُفتح آخر نسخة محفوظة. */
const BASE = new URL('./', self.location.href).href;
const CACHE = 'group-offline-shell-v1';
const DATA_CACHE = 'group-offline-data-v1';
const EXT_CACHE = 'group-offline-ext-v1';
const PAGES = ["./group.html", "./basaer.html", "./huda.html", "./tarajim.html", "./aqwal.html", "./ummahat.html", "./maak.html", "./ayyam.html", "./firaq.html", "./qisas.html", "./manifest-group.webmanifest", "./manifest-basaer.webmanifest", "./manifest-huda.webmanifest", "./manifest-tarajim.webmanifest", "./manifest-aqwal.webmanifest", "./manifest-ummahat.webmanifest", "./manifest-maak.webmanifest", "./manifest-ayyam.webmanifest", "./manifest-firaq.webmanifest", "./manifest-qisas.webmanifest", "./icon-group.svg", "./icon-basaer.svg", "./icon-huda.svg", "./icon-tarajim.svg", "./icon-aqwal.svg", "./icon-ummahat.svg", "./icon-maak.svg", "./icon-ayyam.svg", "./icon-firaq.svg", "./icon-qisas.svg"];
const PROGRAM_DATA = {"basaer": [], "huda": ["assets/corpus-0.json.gz.b64", "assets/corpus-1.json.gz.b64", "assets/corpus-2.json.gz.b64", "assets/corpus-3.json.gz.b64", "assets/corpus-4.json.gz.b64", "assets/corpus-5.json.gz.b64", "assets/enc-0.json.gz.b64", "assets/enc-1.json.gz.b64", "assets/enc-2.json.gz.b64", "assets/sharh/awn-0.json.gz.b64", "assets/sharh/awn-1.json.gz.b64", "assets/sharh/awn-10.json.gz.b64", "assets/sharh/awn-11.json.gz.b64", "assets/sharh/awn-12.json.gz.b64", "assets/sharh/awn-13.json.gz.b64", "assets/sharh/awn-2.json.gz.b64", "assets/sharh/awn-3.json.gz.b64", "assets/sharh/awn-4.json.gz.b64", "assets/sharh/awn-5.json.gz.b64", "assets/sharh/awn-6.json.gz.b64", "assets/sharh/awn-7.json.gz.b64", "assets/sharh/awn-8.json.gz.b64", "assets/sharh/awn-9.json.gz.b64", "assets/sharh/badhl-0.json.gz.b64", "assets/sharh/badhl-1.json.gz.b64", "assets/sharh/badhl-10.json.gz.b64", "assets/sharh/badhl-11.json.gz.b64", "assets/sharh/badhl-12.json.gz.b64", "assets/sharh/badhl-13.json.gz.b64", "assets/sharh/badhl-2.json.gz.b64", "assets/sharh/badhl-3.json.gz.b64", "assets/sharh/badhl-4.json.gz.b64", "assets/sharh/badhl-5.json.gz.b64", "assets/sharh/badhl-6.json.gz.b64", "assets/sharh/badhl-7.json.gz.b64", "assets/sharh/badhl-8.json.gz.b64", "assets/sharh/badhl-9.json.gz.b64", "assets/sharh/enc-match.json.gz.b64", "assets/sharh/enc-vocab.json.gz.b64", "assets/sharh/extra-match.json.gz.b64", "assets/sharh/fath-0.json.gz.b64", "assets/sharh/fath-1.json.gz.b64", "assets/sharh/fath-10.json.gz.b64", "assets/sharh/fath-11.json.gz.b64", "assets/sharh/fath-12.json.gz.b64", "assets/sharh/fath-13.json.gz.b64", "assets/sharh/fath-14.json.gz.b64", "assets/sharh/fath-15.json.gz.b64", "assets/sharh/fath-16.json.gz.b64", "assets/sharh/fath-17.json.gz.b64", "assets/sharh/fath-18.json.gz.b64", "assets/sharh/fath-2.json.gz.b64", "assets/sharh/fath-3.json.gz.b64", "assets/sharh/fath-4.json.gz.b64", "assets/sharh/fath-5.json.gz.b64", "assets/sharh/fath-6.json.gz.b64", "assets/sharh/fath-7.json.gz.b64", "assets/sharh/fath-8.json.gz.b64", "assets/sharh/fath-9.json.gz.b64", "assets/sharh/istidhkar-0.json.gz.b64", "assets/sharh/istidhkar-1.json.gz.b64", "assets/sharh/istidhkar-2.json.gz.b64", "assets/sharh/istidhkar-3.json.gz.b64", "assets/sharh/istidhkar-4.json.gz.b64", "assets/sharh/maalim-0.json.gz.b64", "assets/sharh/maalim-1.json.gz.b64", "assets/sharh/maalim-10.json.gz.b64", "assets/sharh/maalim-11.json.gz.b64", "assets/sharh/maalim-12.json.gz.b64", "assets/sharh/maalim-13.json.gz.b64", "assets/sharh/maalim-2.json.gz.b64", "assets/sharh/maalim-3.json.gz.b64", "assets/sharh/maalim-4.json.gz.b64", "assets/sharh/maalim-5.json.gz.b64", "assets/sharh/maalim-6.json.gz.b64", "assets/sharh/maalim-7.json.gz.b64", "assets/sharh/maalim-8.json.gz.b64", "assets/sharh/maalim-9.json.gz.b64", "assets/sharh/mashariq-0.json.gz.b64", "assets/sharh/match.json.gz.b64", "assets/sharh/minhaj-0.json.gz.b64", "assets/sharh/minhaj-1.json.gz.b64", "assets/sharh/minhaj-10.json.gz.b64", "assets/sharh/minhaj-11.json.gz.b64", "assets/sharh/minhaj-12.json.gz.b64", "assets/sharh/minhaj-13.json.gz.b64", "assets/sharh/minhaj-14.json.gz.b64", "assets/sharh/minhaj-15.json.gz.b64", "assets/sharh/minhaj-16.json.gz.b64", "assets/sharh/minhaj-17.json.gz.b64", "assets/sharh/minhaj-18.json.gz.b64", "assets/sharh/minhaj-2.json.gz.b64", "assets/sharh/minhaj-3.json.gz.b64", "assets/sharh/minhaj-4.json.gz.b64", "assets/sharh/minhaj-5.json.gz.b64", "assets/sharh/minhaj-6.json.gz.b64", "assets/sharh/minhaj-7.json.gz.b64", "assets/sharh/minhaj-8.json.gz.b64", "assets/sharh/minhaj-9.json.gz.b64", "assets/sharh/miraat-0.json.gz.b64", "assets/sharh/miraat-1.json.gz.b64", "assets/sharh/miraat-2.json.gz.b64", "assets/sharh/miraat-3.json.gz.b64", "assets/sharh/miraat-4.json.gz.b64", "assets/sharh/miraat-5.json.gz.b64", "assets/sharh/miraat-6.json.gz.b64", "assets/sharh/misbah-0.json.gz.b64", "assets/sharh/misbah-1.json.gz.b64", "assets/sharh/misbah-10.json.gz.b64", "assets/sharh/misbah-2.json.gz.b64", "assets/sharh/misbah-3.json.gz.b64", "assets/sharh/misbah-4.json.gz.b64", "assets/sharh/misbah-5.json.gz.b64", "assets/sharh/misbah-6.json.gz.b64", "assets/sharh/misbah-7.json.gz.b64", "assets/sharh/misbah-8.json.gz.b64", "assets/sharh/misbah-9.json.gz.b64", "assets/sharh/mufhim-0.json.gz.b64", "assets/sharh/mufhim-1.json.gz.b64", "assets/sharh/mufhim-10.json.gz.b64", "assets/sharh/mufhim-11.json.gz.b64", "assets/sharh/mufhim-12.json.gz.b64", "assets/sharh/mufhim-13.json.gz.b64", "assets/sharh/mufhim-14.json.gz.b64", "assets/sharh/mufhim-15.json.gz.b64", "assets/sharh/mufhim-16.json.gz.b64", "assets/sharh/mufhim-17.json.gz.b64", "assets/sharh/mufhim-18.json.gz.b64", "assets/sharh/mufhim-2.json.gz.b64", "assets/sharh/mufhim-3.json.gz.b64", "assets/sharh/mufhim-4.json.gz.b64", "assets/sharh/mufhim-5.json.gz.b64", "assets/sharh/mufhim-6.json.gz.b64", "assets/sharh/mufhim-7.json.gz.b64", "assets/sharh/mufhim-8.json.gz.b64", "assets/sharh/mufhim-9.json.gz.b64", "assets/sharh/narrator-cards.json.gz.b64", "assets/sharh/narrator-resolve.json.gz.b64", "assets/sharh/sindi-majah-0.json.gz.b64", "assets/sharh/sindi-majah-1.json.gz.b64", "assets/sharh/sindi-majah-10.json.gz.b64", "assets/sharh/sindi-majah-2.json.gz.b64", "assets/sharh/sindi-majah-3.json.gz.b64", "assets/sharh/sindi-majah-4.json.gz.b64", "assets/sharh/sindi-majah-5.json.gz.b64", "assets/sharh/sindi-majah-6.json.gz.b64", "assets/sharh/sindi-majah-7.json.gz.b64", "assets/sharh/sindi-majah-8.json.gz.b64", "assets/sharh/sindi-majah-9.json.gz.b64", "assets/sharh/sindi-nasai-0.json.gz.b64", "assets/sharh/sindi-nasai-1.json.gz.b64", "assets/sharh/sindi-nasai-10.json.gz.b64", "assets/sharh/sindi-nasai-11.json.gz.b64", "assets/sharh/sindi-nasai-12.json.gz.b64", "assets/sharh/sindi-nasai-13.json.gz.b64", "assets/sharh/sindi-nasai-14.json.gz.b64", "assets/sharh/sindi-nasai-2.json.gz.b64", "assets/sharh/sindi-nasai-3.json.gz.b64", "assets/sharh/sindi-nasai-4.json.gz.b64", "assets/sharh/sindi-nasai-5.json.gz.b64", "assets/sharh/sindi-nasai-6.json.gz.b64", "assets/sharh/sindi-nasai-7.json.gz.b64", "assets/sharh/sindi-nasai-8.json.gz.b64", "assets/sharh/sindi-nasai-9.json.gz.b64", "assets/sharh/tamhid-0.json.gz.b64", "assets/sharh/tamhid-1.json.gz.b64", "assets/sharh/tamhid-2.json.gz.b64", "assets/sharh/tamhid-3.json.gz.b64", "assets/sharh/tamhid-4.json.gz.b64", "assets/sharh/tanwir-0.json.gz.b64", "assets/sharh/tanwir-1.json.gz.b64", "assets/sharh/tanwir-10.json.gz.b64", "assets/sharh/tanwir-11.json.gz.b64", "assets/sharh/tanwir-12.json.gz.b64", "assets/sharh/tanwir-13.json.gz.b64", "assets/sharh/tanwir-14.json.gz.b64", "assets/sharh/tanwir-15.json.gz.b64", "assets/sharh/tanwir-16.json.gz.b64", "assets/sharh/tanwir-17.json.gz.b64", "assets/sharh/tanwir-18.json.gz.b64", "assets/sharh/tanwir-19.json.gz.b64", "assets/sharh/tanwir-2.json.gz.b64", "assets/sharh/tanwir-20.json.gz.b64", "assets/sharh/tanwir-21.json.gz.b64", "assets/sharh/tanwir-22.json.gz.b64", "assets/sharh/tanwir-23.json.gz.b64", "assets/sharh/tanwir-24.json.gz.b64", "assets/sharh/tanwir-3.json.gz.b64", "assets/sharh/tanwir-4.json.gz.b64", "assets/sharh/tanwir-5.json.gz.b64", "assets/sharh/tanwir-6.json.gz.b64", "assets/sharh/tanwir-7.json.gz.b64", "assets/sharh/tanwir-8.json.gz.b64", "assets/sharh/tanwir-9.json.gz.b64", "assets/sharh/tarajim.json.gz.b64", "assets/sharh/tuhfa-0.json.gz.b64", "assets/sharh/tuhfa-1.json.gz.b64", "assets/sharh/tuhfa-2.json.gz.b64", "assets/sharh/tuhfa-3.json.gz.b64", "assets/sharh/tuhfa-4.json.gz.b64", "assets/sharh/tuhfa-5.json.gz.b64", "assets/sharh/tuhfa-6.json.gz.b64", "assets/sharh/tuhfa-7.json.gz.b64", "assets/sharh/tuhfa-8.json.gz.b64", "assets/sharh/tuhfa-9.json.gz.b64", "assets/sharh/umdat-0.json.gz.b64", "assets/sharh/umdat-1.json.gz.b64", "assets/sharh/umdat-10.json.gz.b64", "assets/sharh/umdat-11.json.gz.b64", "assets/sharh/umdat-12.json.gz.b64", "assets/sharh/umdat-13.json.gz.b64", "assets/sharh/umdat-14.json.gz.b64", "assets/sharh/umdat-15.json.gz.b64", "assets/sharh/umdat-16.json.gz.b64", "assets/sharh/umdat-17.json.gz.b64", "assets/sharh/umdat-18.json.gz.b64", "assets/sharh/umdat-2.json.gz.b64", "assets/sharh/umdat-3.json.gz.b64", "assets/sharh/umdat-4.json.gz.b64", "assets/sharh/umdat-5.json.gz.b64", "assets/sharh/umdat-6.json.gz.b64", "assets/sharh/umdat-7.json.gz.b64", "assets/sharh/umdat-8.json.gz.b64", "assets/sharh/umdat-9.json.gz.b64", "assets/sharh/zahr-0.json.gz.b64", "assets/sharh/zahr-1.json.gz.b64", "assets/sharh/zahr-10.json.gz.b64", "assets/sharh/zahr-11.json.gz.b64", "assets/sharh/zahr-12.json.gz.b64", "assets/sharh/zahr-13.json.gz.b64", "assets/sharh/zahr-14.json.gz.b64", "assets/sharh/zahr-2.json.gz.b64", "assets/sharh/zahr-3.json.gz.b64", "assets/sharh/zahr-4.json.gz.b64", "assets/sharh/zahr-5.json.gz.b64", "assets/sharh/zahr-6.json.gz.b64", "assets/sharh/zahr-7.json.gz.b64", "assets/sharh/zahr-8.json.gz.b64", "assets/sharh/zahr-9.json.gz.b64"], "tarajim": [], "aqwal": ["assets/aqwal-0.json.gz.b64", "assets/aqwal-1.json.gz.b64", "assets/aqwal-2.json.gz.b64", "assets/aqwal-3.json.gz.b64", "assets/aqwal-4.json.gz.b64", "assets/aqwal-5.json.gz.b64", "assets/aqwal-6.json.gz.b64", "assets/aqwal-7.json.gz.b64", "assets/aqwal-8.json.gz.b64", "assets/aqwal-9.json.gz.b64"], "ummahat": ["assets/ummahat-0.json.gz.b64", "assets/ummahat-1.json.gz.b64", "assets/ummahat-10.json.gz.b64", "assets/ummahat-11.json.gz.b64", "assets/ummahat-12.json.gz.b64", "assets/ummahat-13.json.gz.b64", "assets/ummahat-2.json.gz.b64", "assets/ummahat-3.json.gz.b64", "assets/ummahat-4.json.gz.b64", "assets/ummahat-5.json.gz.b64", "assets/ummahat-6.json.gz.b64", "assets/ummahat-7.json.gz.b64", "assets/ummahat-8.json.gz.b64", "assets/ummahat-9.json.gz.b64", "assets/ummahat-meta.json.gz.b64"], "maak": [], "firaq": [], "qisas": ["assets/qisas-01.mp3.b64", "assets/qisas-02.mp3.b64", "assets/qisas-03.mp3.b64", "assets/qisas-04.mp3.b64", "assets/qisas-05.mp3.b64", "assets/qisas-06.mp3.b64", "assets/qisas-07.mp3.b64", "assets/qisas-08.mp3.b64", "assets/qisas-09.mp3.b64", "assets/qisas-10.mp3.b64", "assets/qisas-11.mp3.b64", "assets/qisas-12.mp3.b64", "assets/qisas-13.mp3.b64", "assets/qisas-14.mp3.b64", "assets/qisas-15.mp3.b64", "assets/qisas-16.mp3.b64", "assets/qisas-17.mp3.b64", "assets/qisas-18.mp3.b64", "assets/qisas-19.mp3.b64", "assets/qisas-20.mp3.b64", "assets/qisas-21.mp3.b64", "assets/qisas-22.mp3.b64", "assets/qisas-23.mp3.b64", "assets/qisas-24.mp3.b64", "assets/qisas-25.mp3.b64", "assets/qisas-26.mp3.b64", "assets/qisas-27.mp3.b64", "assets/qisas-28.mp3.b64", "assets/qisas-29.mp3.b64", "assets/qisas-30.mp3.b64", "assets/qisas-31.mp3.b64", "assets/qisas-32.mp3.b64", "assets/qisas-33.mp3.b64", "assets/qisas-34.mp3.b64", "assets/qisas-35.mp3.b64", "assets/qisas-36.mp3.b64", "assets/qisas-37.mp3.b64", "assets/qisas-38.mp3.b64", "assets/qisas-39.mp3.b64", "assets/qisas-40.mp3.b64", "assets/qisas-41.mp3.b64", "assets/qisas-42.mp3.b64", "assets/qisas-43.mp3.b64", "assets/qisas-44.mp3.b64", "assets/qisas-45.mp3.b64", "assets/qisas-46.mp3.b64", "assets/qisas-47.mp3.b64", "assets/qisas-48.mp3.b64", "assets/qisas-49.mp3.b64", "assets/qisas-50.mp3.b64"], "ayyam": ["assets/ayyam-al-burdan.mp3.b64", "assets/ayyam-al-kulab.mp3.b64", "assets/ayyam-ayn-abagh.mp3.b64", "assets/ayyam-dhi-qar.mp3.b64", "assets/ayyam-yawm-halima.mp3.b64", "assets/ayyam-yawm-al-yahamim.mp3.b64", "assets/ayyam-harb-sumayr.mp3.b64"]};
const EXT_HOSTS = ['fonts.googleapis.com','fonts.gstatic.com','api.quran.com','hadeethenc.com'];
self.addEventListener('install', e => { e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(PAGES.map(p => c.add(new URL(p, BASE).href).catch(() => {})));
})()); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(clients.claim()); });
let precaching = false;
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'precache' || precaching) return;
  precaching = true;
  const port = e.ports && e.ports[0];
  const prog = e.data.program || 'all';
  let files = [];
  if (prog === 'all') { const s = new Set(); Object.values(PROGRAM_DATA).forEach(a => a.forEach(f => s.add(f))); files = [...s]; }
  else files = (PROGRAM_DATA[prog] || []).slice();
  const pageFiles = prog === 'all' ? PAGES.slice() : PAGES.filter(p => p === prog + '.html' || p === 'group.html' || p.indexOf('manifest-' + prog) === 0 || p.indexOf('icon-' + prog) === 0);
  const all = pageFiles.concat(files);
  e.waitUntil((async () => {
    let done = 0, failed = 0;
    const queue = all.slice();
    async function worker(){
      while (queue.length) {
        const p = queue.shift();
        const url = new URL(p, BASE).href;
        const c = await caches.open(p.indexOf('assets/') === 0 ? DATA_CACHE : CACHE);
        try {
          const r = await fetch(url, {cache:'no-store'});
          if (!r.ok) throw 0;
          await c.put(url, r);
        } catch (_) { failed++; }
        done++;
        if (port && (done % 5 === 0 || done === all.length))
          port.postMessage({type:'precache-progress', program: prog, done, total: all.length, failed});
      }
    }
    await Promise.all([worker(), worker(), worker(), worker()]);
    precaching = false;
    if (port) port.postMessage({type:'precache-done', program: prog, done, total: all.length, failed});
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!req.url.startsWith(BASE)) {
    if (!EXT_HOSTS.includes(url.hostname) || req.headers.get('range')) return;
    e.respondWith((async () => {
      const c = await caches.open(EXT_CACHE);
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })());
    return;
  }
  if (req.mode === 'navigate') {
    /* شبكة أولاً: النسخة الجديدة تصل فور فتح البرنامج بالنت وتُحفظ مكان القديمة */
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const r = await fetch(req, {cache:'no-store'});
        if (r.ok) c.put(url.origin + url.pathname, r.clone());
        return r;
      } catch (_) {
        return (await c.match(url.origin + url.pathname)) || (await c.match(BASE + 'group.html'));
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const isData = url.pathname.includes('/assets/');
    const c = await caches.open(isData ? DATA_CACHE : CACHE);
    const hit = await c.match(req, {ignoreSearch: isData});
    /* البيانات: المحفوظ يفتح فوراً، والجديد يُجلب بالخلفية ويستبدل المحفوظ */
    const net = fetch(req, {cache:'no-store'}).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
    return isData && hit ? (e.waitUntil(net.catch(()=>{})), hit) : net;
  })());
});
