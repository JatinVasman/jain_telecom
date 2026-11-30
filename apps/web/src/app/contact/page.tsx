'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Breadcrumb } from '../../components/Breadcrumb';
import { EnquirySuccess, FormError, HoneypotField } from '../../components/EnquiryFormParts';
import { submitEnquiry } from '../../services/enquiry.service';

interface FormData {
  name: string;
  email: string;
  phone: string;
  requirement: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  requirement?: string;
  message?: string;
}

export default function ContactPage() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    requirement: '',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [referenceCode, setReferenceCode] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [website, setWebsite] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const errs: FormErrors = {};

    if (!formData.name.trim()) {
      errs.name = 'Full name is required.';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }

    if (!formData.requirement.trim()) {
      errs.requirement = 'Please specify the equipment or product you are looking for.';
    }

    if (!formData.message.trim()) {
      errs.message = 'Please provide details or specifications for your request.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const result = await submitEnquiry({
        source: 'CONTACT',
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        subject: formData.requirement.trim(),
        message: formData.message.trim(),
        website: website || undefined,
      });
      setReferenceCode(result.referenceCode);
    } catch (err) {
      setSubmitError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      requirement: '',
      message: '',
    });
    setErrors({});
    setReferenceCode('');
  };

  return (
    <div className="page-container" style={{ paddingBottom: '4rem' }}>
      <Breadcrumb items={[{ label: 'Contact Us', href: '/contact' }]} />

      <div className="section-header" style={{ marginBottom: '2rem' }}>
        <span className="section-tag">Direct Assistance</span>
        <h1 className="section-title">Can&apos;t Find What You Need? Contact Us</h1>
        <p className="section-desc" style={{ maxWidth: '720px' }}>
          Looking for specific CCTV optics, high-throughput network switches, Wi-Fi 6 hardware, or custom rental contracts? Share your requirements and our team will assist you.
        </p>
      </div>

      <div className="contact-layout-grid">
        {/* Contact Form Container */}
        <div
          style={{
            background: '#ffffff',
            padding: 'clamp(1.25rem, 4vw, 2.25rem)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-title)', marginBottom: '0.5rem' }}>
            Request Specific Equipment or Custom Rental
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.75rem' }}>
            Fill out the details below. All fields marked with * are required.
          </p>

          {referenceCode ? (
            <EnquirySuccess
              referenceCode={referenceCode}
              title="Request received"
              message="Thank you! Our team will review your requirement and get back to you shortly."
              actionLabel="Submit another request"
              onAction={handleResetForm}
            />
          ) : (
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {/* Full Name */}
              <div>
                <label htmlFor="contact-name" className="filter-label">
                  Full Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Rajesh Kumar"
                  autoComplete="name"
                  maxLength={100}
                  value={formData.name}
                  onChange={handleChange}
                  aria-required="true"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                />
                {errors.name && (
                  <p id="name-error" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.35rem' }}>
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label htmlFor="contact-email" className="filter-label">
                  Email Address <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  className="form-input"
                  placeholder="e.g. rajesh@enterprise.in"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  aria-required="true"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && (
                  <p id="email-error" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.35rem' }}>
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone (Optional) */}
              <div>
                <label htmlFor="contact-phone" className="filter-label">
                  Phone Number <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  className="form-input"
                  placeholder="e.g. +91 98765 43210"
                  autoComplete="tel"
                  maxLength={30}
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              {/* Equipment Requirement */}
              <div>
                <label htmlFor="contact-requirement" className="filter-label">
                  Product / Equipment Needed <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  id="contact-requirement"
                  name="requirement"
                  type="text"
                  className="form-input"
                  placeholder="e.g. 48-port PoE+ Managed Switch or PTZ 4K CCTV"
                  maxLength={200}
                  value={formData.requirement}
                  onChange={handleChange}
                  aria-required="true"
                  aria-invalid={!!errors.requirement}
                  aria-describedby={errors.requirement ? 'req-error' : undefined}
                />
                {errors.requirement && (
                  <p id="req-error" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.35rem' }}>
                    {errors.requirement}
                  </p>
                )}
              </div>

              {/* Message */}
              <div>
                <label htmlFor="contact-message" className="filter-label">
                  Project Details / Message <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  maxLength={4000}
                  className="form-input"
                  placeholder="Tell us about the rental tenure, deployment site, or any specific brand/model requirement..."
                  value={formData.message}
                  onChange={handleChange}
                  aria-required="true"
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? 'msg-error' : undefined}
                />
                {errors.message && (
                  <p id="msg-error" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.35rem' }}>
                    {errors.message}
                  </p>
                )}
              </div>

              <HoneypotField value={website} onChange={setWebsite} />
              <FormError message={submitError} />

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
                style={{
                  marginTop: '0.5rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                {isSubmitting ? 'Sending…' : 'Submit Equipment Request →'}
              </button>
            </form>
          )}
        </div>

        {/* Guidance / Information Sidebar (No invented dummy addresses or phone numbers) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div
            style={{
              background: '#ffffff',
              padding: '1.75rem',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-light)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '1.4rem' }}>🔍</span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-title)', margin: 0 }}>
                Looking for unlisted models?
              </h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>
              Our active rental fleet covers surveillance optics, routing arrays, enterprise switching, and accessories. If your project demands specialized optics, high-density fiber patch panels, or specific brands not listed in the quick categories, submit your specifications here for fleet sourcing.
            </p>
          </div>

          <div
            style={{
              background: '#ffffff',
              padding: '1.75rem',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-light)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '1.4rem' }}>⚡</span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-title)', margin: 0 }}>
                What happens next?
              </h3>
            </div>
            <ul style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6, paddingLeft: '1.25rem', margin: 0 }}>
              <li style={{ marginBottom: '0.45rem' }}>
                Hardware engineers review your technical specifications and power/bandwidth prerequisites.
              </li>
              <li style={{ marginBottom: '0.45rem' }}>
                Availability and tenure rate tiers (daily, weekly, or monthly) are evaluated against active inventory.
              </li>
              <li>
                Bench testing is scheduled before any equipment is packaged and dispatched.
              </li>
            </ul>
          </div>

          <div
            style={{
              background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
              padding: '1.5rem',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid #bfdbfe',
            }}
          >
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--brand-blue-cobalt, #0a4d97)', marginBottom: '0.35rem' }}>
              Prefer to browse available gear first?
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#1e3a8a', lineHeight: 1.5, marginBottom: '0.85rem' }}>
              Explore our verified categories with real-time status and transparent daily rates.
            </p>
            <Link href="/categories" className="btn btn-secondary btn-sm" style={{ background: '#ffffff', borderColor: '#93c5fd' }}>
              Browse Equipment Categories →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
