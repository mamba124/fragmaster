import { config } from "../config";

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

async function sendWithResend(payload: EmailPayload) {
  const { Resend } = await import("resend");
  const resend = new Resend(config.resend.apiKey);
  await resend.emails.send({ from: config.resend.from, ...payload });
}

export async function sendEmail(payload: EmailPayload) {
  if (!config.resend.apiKey) {
    console.log(`[DEV EMAIL] To: ${payload.to} | Subject: ${payload.subject}`);
    return;
  }
  await sendWithResend(payload);
}

export const emailTemplates = {
  welcome: (username: string, verifyUrl?: string) => ({
    subject: "Welcome to Osmotekamd — verify your email",
    html: `<div style="font-family:system-ui,sans-serif;max-width:560px">
      <h1>Welcome, ${username}!</h1>
      <p>Your Osmotekamd account has been created. Start exploring fragrances today.</p>
      ${verifyUrl ? `<p>Please verify your email to publish listings:</p>
      <p><a href="${verifyUrl}" style="display:inline-block;padding:10px 20px;background:#d14520;color:#fff;text-decoration:none;border-radius:6px">Verify email</a></p>
      <p style="color:#888;font-size:12px">Link expires in 24 hours.</p>` : ""}
    </div>`,
  }),
  transactionInitiated: (buyerName: string, fragranceName: string) => ({
    subject: "Transaction initiated on Osmotekamd",
    html: `<p>Hi ${buyerName}, your purchase request for <strong>${fragranceName}</strong> has been initiated.</p>`,
  }),
  newMessage: (senderName: string, preview: string) => ({
    subject: `New message from ${senderName}`,
    html: `<p><strong>${senderName}</strong> sent you a message:</p><blockquote>${preview}</blockquote>`,
  }),
};
