export interface Envelope<T> {
  success: boolean;
  message?: string;
  data?: T;
  total?: number | string;
}
export interface CommissionSet {
  id: number;
  name: string;
  status: boolean;
  created_at: string;
  created_by: number;
}
export interface Vendor {
  id: number;
  api: string;
  logo: string | null;
  vendor_code: string | null;
}
export interface ApiCommission {
  id: number;
  set_id: number;
  api_id: number;
  status: boolean;
  api_name: string;
  api_logo: string;
  com_domestic: string;
  com_from_dac: string;
  com_to_dac: string;
  com_soto: string;
  com_type: string;
  com_mode: string;
}
export interface CommissionDetail {
  id: number;
  name: string;
  status: boolean;
  api: ApiCommission[];
}
export interface Balance {
  bdfareBalance?: { currencyCode: string; balance: number };
  nztripBalance?: { currency: string; amount: number };
  wtNdcPortalBalance?: { currencyCode: string; balance: number };
}
export type Rule = Record<string, unknown> & { id?: number; key?: string };
export type RuleKind = 'airlines' | 'routes' | 'blocks' | 'preferences' | 'tax';
export type MutationInput = {
  path: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  invalidate: readonly (readonly unknown[])[];
};
