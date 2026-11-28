import { NextResponse } from 'next/server';
import { checkPassword, clearSession, setSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();
    if (typeof password !== 'string' || !checkPassword('intranet', password)) {
      return NextResponse.json({ error: 'Mot de passe incorrect.' }, { status: 401 });
    }
    await setSession('intranet');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }
}

export async function DELETE() {
  await clearSession('intranet');
  return NextResponse.json({ ok: true });
}
