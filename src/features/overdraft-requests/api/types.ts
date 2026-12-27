export type OverdraftRequest = {
  id: number;
  agency_id: number;
  agency_name?: string;
  status: string;
  type: string;
  requested_amount?: number | string;
  expiry_date?: string;
  admin_note?: string;
  agent_note?: string;
  created_at?: string;
};
export type RequestFilters = { page: number; limit: number };
export type RequestResponse<T> = { success: boolean; data?: T; total?: number; message?: string };
export const decisionOptions = [
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'PENDING', label: 'Pending' }
];
