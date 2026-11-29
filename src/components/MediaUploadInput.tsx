'use client';

import { useState } from 'react';

interface MediaUploadInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  placeholder?: string;
}

export default function MediaUploadInput({
  label,
  value,
  onChange,
  accept = 'image/*',
  placeholder = '/assets/img/... ou https://...',
}: MediaUploadInputProps) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Échec de l’envoi');
      onChange(json.url);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Erreur d’envoi');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  const isImage =
    accept.includes('image') &&
    Boolean(value) &&
    !value.toLowerCase().endsWith('.pdf');

  return (
    <div style={{ display: 'grid', gap: '0.45rem' }}>
      <label style={{ display: 'grid', gap: '0.35rem' }}>
        {label}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            style={{ flex: 1, minWidth: '200px' }}
          />
          <label
            className="btn btn-gold btn-sm"
            style={{ cursor: 'pointer', margin: 0, whiteSpace: 'nowrap' }}
          >
            {uploading ? 'Envoi…' : '↑ Téléverser'}
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              disabled={uploading}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      </label>
      {err && <div style={{ color: '#ff8a93', fontSize: '0.8rem' }}>{err}</div>}
      {isImage && (
        <img
          src={value}
          alt="Aperçu"
          style={{
            width: '140px',
            height: '84px',
            objectFit: 'cover',
            borderRadius: '8px',
            border: '1px solid var(--border)',
          }}
        />
      )}
    </div>
  );
}
