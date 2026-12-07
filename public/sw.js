// Breakfast Board service worker: shows push notifications and opens the
// right page when one is tapped. It does no caching.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  if (!event.data) return;
  const { title, body, url } = event.data.json();
  event.waitUntil(
    (async () => {
      // If that page is open and visible, it already shows an in-app toast.
      const target = new URL(url || "/", self.location.origin).href;
      const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      if (tabs.some((tab) => tab.url === target && tab.visibilityState === "visible")) return;
      await self.registration.showNotification(title, {
        body,
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        data: { url: url || "/" },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      // Reuse an open tab on the same page if there is one.
      const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const match = tabs.find((tab) => tab.url === url);
      if (match) return match.focus();
      return self.clients.openWindow(url);
    })(),
  );
});
