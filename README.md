# Breakfast Board

Office breakfast orders. Employees use `/`, Emma uses `/emma`. No login.
Amounts are whole UGX. Days follow Kampala time (EAT, UTC+3).

## How the money works

When Emma marks an order delivered:

    change due = cash given + previous balance − order total

He enters the change he actually handed over. Whatever wasn't handed over
becomes the person's new balance: credit if positive, debt if negative.
This logic is in `convex/model/ledger.ts`, and the tests are in `tests/`.

## Run locally

    npm install
    npx convex dev      # first run: log in and create the project
    npm run dev         # second terminal

## Checks

    npm test            # unit tests (ledger, dates, money)
    npx tsc --noEmit
    npm run lint
    npm run build

## Notifications

Emma gets an alert when someone places, changes or cancels an order. Employees
get one when Emma buys their order, edits its price, or delivers it. Open pages
show the same messages as toasts. Each device opts in once with
"Turn on alerts" (Emma) or "Turn on notifications" (employees). iPhones and iPads
must add the app to the Home Screen first (iOS 16.4+).

Text is in `convex/model/notify.ts` (tested in `tests/notify.test.ts`); sending
is `convex/notifications.ts` + `convex/pushSend.ts`; the service worker is
`public/sw.js`.

Setup needs a VAPID key pair (`npx web-push generate-vapid-keys`):

| Where | Variable | Value |
|---|---|---|
| `.env.local` / Vercel | `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | public key |
| Convex | `VAPID_PUBLIC_KEY` | public key |
| Convex | `VAPID_PRIVATE_KEY` | private key (never in the browser) |
| Convex | `VAPID_SUBJECT` | `mailto:you@example.com` or an https URL (not localhost) |

    npx convex env set VAPID_SUBJECT mailto:you@example.com
    npx convex env set --prod VAPID_PUBLIC_KEY ...   # and the other two, for production

Until all three Convex values are set, alerts are recorded and shown in-app but
no push is sent (the Convex logs say so).

## Deploy (Vercel)

1. `npx convex deploy` creates the production Convex deployment.
2. In Vercel, set the build command to `npx convex deploy --cmd 'npm run build'`
   and add `CONVEX_DEPLOY_KEY` (from the Convex dashboard).
