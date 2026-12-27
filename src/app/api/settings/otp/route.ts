import { getOtpSettingsResponse } from '@/features/settings/api/data';

export async function GET() {
  try {
    return await getOtpSettingsResponse();
  } catch {
    return Response.json(
      { success: false, message: 'Unable to load OTP settings' },
      { status: 503 }
    );
  }
}
