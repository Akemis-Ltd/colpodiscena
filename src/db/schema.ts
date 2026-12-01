import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core';

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => adminUsers.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const shows = pgTable('shows', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  status: text('status').notNull().default('En tournée'),
  format: text('format').notNull().default(''),
  audience: text('audience').notNull().default('Tout public'),
  pitch: text('pitch').notNull().default(''),
  note: text('note').notNull().default(''),
  credits: jsonb('credits').$type<{ role: string; name: string }[]>().notNull().default([]),
  heroImage: text('hero_image').notNull().default(''),
  gallery: jsonb('gallery').$type<string[]>().notNull().default([]),
  pressPdf: text('press_pdf').notNull().default(''),
  teaserYoutubeId: text('teaser_youtube_id').notNull().default(''),
  history: jsonb('history')
    .$type<{ date: string; place: string; detail: string }[]>()
    .notNull()
    .default([]),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const teamMembers = pgTable('team_members', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  image: text('image').notNull().default(''),
  bio: text('bio').notNull().default(''),
  quote: text('quote').notNull().default(''),
  training: text('training').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const tourDates = pgTable('tour_dates', {
  id: serial('id').primaryKey(),
  showSlug: text('show_slug').notNull(),
  showTitle: text('show_title').notNull(),
  eventDateLabel: text('event_date_label').notNull(),
  eventDateIso: text('event_date_iso'),
  city: text('city').notNull(),
  venue: text('venue').notNull().default(''),
  details: text('details').notNull().default(''),
  bookingUrl: text('booking_url').notNull().default(''),
  isUpcoming: boolean('is_upcoming').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const workshops = pgTable('workshops', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  city: text('city').notNull(),
  dept: text('dept').notNull(),
  region: text('region').notNull(),
  title: text('title').notNull(),
  level: text('level').notNull(),
  venue: text('venue').notNull(),
  schedule: text('schedule').notNull(),
  price: text('price').notNull(),
  dates: jsonb('dates').$type<string[]>().notNull(),
  registrationLinks: jsonb('registration_links')
    .$type<{ label: string; url: string }[]>()
    .notNull()
    .default([]),
  summary: text('summary').notNull(),
  image: text('image').notNull().default(''),
  status: text('status').notNull().default('Ouvert 2026–2027'),
  maxSpots: integer('max_spots').notNull().default(12),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const workshopRegistrations = pgTable('workshop_registrations', {
  id: serial('id').primaryKey(),
  workshopId: integer('workshop_id')
    .notNull()
    .references(() => workshops.id, { onDelete: 'cascade' }),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  selectedDates: text('selected_dates').notNull().default(''),
  notes: text('notes').notNull().default(''),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  authorName: text('author_name').notNull(),
  authorEmail: text('author_email').notNull().default(''),
  showTitle: text('show_title').notNull().default('Une Ombre Qui Marche'),
  rating: integer('rating').notNull().default(5),
  quote: text('quote').notNull(),
  status: text('status').notNull().default('pending'), // 'approved' | 'pending' | 'rejected'
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  organization: text('organization').notNull().default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  newsletterOptIn: boolean('newsletter_opt_in').notNull().default(false),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const intranetResources = pgTable('intranet_resources', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull().default('Document'),
  content: text('content').notNull().default(''),
  url: text('url').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const pageEvents = pgTable('page_events', {
  id: serial('id').primaryKey(),
  eventType: text('event_type').notNull().default('pageview'), // 'pageview' | 'booking' | 'pdf' | 'video'
  path: text('path').notNull().default('/'),
  label: text('label').notNull().default(''),
  referrer: text('referrer').notNull().default('Direct'),
  device: text('device').notNull().default('desktop'), // 'mobile' | 'desktop'
  country: text('country').notNull().default(''),
  city: text('city').notNull().default(''),
  latitude: text('latitude').notNull().default(''),
  longitude: text('longitude').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
