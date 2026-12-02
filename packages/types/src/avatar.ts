/**
 * Profile pictures. The browser crops and resizes a chosen photo to a small square JPEG before
 * upload, so stored pictures stay small; the server re-checks type and size.
 */

/** Width and height, in pixels, of a stored profile picture */
export const AVATAR_SIZE_PX = 256;

/** Largest accepted picture after decoding (the resized JPEG is usually 15-40 KB) */
export const AVATAR_MAX_BYTES = 60_000;

export const AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AvatarMimeType = (typeof AVATAR_MIME_TYPES)[number];

/** Upper bound for the base64 data URL that carries a picture in a JSON request */
export const AVATAR_MAX_DATA_URL_LENGTH = Math.ceil(AVATAR_MAX_BYTES / 3) * 4 + 30;
