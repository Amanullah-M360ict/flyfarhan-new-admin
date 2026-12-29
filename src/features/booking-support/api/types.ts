export interface Support {
  id: number;
  booking_id: number;
  pnr_code: string | number;
  support_type: string;
  status: string;
  created_at: string;
  refund_amount: number | string | null;
  adjusted_at: string | null;
  created_by: string;
  closed_by: string | number | null;
  ticket_numbers: string | number | null;
}
export interface SupportAttachment {
  type: string;
  file: string;
}
export interface SupportMessage {
  id: number;
  message: string;
  attachment: SupportAttachment[] | null;
  sender: string;
  created_at: string;
}
export interface SupportDetail extends Omit<
  Support,
  'refund_amount' | 'adjusted_at' | 'ticket_numbers'
> {
  ticket_data: Record<string, unknown>[];
  total_message: string | number;
  message_data: SupportMessage[];
}
export interface SupportResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  total?: number | string;
}
export type SupportFilters = { filter: string };
export type SupportListParams = SupportFilters & { skip: number; limit: number };

export interface SupportDraft {
  message: string;
  file: File | null;
}
