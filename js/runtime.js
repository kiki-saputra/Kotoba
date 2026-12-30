// Modul lokal memakai script klasik supaya bundel portable juga berjalan dari file://.
window.Kihongo = (function () {
  const active = new Map();
  const files = {kaiAudio: 'audio/kaiwa-mei.js', latihanAudio: 'audio/latihan-audio.js'};
  function audio(name) {
    if (window[name]) return Promise.resolve(true);
    if (!files[name]) return Promise.resolve(false);
    if (!active.has(name)) {
      const request = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = files[name];
        script.onload = () => resolve(Boolean(window[name]));
        script.onerror = () => resolve(false);
        document.head.append(script);
      });
      active.set(name, request);
      request.then(ok => { if (!ok) active.delete(name); });
    }
    return active.get(name);
  }
  return {audio};
})();
