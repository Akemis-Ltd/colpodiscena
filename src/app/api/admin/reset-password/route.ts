import { NextResponse } from 'next/server';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { getDb } from '@/db';
import { adminUsers, passwordResetTokens } from '@/db/schema';
import { hashPassword, hashResetToken, setSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { token, newPassword } = await request.json();
    if (typeof token !== 'string' || !token.trim()) {
      return NextResponse.json({ error: 'Lien de réinitialisation invalide.' }, { status: 400 });
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const tokenHash = hashResetToken(token.trim());
    const now = new Date();

    const [record] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, now)
        )
      )
      .limit(1);

    if (!record) {
      return NextResponse.json(
        { error: 'Ce lien est expiré ou a déjà été utilisé. Veuillez en demander un nouveau.' },
        { status: 400 }
      );
    }

    await db
      .update(adminUsers)
      .set({
        passwordHash: hashPassword(newPassword),
        updatedAt: now,
      })
      .where(eq(adminUsers.id, record.userId));

    await db
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(passwordResetTokens.id, record.id));

    await setSession('admin');
    return NextResponse.json({
      ok: true,
      message: 'Votre nouveau mot de passe a été enregistré ! Connexion en cours…',
    });
  } catch (err) {
    console.error('POST /api/admin/reset-password error:', err);
    return NextResponse.json({ error: 'Erreur lors de la réinitialisation.' }, { status: 500 });
  }
}
