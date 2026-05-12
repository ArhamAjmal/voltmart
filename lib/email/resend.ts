import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

export const resend = apiKey ? new Resend(apiKey) : null;

export function emailConfigured() {
  return Boolean(apiKey);
}

export const FROM_ADDRESS =
  process.env.EMAIL_FROM ?? "VoltStore <noreply@voltstore.local>";
