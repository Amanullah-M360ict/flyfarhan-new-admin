import { apiClient, toSearchParams } from '@/lib/api-client';
import type { QueryClient } from '@tanstack/react-query';
import { invalidateBookingRecords } from '@/features/flight-booking/api/service';
import type { AgencyInvoice, InvoiceFilters, TInvoiceDetails } from './types';

type InvoiceResponse<T> = { success: boolean; data?: T; total?: number; message?: string };
export const invoiceKey = ['agency-invoice'] as const;

async function invoiceRequest<T>(path = '', options?: RequestInit) {
  const response = await apiClient<InvoiceResponse<T>>('/agency-invoice' + path, options);
  if (!response.success) throw new Error(response.message || 'Invoice request failed.');
  return response;
}

export function getInvoices(filters: InvoiceFilters, signal?: AbortSignal) {
  return invoiceRequest<AgencyInvoice[]>(
    '?' +
      toSearchParams({
        skip: (filters.page - 1) * filters.limit,
        limit: filters.limit,
        due: filters.due,
        agency_id: filters.agency_id
      }),
    { signal }
  );
}

export function getInvoice(id: number, signal?: AbortSignal) {
  return invoiceRequest<TInvoiceDetails>('/' + id, { signal });
}

export function updateInvoiceDue(id: number, date: string) {
  return invoiceRequest<void>('/' + id, {
    method: 'PATCH',
    body: JSON.stringify({ due_clear_last_date: date })
  });
}

export function clearInvoiceDue(id: number, amount: number) {
  return invoiceRequest<void>('/' + id + '/clear', {
    method: 'POST',
    body: JSON.stringify({ amount_to_be_cleared: amount })
  });
}

export async function invalidateInvoice(client: QueryClient, id: number) {
  await Promise.all([
    client.invalidateQueries({ queryKey: [...invoiceKey, 'list'] }),
    client.invalidateQueries({ queryKey: [...invoiceKey, 'detail', id] }),
    invalidateBookingRecords(client)
  ]);
}
