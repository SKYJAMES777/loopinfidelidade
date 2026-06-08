// SERVER-ONLY: reads the VAPID private key from env. Never import from client code.
import webpush from "web-push";
import { VAPID_PUBLIC_KEY } from "./push.config";

const VAPID_SUBJECT = "mailto:admin@loopin.com";

let configured = false;
function ensureConfigured() {
  if (configured) return;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!privateKey) {
    throw new Error(
      "VAPID_PRIVATE_KEY is not configured. Set it as a server secret to enable Web Push.",
    );
  }
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, privateKey);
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