export const SESSION_EXPIRED = 'SESSION_EXPIRED' as const;

export function isSessionExpired(value: unknown): value is { code: typeof SESSION_EXPIRED } {
  return (
    typeof value === 'object' && value !== null && 'code' in value && value.code === SESSION_EXPIRED
  );
}

export function sessionExpiredResponse() {
  return Response.json(
    {
      success: false,
      code: SESSION_EXPIRED,
      message: 'Your session has ended. Please sign in again.'
    },
    { status: 401, headers: { 'Cache-Control': 'no-store' } }
  );
}
