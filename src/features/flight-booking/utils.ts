import { adminPhotoUrl } from '@/features/auth/utils/profile-photo';
export const imgHostLink = 'https://m360-trabill.s3.ap-south-1.amazonaws.com/farhan-ota-storage';
export function hostedImage(path: string) {
  return adminPhotoUrl(path.replace(/^\/+/, '')) || '/farhan-f.png';
}
export function formatNumber(value: number | string | undefined) {
  return value == null || !Number.isFinite(Number(value))
    ? '—'
    : new Intl.NumberFormat('en-US').format(Number(value));
}
export function formatFlightDate(value?: string) {
  return value?.split('T')[0] || '—';
}
export function formateFlightTime(value?: string) {
  return value?.slice(0, 5) || '—';
}
export function minutesToHoursMinutes(minutes: number) {
  return {
    time: Number.isFinite(minutes) ? Math.floor(minutes / 60) + 'h : ' + (minutes % 60) + 'm' : '—'
  };
}
