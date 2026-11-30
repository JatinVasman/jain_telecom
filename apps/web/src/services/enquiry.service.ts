import type { CreateEnquiryPayload, CreateEnquiryResponse } from '@rental-platform/types';
import { request } from '../lib/http';

export function submitEnquiry(payload: CreateEnquiryPayload): Promise<CreateEnquiryResponse> {
  return request<CreateEnquiryResponse>(
    '/enquiries',
    { method: 'POST', body: JSON.stringify(payload) },
    { renewSession: false },
  );
}
