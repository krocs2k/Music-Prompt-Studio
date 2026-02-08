import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * Debug endpoint to check NextAuth configuration
 * REMOVE THIS IN PRODUCTION
 */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  
  const url = new URL(request.url);
  const baseUrl = `${url.protocol}//${url.host}`;
  const callbackUrl = `${baseUrl}/api/auth/callback/google`;
  
  return NextResponse.json({
    baseUrl,
    callbackUrl,
    googleClientId: process.env.GOOGLE_CLIENT_ID?.substring(0, 20) + '...',
    googleClientSecretSet: !!process.env.GOOGLE_CLIENT_SECRET,
    nextauthSecretSet: !!process.env.NEXTAUTH_SECRET,
    nextauthUrl: process.env.NEXTAUTH_URL || 'not set (using auto-detection)',
    nodeEnv: process.env.NODE_ENV,
    hasSession: !!session,
  });
}
