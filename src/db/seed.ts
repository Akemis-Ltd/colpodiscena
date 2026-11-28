import { count } from 'drizzle-orm';
import { getDb } from './index';
import {
  tourDates,
  workshops,
  reviews,
  intranetResources,
} from './schema';
import {
  INITIAL_TOUR_DATES,
  INITIAL_WORKSHOPS,
  INITIAL_REVIEWS,
  INITIAL_INTRANET_RESOURCES,
} from '../lib/content';

async function seed() {
  const db = getDb();

  const [{ value: tourCount }] = await db.select({ value: count() }).from(tourDates);
  if (tourCount === 0) {
    await db.insert(tourDates).values(INITIAL_TOUR_DATES);
    console.log(`Seeded ${INITIAL_TOUR_DATES.length} tour date(s).`);
  }

  for (const w of INITIAL_WORKSHOPS) {
    await db.insert(workshops).values(w).onConflictDoNothing({ target: workshops.slug });
  }
  console.log(`Ensured ${INITIAL_WORKSHOPS.length} workshop(s).`);

  const [{ value: reviewCount }] = await db.select({ value: count() }).from(reviews);
  if (reviewCount === 0) {
    await db.insert(reviews).values(INITIAL_REVIEWS);
    console.log(`Seeded ${INITIAL_REVIEWS.length} review(s).`);
  }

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
