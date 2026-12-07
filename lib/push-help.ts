import { toast } from "sonner";
import { errorMessage } from "./utils";

// Shared wording for the notification controls on both pages.

export const INSTALL_HELP =
  "On iPhone or iPad: tap Share, then Add to Home Screen. Open Breakfast Board from your Home Screen and turn notifications on there.";

export const BLOCKED_HELP =
  "Notifications are blocked for this site. Allow them in your browser's site settings, then reload the page.";

/** Runs enable(), reporting any failure as a toast. */
export async function enableWithToast(enable: () => Promise<void>) {
  try {
    await enable();
  } catch (err) {
    toast.error("Couldn't turn on notifications", { description: errorMessage(err) });
  }
}
