import { NextResponse } from 'next/server';
import { count, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { adminUsers } from '@/db/schema';
import {
  checkAdminCredentials,
  clearSession,
  hashPassword,
  setSession,
  verifyPasswordHash,
} from '@/lib/auth';

async function ensureDefaultAdmin() {
  const db = getDb();
  const [{ value }] = await db.select({ value: count() }).from(adminUsers);
  if (value === 0) {
    const defaultUser = process.env.ADMIN_USERNAME || 'Colpodiscena';
    const defaultEmail = process.env.NOTIFY_EMAIL || 'colpodiscena.pro@gmail.com';
    const defaultPass = process.env.ADMIN_PASSWORD || 'colpodiscena-admin';
    await db
      .insert(adminUsers)
      .values({
        username: defaultUser,
        email: defaultEmail,
        passwordHash: hashPassword(defaultPass),
      })
      .onConflictDoNothing();
  }
}

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    if (typeof username !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'Champs requis.' }, { status: 400 });
    }

    const identifier = username.trim().toLowerCase();
    let authenticated = false;

    try {
      await ensureDefaultAdmin();
      const db = getDb();
      const [user] = await db
        .select()
        .from(adminUsers)
        .where(
          sql`lower(${adminUsers.username}) = ${identifier} OR lower(${adminUsers.email}) = ${identifier}`
        )
        .limit(1);

      if (user && verifyPasswordHash(password, user.passwordHash)) {
        authenticated = true;
      }
    } catch (dbErr) {
      console.error('Admin DB auth fallback:', dbErr);
      authenticated = checkAdminCredentials(username, password);
    }

    if (!authenticated) {
      return NextResponse.json(
        { error: 'Identifiant ou mot de passe incorrect.' },
        { status: 401 }
      );
    }

    await setSession('admin');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }
}

export async function DELETE() {
  await clearSession('admin');
  return NextResponse.json({ ok: true });
}
