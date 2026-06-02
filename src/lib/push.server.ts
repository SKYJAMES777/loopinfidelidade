// SERVER-ONLY: contains the VAPID private key. Never import from client code.
import webpush from "web-push";
import { VAPID_PUBLIC_KEY } from "./push.config";

const VAPID_PRIVATE_KEY = "rI7FZCFfO40Pc0YoJrfUOcsmEpTVARvCmFadCoy39S0";
const VAPID_SUBJECT = "mailto:admin@loopin.com";

let configured = false;
function ensureConfigured() {
  if (configured) return;
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  configured = true;
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  icon?: string;
};

export async function sendWebPush(
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
  payload: PushPayload,
): Promise<{ ok: true } | { ok: false; gone: boolean; error: string }> {
  ensureConfigured();
  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload));
    return { ok: true };
  } catch (err: unknown) {
    const e = err as { statusCode?: number; message?: string };
    const gone = e.statusCode === 404 || e.statusCode === 410;
    return { ok: false, gone, error: e.message ?? "push failed" };
  }
}