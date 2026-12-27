const photoBase = 'https://m360-trabill.s3.ap-south-1.amazonaws.com/farhan-ota-storage/';

export function adminPhotoUrl(photo?: string | null): string | undefined {
  if (!photo) return undefined;
  if (/^https?:\/\//i.test(photo)) return photo;
  return photoBase + photo.replace(/^\/+/, '');
}
