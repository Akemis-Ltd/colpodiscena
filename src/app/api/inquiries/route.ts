import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db';
import { inquiries } from '@/db/schema';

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

    const db = getDb();
    const [created] = await db
      .insert(inquiries)
      .values({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        organization: parsed.data.organization,
        subject: parsed.data.subject,
        message: parsed.data.message,
        newsletterOptIn: parsed.data.newsletterOptIn,
        status: 'new',
      })
      .returning({ id: inquiries.id });

    return NextResponse.json(
      {
        id: created.id,
        message: 'Merci ! Votre message a bien été enregistré par la Compagnie Colpo Di Scena.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/inquiries error:', err);
    return NextResponse.json({ error: 'Impossible d’envoyer votre message.' }, { status: 500 });
  }
}
