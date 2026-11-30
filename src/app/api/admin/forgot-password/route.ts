import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { count, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { adminUsers, passwordResetTokens } from '@/db/schema';
import { hashPassword, hashResetToken } from '@/lib/auth';
import { escapeHtml, sendNotificationEmail } from '@/lib/mailer';

export async function POST(request: Request) {
  try {
    const { identifier } = await request.json();
    const clean = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';
    if (!clean) {
      return NextResponse.json(
        { error: 'Veuillez saisir votre identifiant ou votre adresse e-mail.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const [{ value }] = await db.select({ value: count() }).from(adminUsers);
    if (value === 0) {
      await db
        .insert(adminUsers)
        .values({
          username: process.env.ADMIN_USERNAME || 'Colpodiscena',
          email: process.env.NOTIFY_EMAIL || 'colpodiscena.pro@gmail.com',
          passwordHash: hashPassword(process.env.ADMIN_PASSWORD || 'colpodiscena-admin'),
        })
        .onConflictDoNothing();
    }

    const [user] = await db
      .select()
      .from(adminUsers)
      .where(
        sql`lower(${adminUsers.username}) = ${clean} OR lower(${adminUsers.email}) = ${clean}`
      )
      .limit(1);

    // Always return generic success message to avoid leaking account existence
    const genericMsg =
      'Si un compte administrateur correspond, un lien de réinitialisation vient d’être envoyé dans la boîte aux lettres associée (valable 1 heure).';

    if (!user) {
      return NextResponse.json({ ok: true, message: genericMsg });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.insert(passwordResetTokens).values({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const origin =
      request.headers.get('origin') ||
      (request.headers.get('host') ? `https://${request.headers.get('host')}` : 'https://colpodiscena.fr');
    const resetUrl = `${origin}/admin?reset=${rawToken}`;

    const mailResult = await sendNotificationEmail({
      to: user.email,
      subject: '[Colpo Di Scena] Réinitialisation de votre mot de passe administrateur',
      text: [
        `Bonjour ${user.username},`,
        ``,
        `Une demande de réinitialisation du mot de passe administrateur de Colpo Di Scena a été effectuée.`,
        `Cliquez sur le lien ci-dessous pour créer un nouveau mot de passe (valable 1 heure) :`,
        ``,
        resetUrl,
        ``,
        `Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer cet e-mail.`,
      ].join('\n'),
      html: `
        <div style="font-family:sans-serif;max-width:560px;line-height:1.6;color:#1b181d">
          <h2 style="color:#d62839">Réinitialisation du mot de passe — Colpo Di Scena</h2>
          <p>Bonjour <strong>${escapeHtml(user.username)}</strong>,</p>
          <p>Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe administrateur (lien valable 1 heure) :</p>
          <p style="margin:24px 0">
            <a href="${escapeHtml(resetUrl)}" style="background:#d62839;color:#ffffff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700">
              Créer un nouveau mot de passe
            </a>
          </p>
          <p style="font-size:13px;color:#666">Ou copiez ce lien dans votre navigateur :<br>${escapeHtml(resetUrl)}</p>
        </div>
      `,
    });

    if (!mailResult.sent) {
      return NextResponse.json(
        {
          error:
            'Impossible d’envoyer l’e-mail de réinitialisation pour le moment (vérifiez la validation du domaine Resend).',
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true, message: genericMsg });
  } catch (err) {
    console.error('POST /api/admin/forgot-password error:', err);
    return NextResponse.json({ error: 'Erreur interne.' }, { status: 500 });
  }
}
