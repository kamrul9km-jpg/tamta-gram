/* আমাদের ডিজিটাল টামটা গ্রাম — মোবাইল পুশ নোটিফিকেশন (2026-12-28)
   ওয়েবসাইট বন্ধ থাকলেও মেসেজ/কমেন্টের নোটিফিকেশন মোবাইলের
   নোটিফিকেশন বারে আওয়াজসহ আসবে (Messenger-এর মতো)।
   এই service worker কোনো পাতা cache করে না — শুধু নোটিফিকেশন দেখায়,
   তাই ওয়েবসাইটের হালনাগাদে কোনো বাধা হবে না। */
"use strict";

self.addEventListener("install", function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", function (event) {
  var data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }
  var title = data.title || "আমাদের ডিজিটাল টামটা গ্রাম";
  var options = {
    body: data.body || "আপনার জন্য নতুন নোটিফিকেশন আছে।",
    icon: data.icon || "icon.svg",
    badge: data.badge || "icon.svg",
    tag: data.tag || "tamta-notification",
    renotify: true,
    vibrate: [180, 80, 180],
    timestamp: Date.now(),
    data: { url: data.url || "./#/notifications" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || "./#/notifications";
  var targetUrl = new URL(target, self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clients) {
      for (var i = 0; i < clients.length; i++) {
        var client = clients[i];
        if (client.url.indexOf(self.registration.scope) === 0 && "focus" in client) {
          if ("navigate" in client) client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
      return null;
    })
  );
});

/* ব্রাউজার subscription বদলে দিলে পাতাকে জানানো হয়, পাতা আবার সেভ করে */
self.addEventListener("pushsubscriptionchange", function (event) {
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clients) {
      clients.forEach(function (client) {
        client.postMessage({ type: "tamta-push-subscription-changed" });
      });
    })
  );
});
