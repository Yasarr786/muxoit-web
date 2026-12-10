// This enables SharedArrayBuffer for better performance
self.addEventListener('message', function(e) {
  self.postMessage(e.data);
}, false);