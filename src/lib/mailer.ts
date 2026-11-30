import nodemailer from 'nodemailer';

export interface NotificationEmail {
  to?: string;
  subject: string;
  replyTo?: string;
  text: string;
  html: string;
}

const DEFAULT_TO = 'colpodiscena.pro@gmail.com';

export async function sendNotificationEmail(
  mail: NotificationEmail
): Promise<{ sent: boolean; provider: 'resend' | 'smtp' | 'none'; error?: string }> {
  const to = mail.to || process.env.NOTIFY_EMAIL || DEFAULT_TO;
  const from =
    process.env.EMAIL_FROM ||
    (process.env.SMTP_USER ? `Colpo Di Scena <${process.env.SMTP_USER}>` : 'Colpo Di Scena <onboarding@resend.dev>');

  // 1. Primary: Resend HTTP API (recommended on Vercel)
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: mail.replyTo || undefined,
          subject: mail.subject,
          text: mail.text,
          html: mail.html,
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        console.error('Resend API error:', res.status, errText);
        return { sent: false, provider: 'resend', error: errText };
      }
      return { sent: true, provider: 'resend' };
    } catch (err) {
      console.error('Resend fetch error:', err);
      return { sent: false, provider: 'resend', error: String(err) };
    }
  }

  // 2. Fallback: SMTP (Gmail App Password or o2switch mail.colpodiscena.fr)
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const port = Number(process.env.SMTP_PORT || 465);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from,
        to,
        replyTo: mail.replyTo || undefined,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      });
      return { sent: true, provider: 'smtp' };
    } catch (err) {
      console.error('SMTP send error:', err);
      return { sent: false, provider: 'smtp', error: String(err) };
    }
  }

  console.warn(
    'Email notification skipped: configure RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS in Vercel env vars.'
  );
  return { sent: false, provider: 'none' };
}

export function escapeHtml(input: string) {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
