import { sessionExpiredResponse } from '@/lib/auth/session-expiry';
import { auth } from '@/auth';
import { updatePersonalInfo } from '@/features/settings/api/data';
import {
  MAX_PROFILE_PHOTO_BYTES,
  PROFILE_PHOTO_TYPES,
  personalInfoSchema
} from '@/features/settings/api/types';
import { getAdminProfileResponse } from '@/features/auth/api/data';

export async function GET() {
  try {
    const response = await getAdminProfileResponse();
    return Response.json(await response.json(), {
      status: response.status,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Unable to load profile. Please retry.' },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.backendToken) return sessionExpiredResponse();
  try {
    const form = await request.formData();
    const fields = personalInfoSchema.safeParse({
      first_name: form.get('first_name'),
      last_name: form.get('last_name')
    });
    if (!fields.success)
      return Response.json(
        { success: false, message: fields.error.issues[0]?.message },
        { status: 400 }
      );

    const photo = form.get('photo');
    if (
      photo !== null &&
      (!(photo instanceof File) ||
        !PROFILE_PHOTO_TYPES.includes(photo.type) ||
        photo.size === 0 ||
        photo.size > MAX_PROFILE_PHOTO_BYTES)
    ) {
      return Response.json(
        { success: false, message: 'Choose a JPG, PNG, WebP or GIF image up to 2 MB' },
        { status: 400 }
      );
    }
    const body = new FormData();
    body.append('first_name', fields.data.first_name);
    body.append('last_name', fields.data.last_name);
    if (photo instanceof File) body.append('photo', photo);
    return await updatePersonalInfo(body);
  } catch {
    return Response.json(
      { success: false, message: 'Unable to update profile. Please retry.' },
      { status: 503 }
    );
  }
}
