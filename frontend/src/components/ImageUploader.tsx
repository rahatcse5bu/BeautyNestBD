'use client';

import { useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

interface Props {
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  max?: number;
}

export default function ImageUploader({ value, onChange, multiple = true, max = 6 }: Props) {
  const { token } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0 || !token) return;
    setError('');
    setUploading(true);
    try {
      const list = Array.from(files).slice(0, max - value.length);
      const urls = await api.uploadImages(list, token);
      onChange(multiple ? [...value, ...urls].slice(0, max) : urls.slice(0, 1));
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function removeAt(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }

  const canAdd = multiple ? value.length < max : value.length === 0;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {value.map((url, i) => (
          <div key={url + i} className="relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => removeAt(i)}
              className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-bl bg-black/60 text-xs text-white"
              aria-label="Remove image"
            >
              ×
            </button>
            {i === 0 && multiple && (
              <span className="absolute bottom-0 left-0 bg-brand-600 px-1 text-[9px] text-white">Main</span>
            )}
          </div>
        ))}

        {canAdd && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex h-20 w-20 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-brand-400 hover:text-brand-500 disabled:opacity-50"
          >
            {uploading ? (
              <span className="text-xs">Uploading…</span>
            ) : (
              <>
                <span className="text-2xl leading-none">+</span>
                <span className="text-[10px]">Upload</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      <p className="mt-1 text-xs text-gray-400">
        {multiple ? `Up to ${max} images · ` : 'Single image · '}JPG/PNG/WebP, max 5MB each. Stored on Cloudinary.
      </p>
    </div>
  );
}
