import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import {
  inquiries,
  reviews,
  tourDates,
  workshopRegistrations,
  workshops,
} from '@/db/schema';
import { isAuthenticated } from '@/lib/auth';

export async function GET() {
  if (!(await isAuthenticated('admin'))) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  try {
    const db = getDb();
    const [allReviews, allRegistrations, allInquiries, allTourDates, allWorkshops] =
      await Promise.all([
        db.select().from(reviews).orderBy(desc(reviews.createdAt)),
        db
          .select({
            id: workshopRegistrations.id,
            fullName: workshopRegistrations.fullName,
            email: workshopRegistrations.email,
            phone: workshopRegistrations.phone,
            selectedDates: workshopRegistrations.selectedDates,
            notes: workshopRegistrations.notes,
            status: workshopRegistrations.status,
            createdAt: workshopRegistrations.createdAt,
            workshopCity: workshops.city,
            workshopTitle: workshops.title,
          })
          .from(workshopRegistrations)
          .leftJoin(workshops, eq(workshopRegistrations.workshopId, workshops.id))
          .orderBy(desc(workshopRegistrations.createdAt)),
        db.select().from(inquiries).orderBy(desc(inquiries.createdAt)),
        db.select().from(tourDates).orderBy(desc(tourDates.createdAt)),
        db.select().from(workshops).orderBy(workshops.sortOrder),
      ]);

    return NextResponse.json({
      reviews: allReviews,
      registrations: allRegistrations,
      inquiries: allInquiries,
      tourDates: allTourDates,
      workshops: allWorkshops,
    });
  } catch (err) {
    console.error('GET /api/admin/data error:', err);
    return NextResponse.json({ error: 'Erreur base de données.' }, { status: 500 });
  }
}

const patchSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('review_status'),
    id: z.number().int().positive(),
    status: z.enum(['approved', 'pending', 'rejected']),
  }),
  z.object({
    action: z.literal('delete_review'),
    id: z.number().int().positive(),
  }),
  z.object({
    action: z.literal('add_tour_date'),
    showSlug: z.string().min(1),
    showTitle: z.string().min(2),
    eventDateLabel: z.string().min(2),
    city: z.string().min(2),
    venue: z.string().optional().default(''),
    details: z.string().optional().default(''),
    bookingUrl: z.string().optional().default(''),
  }),
  z.object({
    action: z.literal('delete_tour_date'),
    id: z.number().int().positive(),
  }),
]);

export async function POST(request: Request) {
  if (!(await isAuthenticated('admin'))) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Action invalide.' }, { status: 400 });
    }
    const db = getDb();
    const d = parsed.data;

    if (d.action === 'review_status') {
      await db.update(reviews).set({ status: d.status }).where(eq(reviews.id, d.id));
    } else if (d.action === 'delete_review') {
      await db.delete(reviews).where(eq(reviews.id, d.id));
    } else if (d.action === 'add_tour_date') {
      await db.insert(tourDates).values({
        showSlug: d.showSlug,
        showTitle: d.showTitle,
        eventDateLabel: d.eventDateLabel,
        city: d.city,
        venue: d.venue,
        details: d.details,
        bookingUrl: d.bookingUrl,
        isUpcoming: true,
      });
    } else if (d.action === 'delete_tour_date') {
      await db.delete(tourDates).where(eq(tourDates.id, d.id));
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/admin/data error:', err);
    return NextResponse.json({ error: 'Erreur lors de la mise à jour.' }, { status: 500 });
  }
}
