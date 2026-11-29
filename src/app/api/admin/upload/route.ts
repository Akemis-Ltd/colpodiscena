import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { isAuthenticated } from '@/lib/auth';

export async function POST(request: Request) {
  if (!(await isAuthenticated('admin'))) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Aucun fichier fourni.' }, { status: 400 });
    }
    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: 'Fichier trop volumineux (max 15 Mo).' }, { status: 400 });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const folder = file.type === 'application/pdf' ? 'docs' : 'img';
    const pathname = `uploads/${folder}/${Date.now()}-${safeName}`;

    const blob = await put(pathname, file, {
      access: 'public',
    });

    return NextResponse.json({ url: blob.url }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/upload error:', err);
    return NextResponse.json(
      { error: 'Échec de l’envoi vers Vercel Blob.' },
      { status: 500 }
    );
  }
}
