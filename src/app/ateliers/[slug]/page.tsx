import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { asc, count, eq } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/db';
import { siteSettings, workshopRegistrations, workshops } from '@/db/schema';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_WORKSHOPS,
  type SiteContentSettings,
} from '@/lib/content';
import { getWorkshopDetail, hasWorkshopDetail } from '@/lib/workshop-details';
import type { PublicWorkshop } from '@/components/HomeClient';
import WorkshopDetailClient from '@/components/WorkshopDetailClient';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function loadWorkshopPageData(slug: string): Promise<{
  workshop: PublicWorkshop;
  otherWorkshops: PublicWorkshop[];
  settings: SiteContentSettings;
} | null> {
  const detail = getWorkshopDetail(slug);
  if (!detail) return null;

  let settings: SiteContentSettings = DEFAULT_SITE_SETTINGS;
  let allWorkshops: PublicWorkshop[] = INITIAL_WORKSHOPS.map((w, i) => ({
    id: i + 1,
    ...w,
    registrationLinks: w.registrationLinks ?? [],
    image: ('image' in w ? w.image : '') ?? '',
    registeredCount: 0,
  }));

  if (isDbConfigured()) {
    try {
      const db = getDb();
      const [dbSettings, dbWorkshops, regCounts] = await Promise.all([
        db.select().from(siteSettings).where(eq(siteSettings.key, 'main')).limit(1),
        db.select().from(workshops).orderBy(asc(workshops.sortOrder), asc(workshops.id)),
        db
          .select({
            workshopId: workshopRegistrations.workshopId,
            total: count(),
          })
          .from(workshopRegistrations)
          .groupBy(workshopRegistrations.workshopId),
      ]);

      settings = {
        ...DEFAULT_SITE_SETTINGS,
        ...((dbSettings[0]?.value ?? {}) as Partial<SiteContentSettings>),
      };

      if (dbWorkshops.length > 0) {
        const countMap = new Map(regCounts.map((r) => [r.workshopId, Number(r.total)]));
        allWorkshops = dbWorkshops.map((w) => ({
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
        }));
      }
    } catch (err) {
      console.error('Error loading workshop detail from DB, using fallback:', err);
    }
  }

  const workshop = allWorkshops.find((w) => w.slug === slug);
  if (!workshop) return null;

  const otherWorkshops = allWorkshops.filter(
    (w) => w.slug !== slug && hasWorkshopDetail(w.slug)
  );

  return { workshop, otherWorkshops, settings };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = getWorkshopDetail(slug);
  const data = await loadWorkshopPageData(slug);
  if (!detail || !data) {
    return { title: 'Atelier introuvable — Colpo Di Scena' };
  }
  return {
    title: `${data.workshop.city} (${data.workshop.dept}) — ${data.workshop.title} | Colpo Di Scena`,
    description: detail.heroSubtitle,
    openGraph: {
      title: `${data.workshop.city} — ${data.workshop.title}`,
      description: detail.heroSubtitle,
      images: data.workshop.image ? [data.workshop.image] : undefined,
    },
  };
}

export default async function WorkshopDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const detail = getWorkshopDetail(slug);
  if (!detail) notFound();

  const data = await loadWorkshopPageData(slug);
  if (!data) notFound();

  return (
    <WorkshopDetailClient
      workshop={data.workshop}
      detail={detail}
      settings={data.settings}
      otherWorkshops={data.otherWorkshops}
    />
  );
}
