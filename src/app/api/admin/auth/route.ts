import { NextResponse } from 'next/server';
import { checkAdminCredentials, clearSession, setSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !checkAdminCredentials(username, password)
    ) {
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
