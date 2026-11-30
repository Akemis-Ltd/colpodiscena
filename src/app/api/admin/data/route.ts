import { NextResponse } from 'next/server';
import { asc, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import {
  adminUsers,
  inquiries,
  reviews,
  shows,
  siteSettings,
  teamMembers,
  tourDates,
  workshopRegistrations,
  workshops,
} from '@/db/schema';
import { hashPassword, isAuthenticated } from '@/lib/auth';
import { DEFAULT_SITE_SETTINGS } from '@/lib/content';

export async function GET() {
  if (!(await isAuthenticated('admin'))) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  try {
    const db = getDb();
    const [
      allSettings,
      allShows,
      allTeam,
      allTourDates,
      allWorkshops,
      allRegistrations,
      allReviews,
      allInquiries,
    ] = await Promise.all([
      db.select().from(siteSettings).where(eq(siteSettings.key, 'main')).limit(1),
      db.select().from(shows).orderBy(asc(shows.sortOrder), asc(shows.id)),
      db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id)),
      db.select().from(tourDates).orderBy(desc(tourDates.isUpcoming), asc(tourDates.eventDateIso), desc(tourDates.createdAt)),
      db.select().from(workshops).orderBy(asc(workshops.sortOrder), asc(workshops.id)),
      db
        .select({
          id: workshopRegistrations.id,
          workshopId: workshopRegistrations.workshopId,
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
      db.select().from(reviews).orderBy(desc(reviews.createdAt)),
      db.select().from(inquiries).orderBy(desc(inquiries.createdAt)),
    ]);

    const mergedSettings = {
      ...DEFAULT_SITE_SETTINGS,
      ...(allSettings[0]?.value ?? {}),
    };

    return NextResponse.json({
      settings: mergedSettings,
      shows: allShows,
      team: allTeam,
      tourDates: allTourDates,
      workshops: allWorkshops,
      registrations: allRegistrations,
      reviews: allReviews,
      inquiries: allInquiries,
    });
  } catch (err) {
    console.error('GET /api/admin/data error:', err);
    return NextResponse.json({ error: 'Erreur base de données.' }, { status: 500 });
  }
}

const actionSchema = z.discriminatedUnion('action', [
  // Site Settings
  z.object({
    action: z.literal('save_settings'),
    settings: z.record(z.unknown()),
  }),
  // Shows CRUD
  z.object({
    action: z.literal('upsert_show'),
    id: z.number().int().positive().optional(),
    slug: z.string().trim().min(2),
    title: z.string().trim().min(2),
    status: z.string().trim().default('En tournée'),
    format: z.string().trim().default(''),
    audience: z.string().trim().default('Tout public'),
    pitch: z.string().trim().default(''),
    note: z.string().trim().default(''),
    credits: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
    heroImage: z.string().trim().default(''),
    gallery: z.array(z.string()).default([]),
    pressPdf: z.string().trim().default(''),
    teaserYoutubeId: z.string().trim().default(''),
    history: z
      .array(z.object({ date: z.string(), place: z.string(), detail: z.string() }))
      .default([]),
    sortOrder: z.coerce.number().int().default(0),
  }),
  z.object({
    action: z.literal('delete_show'),
    id: z.number().int().positive(),
  }),
  // Tour Dates CRUD
  z.object({
    action: z.literal('upsert_tour_date'),
    id: z.number().int().positive().optional(),
    showSlug: z.string().trim().min(1),
    showTitle: z.string().trim().min(2),
    eventDateLabel: z.string().trim().min(2),
    eventDateIso: z.string().trim().optional().default(''),
    city: z.string().trim().min(1),
    venue: z.string().trim().optional().default(''),
    details: z.string().trim().optional().default(''),
    bookingUrl: z.string().trim().optional().default(''),
    isUpcoming: z.boolean().optional().default(true),
  }),
  z.object({
    action: z.literal('delete_tour_date'),
    id: z.number().int().positive(),
  }),
  // Workshops & Stages CRUD
  z.object({
    action: z.literal('upsert_workshop'),
    id: z.number().int().positive().optional(),
    slug: z.string().trim().min(2),
    city: z.string().trim().min(1),
    dept: z.string().trim().default(''),
    region: z.string().trim().default(''),
    title: z.string().trim().min(2),
    level: z.string().trim().default('Adultes · Tous niveaux'),
    venue: z.string().trim().default(''),
    schedule: z.string().trim().default(''),
    price: z.string().trim().default(''),
    dates: z.array(z.string()).default([]),
    registrationLinks: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    summary: z.string().trim().default(''),
    image: z.string().trim().default(''),
    status: z.string().trim().default('Ouvert 2026–2027'),
    maxSpots: z.coerce.number().int().min(1).default(12),
    sortOrder: z.coerce.number().int().default(0),
  }),
  z.object({
    action: z.literal('delete_workshop'),
    id: z.number().int().positive(),
  }),
  // Team CRUD
  z.object({
    action: z.literal('upsert_team'),
    id: z.number().int().positive().optional(),
    name: z.string().trim().min(2),
    role: z.string().trim().min(2),
    image: z.string().trim().default(''),
    bio: z.string().trim().default(''),
    quote: z.string().trim().default(''),
    training: z.string().trim().default(''),
    sortOrder: z.coerce.number().int().default(0),
  }),
  z.object({
    action: z.literal('delete_team'),
    id: z.number().int().positive(),
  }),
  // Registrations
  z.object({
    action: z.literal('registration_status'),
    id: z.number().int().positive(),
    status: z.enum(['pending', 'confirmed', 'cancelled']),
  }),
  z.object({
    action: z.literal('delete_registration'),
    id: z.number().int().positive(),
  }),
  // Reviews
  z.object({
    action: z.literal('review_status'),
    id: z.number().int().positive(),
    status: z.enum(['approved', 'pending', 'rejected']),
  }),
  z.object({
    action: z.literal('upsert_review'),
    id: z.number().int().positive().optional(),
    authorName: z.string().trim().min(2),
    showTitle: z.string().trim().min(2),
    rating: z.coerce.number().int().min(1).max(5).default(5),
    quote: z.string().trim().min(5),
    status: z.enum(['approved', 'pending', 'rejected']).default('approved'),
  }),
  z.object({
    action: z.literal('delete_review'),
    id: z.number().int().positive(),
  }),
  // Inquiries
  z.object({
    action: z.literal('inquiry_status'),
    id: z.number().int().positive(),
    status: z.enum(['new', 'read', 'replied', 'archived']),
  }),
  z.object({
    action: z.literal('delete_inquiry'),
    id: z.number().int().positive(),
  }),
  z.object({
    action: z.literal('update_admin_password'),
    newPassword: z.string().min(8, 'Au moins 8 caractères requis.'),
  }),
]);

export async function POST(request: Request) {
  if (!(await isAuthenticated('admin'))) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Action invalide.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const d = parsed.data;

    switch (d.action) {
      case 'save_settings':
        await db
          .insert(siteSettings)
          .values({ key: 'main', value: d.settings, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: siteSettings.key,
            set: { value: d.settings, updatedAt: new Date() },
          });
        break;

      case 'upsert_show': {
        const vals = {
          slug: d.slug,
          title: d.title,
          status: d.status,
          format: d.format,
          audience: d.audience,
          pitch: d.pitch,
          note: d.note,
          credits: d.credits,
          heroImage: d.heroImage,
          gallery: d.gallery,
          pressPdf: d.pressPdf,
          teaserYoutubeId: d.teaserYoutubeId,
          history: d.history,
          sortOrder: d.sortOrder,
        };
        if (d.id) {
          await db.update(shows).set(vals).where(eq(shows.id, d.id));
        } else {
          await db.insert(shows).values(vals);
        }
        break;
      }

      case 'delete_show':
        await db.delete(shows).where(eq(shows.id, d.id));
        break;

      case 'upsert_tour_date': {
        const vals = {
          showSlug: d.showSlug,
          showTitle: d.showTitle,
          eventDateLabel: d.eventDateLabel,
          eventDateIso: d.eventDateIso || null,
          city: d.city,
          venue: d.venue,
          details: d.details,
          bookingUrl: d.bookingUrl,
          isUpcoming: d.isUpcoming,
        };
        if (d.id) {
          await db.update(tourDates).set(vals).where(eq(tourDates.id, d.id));
        } else {
          await db.insert(tourDates).values(vals);
        }
        break;
      }

      case 'delete_tour_date':
        await db.delete(tourDates).where(eq(tourDates.id, d.id));
        break;

      case 'upsert_workshop': {
        const vals = {
          slug: d.slug,
          city: d.city,
          dept: d.dept,
          region: d.region,
          title: d.title,
          level: d.level,
          venue: d.venue,
          schedule: d.schedule,
          price: d.price,
          dates: d.dates,
          registrationLinks: d.registrationLinks,
          summary: d.summary,
          image: d.image,
          status: d.status,
          maxSpots: d.maxSpots,
          sortOrder: d.sortOrder,
        };
        if (d.id) {
          await db.update(workshops).set(vals).where(eq(workshops.id, d.id));
        } else {
          await db.insert(workshops).values(vals);
        }
        break;
      }

      case 'delete_workshop':
        await db.delete(workshops).where(eq(workshops.id, d.id));
        break;

      case 'upsert_team': {
        const vals = {
          name: d.name,
          role: d.role,
          image: d.image,
          bio: d.bio,
          quote: d.quote,
          training: d.training,
          sortOrder: d.sortOrder,
        };
        if (d.id) {
          await db.update(teamMembers).set(vals).where(eq(teamMembers.id, d.id));
        } else {
          await db.insert(teamMembers).values(vals);
        }
        break;
      }

      case 'delete_team':
        await db.delete(teamMembers).where(eq(teamMembers.id, d.id));
        break;

      case 'registration_status':
        await db
          .update(workshopRegistrations)
          .set({ status: d.status })
          .where(eq(workshopRegistrations.id, d.id));
        break;

      case 'delete_registration':
        await db.delete(workshopRegistrations).where(eq(workshopRegistrations.id, d.id));
        break;

      case 'review_status':
        await db.update(reviews).set({ status: d.status }).where(eq(reviews.id, d.id));
        break;

      case 'upsert_review': {
        const vals = {
          authorName: d.authorName,
          showTitle: d.showTitle,
          rating: d.rating,
          quote: d.quote,
          status: d.status,
        };
        if (d.id) {
          await db.update(reviews).set(vals).where(eq(reviews.id, d.id));
        } else {
          await db.insert(reviews).values(vals);
        }
        break;
      }

      case 'delete_review':
        await db.delete(reviews).where(eq(reviews.id, d.id));
        break;

      case 'inquiry_status':
        await db.update(inquiries).set({ status: d.status }).where(eq(inquiries.id, d.id));
        break;

      case 'delete_inquiry':
        await db.delete(inquiries).where(eq(inquiries.id, d.id));
        break;

      case 'update_admin_password': {
        const [firstAdmin] = await db.select().from(adminUsers).limit(1);
        if (firstAdmin) {
          await db
            .update(adminUsers)
            .set({ passwordHash: hashPassword(d.newPassword), updatedAt: new Date() })
            .where(eq(adminUsers.id, firstAdmin.id));
        }
        break;
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/admin/data error:', err);
    return NextResponse.json({ error: 'Erreur lors de la mise à jour.' }, { status: 500 });
  }
}
