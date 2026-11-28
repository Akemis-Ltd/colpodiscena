import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { workshopRegistrations, workshops } from '@/db/schema';
import { escapeHtml, sendNotificationEmail } from '@/lib/mailer';

const registrationSchema = z.object({
  workshopId: z.coerce.number().int().positive(),
  fullName: z.string().trim().min(2, 'Nom requis').max(120),
  email: z.string().trim().email('Adresse email invalide'),
  phone: z.string().trim().max(40).optional().default(''),
  selectedDates: z.string().trim().max(300).optional().default(''),
  notes: z.string().trim().max(1000).optional().default(''),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Données d’inscription invalides.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const [workshop] = await db
      .select({ city: workshops.city, title: workshops.title, price: workshops.price })
      .from(workshops)
      .where(eq(workshops.id, d.workshopId))
      .limit(1);

    const [created] = await db
      .insert(workshopRegistrations)
      .values({
        workshopId: d.workshopId,
        fullName: d.fullName,
        email: d.email,
        phone: d.phone,
        selectedDates: d.selectedDates,
        notes: d.notes,
        status: 'pending',
      })
      .returning({ id: workshopRegistrations.id });

    const workshopLabel = workshop
      ? `${workshop.city} — ${workshop.title}`
      : `Atelier #${d.workshopId}`;

    const emailResult = await sendNotificationEmail({
      subject: `[Inscription Atelier] ${workshopLabel} — ${d.fullName}`,
      replyTo: d.email,
      text: [
        `Nouvelle pré-inscription atelier/stage (#${created.id})`,
        ``,
        `Atelier : ${workshopLabel}`,
        workshop ? `Tarif : ${workshop.price}` : null,
        `Participant : ${d.fullName}`,
        `Email : ${d.email}`,
        d.phone ? `Téléphone : ${d.phone}` : null,
        d.selectedDates ? `Dates souhaitées : ${d.selectedDates}` : null,
        d.notes ? `\nRemarques :\n${d.notes}` : null,
      ]
        .filter((l) => l !== null)
        .join('\n'),
      html: `
        <div style="font-family:sans-serif;max-width:600px;line-height:1.6;color:#1b181d">
          <h2 style="color:#d62839;margin-bottom:8px">Nouvelle pré-inscription — ${escapeHtml(workshopLabel)}</h2>
          <p style="margin:0 0 16px;color:#666">Enregistrée en base (#${created.id})</p>
          <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
            <tr><td style="padding:6px 0;font-weight:700;width:150px">Participant</td><td>${escapeHtml(d.fullName)}</td></tr>
            <tr><td style="padding:6px 0;font-weight:700">Email</td><td><a href="mailto:${escapeHtml(d.email)}">${escapeHtml(d.email)}</a></td></tr>
            ${d.phone ? `<tr><td style="padding:6px 0;font-weight:700">Téléphone</td><td>${escapeHtml(d.phone)}</td></tr>` : ''}
            ${d.selectedDates ? `<tr><td style="padding:6px 0;font-weight:700">Dates</td><td>${escapeHtml(d.selectedDates)}</td></tr>` : ''}
          </table>
          ${d.notes ? `<div style="background:#f6f3ef;padding:14px 16px;border-radius:8px;white-space:pre-wrap">${escapeHtml(d.notes)}</div>` : ''}
        </div>
      `,
    });

    return NextResponse.json(
      {
        id: created.id,
        emailSent: emailResult.sent,
        message: 'Votre pré-inscription a bien été enregistrée ! Nous vous recontactons très vite.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/registrations error:', err);
    return NextResponse.json(
      { error: 'Erreur lors de l’enregistrement de votre inscription.' },
      { status: 500 }
    );
  }
}
