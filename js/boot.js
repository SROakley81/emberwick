// Only in the offline game: registers the file keeper and says when it is safe to go offline.
window.OFFLINE = true;
addEventListener('load', () => {
  const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches, say = t => { const d = document.createElement('div'); d.id = 'ready'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 9000); };
  navigator.storage?.persist?.().catch(() => { });
  if (!navigator.serviceWorker) return say('This browser cannot keep the game for offline play.');
  const first = !navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { if (first) say(app ? 'Saved on this device. You can play offline now.' : 'Tap Share, then Add to Home Screen. Then open the new icon once while online.'); }).catch(() => { if (navigator.onLine) say('Could not save the game for offline play. Reload to try again.'); });
});
