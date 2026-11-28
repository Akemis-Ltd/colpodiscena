import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db';
import { workshopRegistrations } from '@/db/schema';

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

    const db = getDb();
    const [created] = await db
      .insert(workshopRegistrations)
      .values({
        workshopId: parsed.data.workshopId,
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        selectedDates: parsed.data.selectedDates,
        notes: parsed.data.notes,
        status: 'pending',
      })
      .returning({ id: workshopRegistrations.id });

    return NextResponse.json(
      {
        id: created.id,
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
