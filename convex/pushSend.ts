"use node";

import { v } from "convex/values";
import { sendNotification, WebPushError } from "web-push";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";

/** Sends one notification to every device subscribed for an audience. */
export const send = internalAction({
  args: { audience: v.string(), title: v.string(), body: v.string(), url: v.string() },
  handler: async (ctx, { audience, ...message }) => {
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT;
    if (!publicKey || !privateKey || !subject) {
      console.warn("Push not sent: set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT in Convex.");
      return;
    }

    const subs = await ctx.runQuery(internal.notifications.subscriptionsFor, { audience });
    const payload = JSON.stringify(message);
    await Promise.all(
      subs.map(async (sub) => {
        try {
          await sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload, {
            vapidDetails: { subject, publicKey, privateKey },
            TTL: 60 * 60,
            urgency: "high",
          });
        } catch (err) {
          // 404/410: the browser dropped this subscription; forget it.
          if (err instanceof WebPushError && (err.statusCode === 404 || err.statusCode === 410)) {
            await ctx.runMutation(internal.notifications.removeExpired, { endpoint: sub.endpoint });
          } else {
            console.error("Push failed", sub.endpoint.slice(0, 40), err);
          }
        }
      }),
    );
  },
});
