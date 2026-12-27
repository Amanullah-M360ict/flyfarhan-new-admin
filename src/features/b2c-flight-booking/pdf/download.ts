import { handleSessionExpired } from '@/lib/auth/browser-session';
import { isSessionExpired } from '@/lib/auth/session-expiry';
export async function downloadB2cTicket(
  id: number,
  kind: 'gds' | 'agent',
  fare: 'with-fare' | 'without-fare'
) {
  const response = await fetch(
    '/api/b2c-flight-booking/' + (kind === 'gds' ? 'ticket' : 'customer-ticket'),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId: id, downloadOption: fare })
    }
  );
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    if (response.status === 401 && isSessionExpired(result)) handleSessionExpired(result);
    throw new Error(result?.message || 'Unable to download ticket');
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'B2C-' + id + '-' + kind + '-' + fare + '.pdf';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
