'use client';

import React, { useId, useRef, useState } from 'react';
import { AVATAR_ACCEPT, prepareAvatar } from '../lib/avatar';
import { UserAvatar } from './UserAvatar';

interface AvatarPickerProps {
  name?: string;
  /** The picture to show: a freshly chosen data URL */
  value: string | null;
  /** The saved picture's version, shown when nothing new is chosen */
  savedVersion?: string | null;
  onChange: (dataUrl: string | null) => void;
  disabled?: boolean;
  label?: string;
}

/** Choose, preview and clear a profile picture. The photo is cropped and shrunk in the browser. */
export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  name,
  value,
  savedVersion,
  onChange,
  disabled,
  label = 'Profile picture',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const hasPicture = !!value || !!savedVersion;

  const choose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // Choosing the same file again should still trigger a change
    if (!file) return;
    setError(null);
    setWorking(true);
    try {
      onChange(await prepareAvatar(file));
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="avatar-picker">
      <UserAvatar name={name || '?'} previewSrc={value} version={savedVersion} size={72} />
      <div className="avatar-picker-body">
        <label htmlFor={inputId} className="avatar-picker-label">
          {label}
        </label>
        <div className="avatar-picker-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || working}
          >
            {working ? 'Preparing…' : hasPicture ? 'Change photo' : 'Add photo'}
          </button>
          {hasPicture && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setError(null);
                onChange(null);
              }}
              disabled={disabled || working}
            >
              Remove
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={AVATAR_ACCEPT}
          onChange={choose}
          className="visually-hidden"
          tabIndex={-1}
        />
        {error ? (
          <span role="alert" className="avatar-picker-error">
            {error}
          </span>
        ) : null}
      </div>
    </div>
  );
};
