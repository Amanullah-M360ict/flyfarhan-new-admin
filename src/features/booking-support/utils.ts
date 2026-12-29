const storage = 'https://m360-trabill.s3.ap-south-1.amazonaws.com/farhan-ota-storage/';
export function attachmentUrl(file: string) {
  if (!file.trim() || (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(file) && !/^https?:\/\//i.test(file)))
    return null;
  try {
    const url = new URL(file.replace(/^\/+/, '').replace(/^\.\//, ''), storage);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
export function supportDate(value?: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return '-';
  return new Date(value).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}
export function isClosed(status: string) {
  return status.trim().toLowerCase() === 'closed';
}
export function ticketFields(ticket: Record<string, unknown>) {
  return Object.entries(ticket).filter((entry): entry is [string, string | number | boolean] =>
    ['string', 'number', 'boolean'].includes(typeof entry[1])
  );
}

export function attachmentName(url: string) {
  const name = url.split('/').pop()?.split('?')[0] || 'Open attachment';
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}
