import { Response } from 'express';

/**
 * Sends a stored profile picture. Pages request it with a version in the URL, so it can be
 * cached; it stays private to the browser because it is only served to signed-in users.
 */
export function sendAvatar(response: Response, avatar: { mimeType: string; data: Buffer }): void {
  response.set({
    'Content-Type': avatar.mimeType,
    'Content-Length': String(avatar.data.length),
    'Cache-Control': 'private, max-age=86400',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  });
  response.send(avatar.data);
}
