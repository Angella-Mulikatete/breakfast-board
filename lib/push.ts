// Browser-side web push helpers. Only call these in the browser.

/** Who a page listens as: Emma, or one employee (by name). Mirrors convex/notifications.ts. */
export type Listener = { kind: "emma" } | { kind: "person"; name: string };

export type Support = "ok" | "needs-install" | "unsupported";

/** Can this browser get push? iPhones/iPads can only once the app is on the Home Screen. */
export function pushSupport(): Support {
  if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) return "ok";
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches;
  return ios && !standalone ? "needs-install" : "unsupported";
}

async function registration(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register("/sw.js");
  return navigator.serviceWorker.ready;
}

/** This browser's existing push subscription, if any. */
export async function existingSubscription(): Promise<PushSubscription | null> {
  return (await registration()).pushManager.getSubscription();
}

/** Asks permission (must follow a tap) and subscribes. Null if refused. */
export async function createSubscription(): Promise<PushSubscription | null> {
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) throw new Error("Notifications aren't set up yet (missing NEXT_PUBLIC_VAPID_PUBLIC_KEY).");
  if ((await Notification.requestPermission()) !== "granted") return null;
  const reg = await registration();
  return (
    (await reg.pushManager.getSubscription()) ??
    reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlToBytes(key) })
  );
}

/** The parts of a subscription the server stores. */
export function toStored(sub: PushSubscription) {
  const json = sub.toJSON();
  return { endpoint: sub.endpoint, p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" };
}

function base64UrlToBytes(base64Url: string): Uint8Array<ArrayBuffer> {
  const base64 = (base64Url + "=".repeat((4 - (base64Url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}
