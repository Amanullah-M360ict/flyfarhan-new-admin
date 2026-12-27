import type { TB2BFlightBookingDetails } from '../api/types';
import { handleSessionExpired } from '@/lib/auth/browser-session';
import { isSessionExpired } from '@/lib/auth/session-expiry';

export async function downloadTicket(
  data: TB2BFlightBookingDetails,
  kind: 'gds' | 'agent',
  fare: 'with-fare' | 'without-fare'
) {
  if (!data.segment.length || !data.traveler.length)
    throw new Error('Flight and passenger information is required.');
  const response = await fetch(kind === 'gds' ? '/api/ticket' : '/api/agency-ticket', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId: data.booking_id, downloadOption: fare })
  });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    if (response.status === 401 && isSessionExpired(result)) handleSessionExpired(result);
    throw new Error(result?.message || 'Unable to download ticket PDF.');
  }
  const pdf = await response.blob();
  const passenger = data.traveler[0];
  const date = new Date(data.segment[0].departure_date).toLocaleDateString('en-US', {
    month: 'long',
    day: '2-digit'
  });
  const prefix =
    kind === 'gds'
      ? 'Travel Reservation'
      : (data.agency_name || 'Agency Ticket') + ' - ' + data.pnr_code;
  const filename =
    [prefix, date, 'for', passenger.reference, passenger.first_name, passenger.last_name]
      .filter(Boolean)
      .join(' ')
      .replace(/[<>:"/\\|?*]/g, '_') + '.pdf';
  const url = URL.createObjectURL(pdf);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
