/**
 * Customer Enquiry Types (contact form, category enquiries, job applications)
 */

export type EnquirySource = 'CONTACT' | 'CATEGORY' | 'CAREERS';
export type EnquiryStatus = 'NEW' | 'REVIEWED' | 'QUOTED' | 'CLOSED';

export const ENQUIRY_SOURCES: EnquirySource[] = ['CONTACT', 'CATEGORY', 'CAREERS'];
export const ENQUIRY_STATUSES: EnquiryStatus[] = ['NEW', 'REVIEWED', 'QUOTED', 'CLOSED'];

export interface CreateEnquiryPayload {
  source: EnquirySource;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject: string;
  message: string;
  /** Structured extras such as category, brand, quantity */
  details?: Record<string, string>;
  /** Honeypot: hidden from people, so a value means the sender is a bot */
  website?: string;
}

export interface EnquiryItem extends Omit<CreateEnquiryPayload, 'website'> {
  id: string;
  referenceCode: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface CreateEnquiryResponse {
  referenceCode: string;
  message: string;
}
