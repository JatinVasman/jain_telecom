import { BadRequestException } from '@nestjs/common';
import { AVATAR_MAX_BYTES, AvatarMimeType } from '@rental-platform/types';

export interface ParsedAvatar {
  mimeType: AvatarMimeType;
  data: Buffer;
}

/** data:image/jpeg;base64,.... (only the three accepted image types) */
export const AVATAR_DATA_URL_PATTERN = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

/** The file's own first bytes must agree with the type it claims to be */
function hasImageSignature(mimeType: AvatarMimeType, data: Buffer): boolean {
  switch (mimeType) {
    case 'image/jpeg':
      return data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
    case 'image/png':
      return data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'image/webp':
      return (
        data.length > 12 &&
        data.subarray(0, 4).toString('ascii') === 'RIFF' &&
        data.subarray(8, 12).toString('ascii') === 'WEBP'
      );
  }
}

export function parseAvatarDataUrl(value: string): ParsedAvatar {
  const match = DATA_URL.exec(value);
  if (!match) {
    throw new BadRequestException('Profile picture must be a JPEG, PNG or WebP image.');
  }
  const mimeType = match[1] as AvatarMimeType;
  const data = Buffer.from(match[2]!, 'base64');
  if (data.length === 0 || data.length > AVATAR_MAX_BYTES) {
    throw new BadRequestException(
      `Profile picture must be smaller than ${Math.floor(AVATAR_MAX_BYTES / 1000)} KB.`,
    );
  }
  if (!hasImageSignature(mimeType, data)) {
    throw new BadRequestException('The profile picture is not a valid image file.');
  }
  return { mimeType, data };
}
