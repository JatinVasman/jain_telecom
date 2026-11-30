import React from 'react';

/** Hidden from people and assistive technology; bots that fill every field reveal themselves. */
export const HoneypotField: React.FC<{ value: string; onChange: (value: string) => void }> = ({
  value,
  onChange,
}) => (
  <div className="visually-hidden" aria-hidden="true">
    <label>
      Website
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  </div>
);

export const FormError: React.FC<{ message: string }> = ({ message }) =>
  message ? (
    <div role="alert" className="form-alert form-alert-error">
      {message}
    </div>
  ) : null;

export const EnquirySuccess: React.FC<{
  referenceCode: string;
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
}> = ({ referenceCode, title, message, actionLabel, onAction }) => (
  <div role="status" className="form-alert form-alert-success">
    <h3>{title}</h3>
    <p>{message}</p>
    <p>
      Your reference number is <strong className="form-reference">{referenceCode}</strong>. Please
      mention it if you contact us about this request.
    </p>
    <button type="button" className="btn btn-outline btn-sm" onClick={onAction}>
      {actionLabel}
    </button>
  </div>
);
