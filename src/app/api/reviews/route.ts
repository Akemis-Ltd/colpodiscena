import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { reviews } from '@/db/schema';
import { escapeHtml, sendNotificationEmail } from '@/lib/mailer';

const reviewSchema = z.object({
  authorName: z.string().trim().min(2, 'Nom trop court').max(80),
  authorEmail: z.string().trim().email('Email invalide').optional().or(z.literal('')),
  showTitle: z.string().trim().min(2).max(120).default('Une Ombre Qui Marche'),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(10, 'Merci d’écrire quelques mots sur le spectacle').max(1200),
});

export async function GET() {
  try {
    const db = getDb();
    const list = await db
      .select({
        id: reviews.id,
        authorName: reviews.authorName,
        showTitle: reviews.showTitle,
        rating: reviews.rating,
        quote: reviews.quote,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(eq(reviews.status, 'approved'))
      .orderBy(desc(reviews.createdAt));

    return NextResponse.json({ reviews: list });
  } catch (err) {
    console.error('GET /api/reviews error:', err);
    return NextResponse.json({ error: 'Erreur lors du chargement des avis.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Données invalides.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const [created] = await db
      .insert(reviews)
      .values({
        authorName: d.authorName,
        authorEmail: d.authorEmail || '',
        showTitle: d.showTitle,
        rating: d.rating,
        quote: d.quote,
        status: 'pending',
      })
      .returning({ id: reviews.id });

    await sendNotificationEmail({
      subject: `[Nouvel Avis ★${d.rating}/5] ${d.showTitle} — ${d.authorName}`,
      replyTo: d.authorEmail || undefined,
      text: [
        `Nouvel avis spectateur en attente de modération (#${created.id})`,
        ``,
        `Auteur : ${d.authorName}${d.authorEmail ? ` (${d.authorEmail})` : ''}`,
        `Spectacle : ${d.showTitle}`,
        `Note : ${d.rating}/5`,
        ``,
        `Témoignage :`,
        d.quote,
        ``,
        `Valider dans l’admin : https://colpodiscena.vercel.app/admin`,
      ].join('\n'),
      html: `
        <div style="font-family:sans-serif;max-width:600px;line-height:1.6;color:#1b181d">
          <h2 style="color:#d62839;margin-bottom:8px">Nouvel avis spectateur (${'★'.repeat(d.rating)})</h2>
          <p><strong>${escapeHtml(d.authorName)}</strong> sur <em>${escapeHtml(d.showTitle)}</em></p>
          <blockquote style="background:#f6f3ef;padding:14px 16px;border-left:4px solid #d62839;margin:12px 0;white-space:pre-wrap">${escapeHtml(d.quote)}</blockquote>
          <p><a href="https://colpodiscena.vercel.app/admin">Approuver ou modérer dans l’administration →</a></p>
        </div>
      `,
    });

    return NextResponse.json(
      {
        id: created.id,
        message: 'Merci pour votre avis ! Il sera publié dès validation par la compagnie.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/reviews error:', err);
    return NextResponse.json({ error: 'Impossible d’enregistrer votre avis.' }, { status: 500 });
  }
}
