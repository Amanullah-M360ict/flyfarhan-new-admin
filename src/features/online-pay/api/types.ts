export interface OnlineDeposit {
  id: number;
  agency_id: number;
  user_id: number;
  status: string;
  session_key: string | null;
  amount: string;
  currency: string;
  created_at: string;
  updated_at: string | null;
  tran_id: string | null;
  transaction_date: string | null;
  val_id: string | null;
  description: string | null;
  bank_tran_id: string | null;
  agency_info: { id: number; name: string; logo: string | null; phone: string | null } | null;
}
export interface OnlineDepositResponse {
  success: boolean;
  data?: OnlineDeposit[];
  total?: number;
  message?: string;
}
