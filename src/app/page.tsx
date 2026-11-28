import { asc, count, desc, eq } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/db';
import { reviews, tourDates, workshopRegistrations, workshops } from '@/db/schema';
import {
  INITIAL_REVIEWS,
  INITIAL_TOUR_DATES,
  INITIAL_WORKSHOPS,
} from '@/lib/content';
import HomeClient, {
  type PublicReview,
  type PublicTourDate,
  type PublicWorkshop,
} from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

async function loadSiteData(): Promise<{
  upcomingDates: PublicTourDate[];
  approvedReviews: PublicReview[];
  workshopList: PublicWorkshop[];
}> {
  if (!isDbConfigured()) {
    return {
      upcomingDates: INITIAL_TOUR_DATES.map((d, i) => ({ id: i + 1, ...d })),
      approvedReviews: INITIAL_REVIEWS.map((r, i) => ({ id: i + 1, ...r })),
      workshopList: INITIAL_WORKSHOPS.map((w, i) => ({
        id: i + 1,
        ...w,
        registrationLinks: w.registrationLinks ?? [],
        image: ('image' in w ? w.image : '') ?? '',
        registeredCount: 0,
      })),
    };
  }

  try {
    const db = getDb();
    const [dbDates, dbReviews, dbWorkshops, regCounts] = await Promise.all([
      db
        .select()
        .from(tourDates)
        .where(eq(tourDates.isUpcoming, true))
        .orderBy(asc(tourDates.eventDateIso), desc(tourDates.createdAt)),
      db
        .select()
        .from(reviews)
        .where(eq(reviews.status, 'approved'))
        .orderBy(desc(reviews.createdAt)),
      db.select().from(workshops).orderBy(asc(workshops.sortOrder)),
      db
        .select({
          workshopId: workshopRegistrations.workshopId,
          total: count(),
        })
        .from(workshopRegistrations)
        .groupBy(workshopRegistrations.workshopId),
    ]);

    const countMap = new Map(regCounts.map((r) => [r.workshopId, Number(r.total)]));

    return {
      upcomingDates:
        dbDates.length > 0
          ? dbDates.map((d) => ({
              id: d.id,
              showSlug: d.showSlug,
              showTitle: d.showTitle,
              eventDateLabel: d.eventDateLabel,
              city: d.city,
              venue: d.venue,
              details: d.details,
              bookingUrl: d.bookingUrl,
            }))
          : INITIAL_TOUR_DATES.map((d, i) => ({ id: i + 1, ...d })),
      approvedReviews:
        dbReviews.length > 0
          ? dbReviews.map((r) => ({
              id: r.id,
              authorName: r.authorName,
              showTitle: r.showTitle,
              rating: r.rating,
              quote: r.quote,
            }))
          : INITIAL_REVIEWS.map((r, i) => ({ id: i + 1, ...r })),
      workshopList:
        dbWorkshops.length > 0
          ? dbWorkshops.map((w) => ({
              id: w.id,
              slug: w.slug,
              city: w.city,
              dept: w.dept,
              region: w.region,
              title: w.title,
              level: w.level,
              venue: w.venue,
              schedule: w.schedule,
              price: w.price,
              dates: w.dates,
              registrationLinks: w.registrationLinks ?? [],
              image: w.image || '',
              summary: w.summary,
              status: w.status,
              maxSpots: w.maxSpots,
              registeredCount: countMap.get(w.id) ?? 0,
            }))
          : INITIAL_WORKSHOPS.map((w, i) => ({
              id: i + 1,
              ...w,
              registeredCount: 0,
            })),
    };
  } catch (err) {
    console.error('Falling back to initial content:', err);
    return {
      upcomingDates: INITIAL_TOUR_DATES.map((d, i) => ({ id: i + 1, ...d })),
      approvedReviews: INITIAL_REVIEWS.map((r, i) => ({ id: i + 1, ...r })),
      workshopList: INITIAL_WORKSHOPS.map((w, i) => ({
        id: i + 1,
        ...w,
        registrationLinks: w.registrationLinks ?? [],
        image: ('image' in w ? w.image : '') ?? '',
        registeredCount: 0,
      })),
    };
  }
}

export default async function HomePage() {
  const { upcomingDates, approvedReviews, workshopList } = await loadSiteData();
  return (
    <HomeClient
      upcomingDates={upcomingDates}
      approvedReviews={approvedReviews}
      workshops={workshopList}
    />
  );
}
