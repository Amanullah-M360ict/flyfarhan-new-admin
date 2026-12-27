import type { DefaultSession } from 'next-auth';
import type { AdminProfile } from '@/features/auth/api/types';

declare module 'next-auth' {
  interface Session {
    user: DefaultSession['user'];
    backendToken: string;
    accessTokenExpires: number;
    profile?: AdminProfile;
    forceRefresh?: boolean;
    refreshErrorStatus?: number;
  }
  interface User {
    backendToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    refreshErrorStatus?: number;
  }
}
declare module 'next-auth/jwt' {
  interface JWT {
    backendToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    refreshErrorStatus?: number;
  }
}
