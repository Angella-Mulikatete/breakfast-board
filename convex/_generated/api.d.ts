/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as model_ledger from "../model/ledger.js";
import type * as model_notify from "../model/notify.js";
import type * as model_today from "../model/today.js";
import type * as notifications from "../notifications.js";
import type * as orders from "../orders.js";
import type * as pushSend from "../pushSend.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "model/ledger": typeof model_ledger;
  "model/notify": typeof model_notify;
  "model/today": typeof model_today;
  notifications: typeof notifications;
  orders: typeof orders;
  pushSend: typeof pushSend;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
