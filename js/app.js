// Register the service worker (makes the site work offline)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}

// Show a small banner when the visitor is offline
(function () {
  var bar = document.createElement('div');
  bar.className = 'offline-bar';
  bar.textContent = 'You are offline. Showing the saved version of the site.';
  function update() { bar.hidden = navigator.onLine; }
  document.addEventListener('DOMContentLoaded', function () {
    document.body.insertBefore(bar, document.body.firstChild);
    update();
  });
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
})();
