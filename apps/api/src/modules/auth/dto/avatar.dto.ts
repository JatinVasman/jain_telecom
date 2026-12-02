import { IsString, Matches, MaxLength } from 'class-validator';
import { AVATAR_MAX_DATA_URL_LENGTH } from '@rental-platform/types';
import { AVATAR_DATA_URL_PATTERN } from '../avatar';

const AVATAR_TYPE_MESSAGE = 'Profile picture must be a JPEG, PNG or WebP image.';
const AVATAR_SIZE_MESSAGE = 'Profile picture is too large. Please choose a smaller photo.';

export class AvatarDto {
  @IsString({ message: AVATAR_TYPE_MESSAGE })
  @MaxLength(AVATAR_MAX_DATA_URL_LENGTH, { message: AVATAR_SIZE_MESSAGE })
  @Matches(AVATAR_DATA_URL_PATTERN, { message: AVATAR_TYPE_MESSAGE })
  avatar!: string;
}

export { AVATAR_TYPE_MESSAGE, AVATAR_SIZE_MESSAGE };
