import { count } from 'drizzle-orm';
import { getDb } from './index';
import {
  tourDates,
  workshops,
  reviews,
  intranetResources,
  shows,
  teamMembers,
  siteSettings,
} from './schema';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_TOUR_DATES,
  INITIAL_WORKSHOPS,
  INITIAL_REVIEWS,
  INITIAL_INTRANET_RESOURCES,
  SHOWS,
  TEAM,
} from '../lib/content';

async function seed() {
  const db = getDb();

  // Site settings
  await db
    .insert(siteSettings)
    .values({
      key: 'main',
      value: DEFAULT_SITE_SETTINGS as unknown as Record<string, unknown>,
    })
    .onConflictDoNothing({ target: siteSettings.key });
  console.log('Ensured site_settings(main).');

  // Shows
  for (let i = 0; i < SHOWS.length; i++) {
    const s = SHOWS[i];
    await db
      .insert(shows)
      .values({
        slug: s.id,
        title: s.title,
        status: s.status,
        format: s.format,
        audience: s.audience,
        pitch: s.pitch,
        note: s.note || '',
        credits: s.credits,
        heroImage: s.heroImage,
        gallery: s.gallery,
        pressPdf: s.pressPdf,
        teaserYoutubeId: s.teaserYoutubeId || '',
        history: s.history,
        sortOrder: i,
      })
      .onConflictDoNothing({ target: shows.slug });
  }
  console.log(`Ensured ${SHOWS.length} show(s).`);

  // Team members
  const [{ value: teamCount }] = await db.select({ value: count() }).from(teamMembers);
  if (teamCount === 0) {
    await db.insert(teamMembers).values(
      TEAM.map((t, i) => ({
        name: t.name,
        role: t.role,
        image: t.image,
        bio: t.bio,
        quote: t.quote,
        training: t.training,
        sortOrder: i,
      }))
    );
    console.log(`Seeded ${TEAM.length} team member(s).`);
  }

  // Tour dates
  const [{ value: tourCount }] = await db.select({ value: count() }).from(tourDates);
  if (tourCount === 0) {
    await db.insert(tourDates).values(INITIAL_TOUR_DATES);
    console.log(`Seeded ${INITIAL_TOUR_DATES.length} tour date(s).`);
  }

  // Workshops
  for (const w of INITIAL_WORKSHOPS) {
    await db.insert(workshops).values(w).onConflictDoNothing({ target: workshops.slug });
  }
  console.log(`Ensured ${INITIAL_WORKSHOPS.length} workshop(s).`);

  // Reviews
  const [{ value: reviewCount }] = await db.select({ value: count() }).from(reviews);
  if (reviewCount === 0) {
    await db.insert(reviews).values(INITIAL_REVIEWS);
    console.log(`Seeded ${INITIAL_REVIEWS.length} review(s).`);
  }

  // Intranet
  const [{ value: intraCount }] = await db.select({ value: count() }).from(intranetResources);
  if (intraCount === 0) {
    await db.insert(intranetResources).values(INITIAL_INTRANET_RESOURCES);
    console.log(`Seeded ${INITIAL_INTRANET_RESOURCES.length} intranet resource(s).`);
  }

  console.log('Neon database seed complete.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
