import { AVATAR_MAX_BYTES, AVATAR_SIZE_PX } from '@rental-platform/types';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

export const AVATAR_ACCEPT = ACCEPTED.join(',');

/** Address of a user's picture; the version makes the browser fetch a changed picture again */
export function avatarSrc(owner: 'me' | { userId: string }, version: string): string {
  const path = owner === 'me' ? '/api/v1/auth/me/avatar' : `/api/v1/admin/users/${encodeURIComponent(owner.userId)}/avatar`;
  return `${path}?v=${encodeURIComponent(version)}`;
}

export function initialsOf(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return ((parts[0]![0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]![0] ?? '') : '')).toUpperCase();
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This file could not be read as a picture. Please choose a JPEG, PNG or WebP photo.'));
    };
    img.src = url;
  });
}

const dataUrlBytes = (dataUrl: string) => Math.floor(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);

/**
 * Crops the centre square of a photo and shrinks it to a small JPEG data URL, so uploads stay
 * well under the server's limit whatever size the original photo was.
 */
export async function prepareAvatar(file: File): Promise<string> {
  if (!ACCEPTED.includes(file.type)) {
    throw new Error('Please choose a JPEG, PNG or WebP photo.');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('That photo is larger than 15 MB. Please choose a smaller one.');
  }

  const img = await loadImage(file);
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  if (!side) throw new Error('This picture appears to be empty.');

  const canvas = document.createElement('canvas');
  canvas.width = AVATAR_SIZE_PX;
  canvas.height = AVATAR_SIZE_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not prepare the picture.');

  // White behind transparent PNGs, since JPEG has no transparency
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, AVATAR_SIZE_PX, AVATAR_SIZE_PX);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    (img.naturalWidth - side) / 2,
    (img.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_SIZE_PX,
    AVATAR_SIZE_PX,
  );

  for (const quality of [0.86, 0.75, 0.6, 0.45]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrlBytes(dataUrl) <= AVATAR_MAX_BYTES) return dataUrl;
  }
  throw new Error('This picture could not be made small enough. Please try a different photo.');
}
