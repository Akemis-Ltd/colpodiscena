import { asc, count, desc, eq } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/db';
import {
  reviews,
  shows,
  siteSettings,
  teamMembers,
  tourDates,
  workshopRegistrations,
  workshops,
} from '@/db/schema';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_REVIEWS,
  INITIAL_TOUR_DATES,
  INITIAL_WORKSHOPS,
  SHOWS,
  TEAM,
  type ShowItem,
  type SiteContentSettings,
} from '@/lib/content';
import HomeClient, {
  type PublicReview,
  type PublicTeamMember,
  type PublicTourDate,
  type PublicWorkshop,
} from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

function fallbackData() {
  return {
    settings: DEFAULT_SITE_SETTINGS,
    showList: SHOWS,
    teamList: TEAM.map((t, i) => ({ id: i + 1, ...t })),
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

async function loadSiteData(): Promise<{
  settings: SiteContentSettings;
  showList: ShowItem[];
  teamList: PublicTeamMember[];
  upcomingDates: PublicTourDate[];
  approvedReviews: PublicReview[];
  workshopList: PublicWorkshop[];
}> {
  if (!isDbConfigured()) return fallbackData();

  try {
    const db = getDb();
    const [dbSettings, dbShows, dbTeam, dbDates, dbReviews, dbWorkshops, regCounts] =
      await Promise.all([
        db.select().from(siteSettings).where(eq(siteSettings.key, 'main')).limit(1),
        db.select().from(shows).orderBy(asc(shows.sortOrder), asc(shows.id)),
        db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id)),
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
        db.select().from(workshops).orderBy(asc(workshops.sortOrder), asc(workshops.id)),
        db
          .select({
            workshopId: workshopRegistrations.workshopId,
            total: count(),
          })
          .from(workshopRegistrations)
          .groupBy(workshopRegistrations.workshopId),
      ]);

    const countMap = new Map(regCounts.map((r) => [r.workshopId, Number(r.total)]));
    const mergedSettings: SiteContentSettings = {
      ...DEFAULT_SITE_SETTINGS,
      ...((dbSettings[0]?.value ?? {}) as Partial<SiteContentSettings>),
    };

    const isShowTerminated = (status: string) =>
      status
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') === 'termine';

    const terminatedShowSlugs = new Set(
      dbShows.filter((s) => isShowTerminated(s.status)).map((s) => s.slug)
    );

    const showList: ShowItem[] =
      dbShows.length > 0
        ? dbShows
            .filter((s) => !isShowTerminated(s.status))
            .map((s) => ({
              id: s.slug,
              title: s.title,
              status: s.status,
              format: s.format,
              audience: s.audience,
              pitch: s.pitch,
              note: s.note || undefined,
              credits: s.credits,
              heroImage: s.heroImage || '/assets/img/une-ombre-spotlight.webp',
              gallery: s.gallery,
              pressPdf: s.pressPdf,
              teaserYoutubeId: s.teaserYoutubeId || undefined,
              history: s.history,
            }))
        : SHOWS;

    const teamList: PublicTeamMember[] =
      dbTeam.length > 0
        ? dbTeam.map((t) => ({
            id: t.id,
            name: t.name,
            role: t.role,
            image: t.image,
            bio: t.bio,
            quote: t.quote,
            training: t.training,
          }))
        : TEAM.map((t, i) => ({ id: i + 1, ...t }));

    return {
      settings: mergedSettings,
      showList,
      teamList,
      upcomingDates:
        dbDates.length > 0
          ? dbDates
              .filter((d) => !terminatedShowSlugs.has(d.showSlug))
              .map((d) => ({
                id: d.id,
                showSlug: d.showSlug,
                showTitle: d.showTitle,
                eventDateLabel: d.eventDateLabel,
                city: d.city,
                venue: d.venue,
                details: d.details,
                bookingUrl: d.bookingUrl,
              }))
          : INITIAL_TOUR_DATES.filter((d) => !terminatedShowSlugs.has(d.showSlug)).map((d, i) => ({
              id: i + 1,
              ...d,
            })),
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
              registrationLinks: w.registrationLinks ?? [],
              image: ('image' in w ? w.image : '') ?? '',
              registeredCount: 0,
            })),
    };
  } catch (err) {
    console.error('Falling back to initial content:', err);
    return fallbackData();
  }
}

export default async function HomePage() {
  const data = await loadSiteData();
  return (
    <HomeClient
      settings={data.settings}
      shows={data.showList}
      team={data.teamList}
      upcomingDates={data.upcomingDates}
      approvedReviews={data.approvedReviews}
      workshops={data.workshopList}
    />
  );
}
