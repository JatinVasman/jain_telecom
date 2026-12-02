'use client';

import React, { useEffect, useState } from 'react';
import { avatarSrc, initialsOf } from '../lib/avatar';

interface UserAvatarProps {
  name?: string | null;
  /** Present when the user has a picture */
  version?: string | null;
  /** Whose picture: the signed-in user's own, or another user's (administrators only) */
  owner?: 'me' | { userId: string };
  size?: number;
  /** A picture chosen but not yet uploaded, shown as-is */
  previewSrc?: string | null;
}

/** Round profile picture, falling back to the person's initials */
export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  version,
  owner = 'me',
  size = 36,
  previewSrc,
}) => {
  const [failed, setFailed] = useState(false);
  const src = previewSrc ?? (version ? avatarSrc(owner, version) : null);

  useEffect(() => setFailed(false), [src]);

  const style: React.CSSProperties = { width: size, height: size, fontSize: Math.max(11, size * 0.38) };

  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image
      <img
        className="user-avatar"
        src={src}
        alt={name ? `${name}'s profile picture` : 'Profile picture'}
        width={size}
        height={size}
        style={style}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span className="user-avatar user-avatar-initials" style={style} aria-hidden="true">
      {initialsOf(name)}
    </span>
  );
};
