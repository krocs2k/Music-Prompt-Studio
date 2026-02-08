/**
 * Next.js Instrumentation Hook
 * This file runs before the app starts and is used to initialize critical services
 * Reference: https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 */

export async function register() {
  // Only run on server-side
  if (typeof window === 'undefined') {
    // Env sync temporarily disabled to fix server startup issues
    // Integration credentials are already in .env file
    console.log('⚠️  Env sync disabled - using .env file values');
    
    // Set NEXTAUTH_URL explicitly for OAuth to work properly
    if (!process.env.NEXTAUTH_URL) {
      if (process.env.NODE_ENV === 'production') {
        process.env.NEXTAUTH_URL = 'https://musicpromptstudio.audiocopilot.app';
        console.log('✓ NEXTAUTH_URL set for production: https://musicpromptstudio.audiocopilot.app');
      } else {
        // Development environment
        process.env.NEXTAUTH_URL = 'http://localhost:3000';
        console.log('✓ NEXTAUTH_URL set for development: http://localhost:3000');
      }
    }
  }
}
