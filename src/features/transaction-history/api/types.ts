export interface Transaction {
  id: number;
  type: string;
  agency_name: string;
  amount: string;
  date: string;
  deposited_by: string | null;
  credited_by: string | null;
  ref: string;
  details: string;
}
export type TransactionFilters = { filter: string; type: string };
export type TransactionListParams = TransactionFilters & { skip: number; limit: number };
export interface TransactionsResponse {
  success: boolean;
  message?: string;
  data?: Transaction[];
  total?: number | string;
}
