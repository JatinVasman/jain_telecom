'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EnquirySuccess, FormError, HoneypotField } from './EnquiryFormParts';
import { submitEnquiry } from '../services/enquiry.service';

interface JobApplicationFormProps {
  jobId: string;
  jobTitle: string;
}

const FIELDS = [
  { name: 'name', label: 'Full Name', type: 'text', autoComplete: 'name', required: true, maxLength: 100 },
  { name: 'email', label: 'Email Address', type: 'email', autoComplete: 'email', required: true, maxLength: 254 },
  { name: 'phone', label: 'Phone Number', type: 'tel', autoComplete: 'tel', required: true, maxLength: 30 },
  { name: 'resume', label: 'Resume link (Google Drive, Dropbox…)', type: 'url', placeholder: 'https://', required: true, maxLength: 300 },
  { name: 'linkedin', label: 'LinkedIn Profile', type: 'url', placeholder: 'https://linkedin.com/in/…', maxLength: 300 },
  { name: 'portfolio', label: 'Portfolio / Work Link', type: 'url', placeholder: 'https://', maxLength: 300 },
];

export const JobApplicationForm: React.FC<JobApplicationFormProps> = ({ jobId, jobTitle }) => {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>({});
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState('');

  const value = (name: string) => values[name] ?? '';
  const setValue = (name: string, next: string) =>
    setValues((prev) => ({ ...prev, [name]: next }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const result = await submitEnquiry({
        source: 'CAREERS',
        name: value('name').trim(),
        email: value('email').trim(),
        phone: value('phone').trim(),
        subject: `Application: ${jobTitle}`,
        message: value('message').trim(),
        details: {
          'Job ID': jobId,
          Resume: value('resume'),
          LinkedIn: value('linkedin'),
          Portfolio: value('portfolio'),
        },
        website: website || undefined,
      });
      setReferenceCode(result.referenceCode);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (referenceCode) {
    return (
      <EnquirySuccess
        referenceCode={referenceCode}
        title="Application submitted"
        message={`Thank you for applying for ${jobTitle}. Our hiring team will be in touch.`}
        actionLabel="View other openings"
        onAction={() => router.push('/careers')}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="job-application-form">
      {FIELDS.map(({ name, label, ...input }) => (
        <div key={name}>
          <label htmlFor={`apply-${name}`} className="filter-label">
            {label} {input.required ? '*' : '(optional)'}
          </label>
          <input
            id={`apply-${name}`}
            className="form-input"
            value={value(name)}
            onChange={(e) => setValue(name, e.target.value)}
            {...input}
          />
        </div>
      ))}
      <div className="job-application-wide">
        <label htmlFor="apply-message" className="filter-label">
          Cover Note &amp; Experience Summary *
        </label>
        <textarea
          id="apply-message"
          className="form-input"
          rows={5}
          maxLength={4000}
          required
          value={value('message')}
          onChange={(e) => setValue('message', e.target.value)}
        />
      </div>
      <div className="job-application-wide">
        <HoneypotField value={website} onChange={setWebsite} />
        <FormError message={error} />
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          style={{ width: '100%' }}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting…' : 'Submit Application →'}
        </button>
      </div>
    </form>
  );
};
