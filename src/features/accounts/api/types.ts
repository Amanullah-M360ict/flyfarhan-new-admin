export const accountTypes = [
  { value: 'BANK', label: 'Bank' },
  { value: 'CASH', label: 'Cash' },
  { value: 'MFS', label: 'Mobile banking' }
] as const;
export type AccountType = (typeof accountTypes)[number]['value'];
export interface Account {
  id: number;
  type: AccountType;
  account_name: string;
  account_number: string | null;
  bank_name: string | null;
  branch_name: string;
  routing_number: string | null;
  created_at: string;
  updated_at: string | null;
  created_by: string;
  updated_by: string | null;
  is_active: boolean;
  logo: string | null;
  qr_code: string | null;
}
export interface AccountsResponse<T> {
  success: boolean;
  data?: T;
  total?: number;
  message?: string;
}
export interface AccountsListParams {
  skip: number;
  limit: number;
  q: string;
  status: string;
}
