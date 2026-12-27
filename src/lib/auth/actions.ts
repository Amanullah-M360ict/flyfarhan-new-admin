'use server';
import { AuthError } from 'next-auth';
import {
  signIn,
  TwoFactorRequired,
  BackendSessionUnsupported,
  BackendSignInFailed,
  CaptchaVerificationFailed
} from '@/auth';

export async function authenticate(input: {
  email: string;
  password?: string;
  OTP?: string;
  captchaToken?: string;
}) {
  try {
    await signIn('credentials', { ...input, redirect: false });
    return {
      success: true,
      twoFaRequired: false,
      email: input.email,
      message: 'Signed in successfully.'
    };
  } catch (error) {
    if (error instanceof TwoFactorRequired)
      return {
        success: false,
        twoFaRequired: true,
        email: error.email,
        message: 'Enter the verification code sent to your email.'
      };
    if (error instanceof BackendSessionUnsupported)
      return {
        success: false,
        twoFaRequired: false,
        email: input.email,
        message: 'The sign-in service is not ready. Please contact support.'
      };
    if (error instanceof BackendSignInFailed || error instanceof CaptchaVerificationFailed)
      return {
        success: false,
        twoFaRequired: false,
        email: input.email,
        message: error.backendMessage
      };
    if (error instanceof AuthError)
      return {
        success: false,
        twoFaRequired: false,
        email: input.email,
        message: 'Unable to sign in. Check your credentials or verification code.'
      };
    throw error;
  }
}
