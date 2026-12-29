export interface DepositAccount {
  id: number;
  bank_name: string | null;
  branch_name: string | null;
  account_name: string;
  account_number: string | null;
}
export interface DepositRequest {
  id: number;
  agency_id: number;
  deposited_to_bank_ref: number | null;
  transfer_from_bank_ref: number | null;
  deposit_type: string;
  status: string;
  transaction_date: string | null;
  amount: string;
  cheque_no: string | null;
  cheque_issued_bank: string | null;
  cheque_issued_date: string | null;
  reference: string | null;
  remarks: string | null;
  admin_note: string | null;
  file: string | null;
  created_at: string;
  updated_at: string | null;
  created_by: string;
  updated_by: string | null;
  agency_info: { id: number; name: string; logo: string | null; phone: string | null } | null;
  deposited_to_acc_info: DepositAccount | null;
  transferred_from_acc_info: DepositAccount | null;
}
export interface DepositResponse<T> {
  success: boolean;
  data?: T;
  total?: number;
  message?: string;
}
export type DepositFilters = {
  q: string;
  status: string;
  agency_id: string;
  start_date: string;
  end_date: string;
  deposited_to_acc_ref: string;
};
export type DepositListParams = DepositFilters & { skip: number; limit: number };
export const depositStatuses = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' }
];
