/* 部品供給 呼び出し：通知の受け口（ver 2026-12-15b）
   Apps Script が Firebase（FCM）で送った「部品の呼び出し」を、画面が消えていても通知に出す。
   リフトの端末の MacroDroid がこの通知を見て画面をつけ、ツールを前に出す。
   ページの読み込み（キャッシュ）には関わらない（fetch は扱わない＝今までと同じ動き）。 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let j = {};
  try { j = e.data ? e.data.json() : {}; } catch (x) { j = { data: { body: e.data ? e.data.text() : '' } }; }
  const d = j.data || {}, n = j.notification || {};
  const title = d.title || n.title || '部品の呼び出し';
  const body = d.body || n.body || '';
  e.waitUntil(self.registration.showNotification(title, {
    body,
    tag: 'hoju-yobi',            // 同じ通知を積み重ねない（新しい呼び出しで置きかえ）
    renotify: true,              // 置きかえても、もう一度鳴らす・震わせる
    requireInteraction: true,    // さわるまで消さない
    vibrate: [400, 150, 400, 150, 800],
    data: { url: self.registration.scope }
  }));
});

/* 通知をさわったら、開いているツールを前に出す（なければ開く） */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.startsWith(self.registration.scope) && 'focus' in w) return w.focus();
    return self.clients.openWindow(url);
  }));
});
