// قطافي — عامل خدمة مبسّط: يجعل الموقع قابلاً للتثبيت كتطبيق، ولا يخزّن بيانات (كل شيء يُجلب مباشرة).
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { /* مرور مباشر للشبكة */ });
