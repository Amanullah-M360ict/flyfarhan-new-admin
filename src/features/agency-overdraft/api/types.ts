export interface Overdraft {
  id: number;
  agency_id: number;
  agency_name?: string;
  type: string;
  status: string;
  limit_amount: number;
  start_date: string;
  expiry_date: string;
  notes: string;
  created_at?: string;
}
export type OverdraftFilters = {
  page: number;
  limit: number;
  agency_id: string;
  status: string;
  type: string;
  from_date: string;
  to_date: string;
};
export type OverdraftResponse<T> = {
  success: boolean;
  data?: T;
  total?: number;
  message?: string;
  totalActiveOverdraftAmount?: number | string;
};
export type CreateOverdraft = {
  agency_id: number;
  type: 'TEMPORARY';
  status: 'ACTIVE' | 'INACTIVE';
  limit_amount: number;
  start_date: string;
  expiry_date: string;
  notes: string;
  OTP: string;
};
export type UpdateOverdraft = Omit<CreateOverdraft, 'agency_id' | 'type' | 'status'> & {
  status: string;
};
export const statusOptions = [
  { value: '', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'REVOKED', label: 'Revoked' }
];
export const typeOptions = [
  { value: '', label: 'All types' },
  { value: 'TEMPORARY', label: 'Temporary' },
  { value: 'ONGOING', label: 'Ongoing' }
];
export const editStatusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' }
];
