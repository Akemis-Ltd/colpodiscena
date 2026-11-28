import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db';
import { inquiries } from '@/db/schema';
import { escapeHtml, sendNotificationEmail } from '@/lib/mailer';

const inquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Nom requis').max(120),
  email: z.string().trim().email('Adresse email invalide'),
  phone: z.string().trim().max(40).optional().default(''),
  organization: z.string().trim().max(150).optional().default(''),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(5, 'Merci de préciser votre demande').max(2500),
  newsletterOptIn: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Formulaire incomplet.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const [created] = await db
      .insert(inquiries)
      .values({
        fullName: d.fullName,
        email: d.email,
        phone: d.phone,
        organization: d.organization,
        subject: d.subject,
        message: d.message,
        newsletterOptIn: d.newsletterOptIn,
        status: 'new',
      })
      .returning({ id: inquiries.id });

    const emailResult = await sendNotificationEmail({
      subject: `[Colpo Di Scena] ${d.subject} — ${d.fullName}`,
      replyTo: d.email,
      text: [
        `Nouvelle demande reçue depuis colpodiscena.fr (#${created.id})`,
        ``,
        `Nom : ${d.fullName}`,
        `Email : ${d.email}`,
        d.phone ? `Téléphone : ${d.phone}` : null,
        d.organization ? `Structure / Entreprise : ${d.organization}` : null,
        `Objet : ${d.subject}`,
        `Newsletter : ${d.newsletterOptIn ? 'Oui' : 'Non'}`,
        ``,
        `Message :`,
        d.message,
      ]
        .filter((l) => l !== null)
        .join('\n'),
      html: `
        <div style="font-family:sans-serif;max-width:600px;line-height:1.6;color:#1b181d">
          <h2 style="color:#d62839;margin-bottom:8px">Nouvelle demande — Colpo Di Scena</h2>
          <p style="margin:0 0 16px;color:#666">Enregistrée en base (#${created.id})</p>
          <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
            <tr><td style="padding:6px 0;font-weight:700;width:150px">Nom</td><td>${escapeHtml(d.fullName)}</td></tr>
            <tr><td style="padding:6px 0;font-weight:700">Email</td><td><a href="mailto:${escapeHtml(d.email)}">${escapeHtml(d.email)}</a></td></tr>
            ${d.phone ? `<tr><td style="padding:6px 0;font-weight:700">Téléphone</td><td>${escapeHtml(d.phone)}</td></tr>` : ''}
            ${d.organization ? `<tr><td style="padding:6px 0;font-weight:700">Structure</td><td>${escapeHtml(d.organization)}</td></tr>` : ''}
            <tr><td style="padding:6px 0;font-weight:700">Objet</td><td>${escapeHtml(d.subject)}</td></tr>
            <tr><td style="padding:6px 0;font-weight:700">Newsletter</td><td>${d.newsletterOptIn ? 'Oui' : 'Non'}</td></tr>
          </table>
          <div style="background:#f6f3ef;padding:14px 16px;border-radius:8px;white-space:pre-wrap">${escapeHtml(d.message)}</div>
        </div>
      `,
    });

    return NextResponse.json(
      {
        id: created.id,
        emailSent: emailResult.sent,
        message: 'Merci ! Votre message a bien été enregistré et transmis à la Compagnie Colpo Di Scena.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/inquiries error:', err);
    return NextResponse.json({ error: 'Impossible d’envoyer votre message.' }, { status: 500 });
  }
}
