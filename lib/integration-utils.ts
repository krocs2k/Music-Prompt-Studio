import { prisma } from '@/lib/db';

// Utility functions for masking sensitive information

export function maskString(value: string, visibleChars: number = 4): string {
  if (!value || value.length <= visibleChars * 2) {
    return value;
  }
  const start = value.substring(0, visibleChars);
  const end = value.substring(value.length - visibleChars);
  const masked = '*'.repeat(Math.min(value.length - visibleChars * 2, 20));
  return `${start}${masked}${end}`;
}

export function truncateString(value: string, maxLength: number = 50): string {
  if (!value || value.length <= maxLength) {
    return value;
  }
  return value.substring(0, maxLength) + '...';
}

export function maskAndTruncate(value: string, visibleChars: number = 4, maxLength: number = 50): string {
  const masked = maskString(value, visibleChars);
  return truncateString(masked, maxLength);
}

// Validation helpers
export function isValidStripeKey(key: string): boolean {
  return key.startsWith('sk_') || key.startsWith('pk_') || key.startsWith('whsec_');
}

export function isValidGoogleClientId(clientId: string): boolean {
  return clientId.endsWith('.apps.googleusercontent.com');
}

export function isValidGoogleAnalyticsId(measurementId: string): boolean {
  return measurementId.startsWith('G-') && measurementId.length > 2;
}

export function isValidOpenAIKey(key: string): boolean {
  return key.startsWith('sk-') || key.startsWith('sk-proj-');
}

export function isValidGeminiKey(key: string): boolean {
  return key.startsWith('AIza') && key.length > 10;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔑 DATABASE-BACKED INTEGRATION SETTINGS RETRIEVAL
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Retrieve integration settings from database
 * @param key - Integration key (e.g., 'stripe', 'google_sso', 'google_analytics')
 * @returns Parsed settings object or null if not found
 */
export async function getIntegrationSettings(key: string): Promise<Record<string, any> | null> {
  try {
    const integration = await prisma.integrationSettings.findUnique({
      where: { key },
    });

    if (!integration || !integration.settings) {
      return null;
    }

    return JSON.parse(integration.settings);
  } catch (error) {
    console.error(`Failed to fetch integration settings for ${key}:`, error);
    return null;
  }
}

/**
 * Get Stripe credentials from database.
 * 
 * This function fetches fresh credentials on every call, ensuring that
 * any configuration changes made in the Admin Panel are immediately
 * reflected without requiring a server restart.
 * 
 * @returns Stripe credentials or throws error if not configured
 * @throws Error if Stripe is not configured or credentials are invalid
 */
export async function getStripeCredentials(): Promise<{
  secretKey: string;
  publishableKey: string;
  webhookSecret: string;
}> {
  const settings = await getIntegrationSettings('stripe');
  
  if (!settings) {
    throw new Error('Stripe integration is not configured in database. Please configure it in the Admin panel.');
  }

  const secretKey = settings.STRIPE_SECRET_KEY || settings.secretKey;
  const publishableKey = settings.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || settings.publishableKey;
  const webhookSecret = settings.STRIPE_WEBHOOK_SECRET || settings.webhookSecret;

  if (!secretKey || !isValidStripeKey(secretKey)) {
    throw new Error('Invalid or missing Stripe Secret Key. Please configure it in the Admin panel.');
  }

  if (!publishableKey || !isValidStripeKey(publishableKey)) {
    throw new Error('Invalid or missing Stripe Publishable Key. Please configure it in the Admin panel.');
  }

  if (!webhookSecret || !isValidStripeKey(webhookSecret)) {
    throw new Error('Invalid or missing Stripe Webhook Secret. Please configure it in the Admin panel.');
  }

  return {
    secretKey,
    publishableKey,
    webhookSecret,
  };
}

/**
 * Get Google SSO credentials from database
 * @returns Google SSO credentials or null if not configured
 */
export async function getGoogleSSOCredentials(): Promise<{
  clientId: string;
  clientSecret: string;
} | null> {
  const settings = await getIntegrationSettings('google_sso');
  
  if (!settings) {
    return null;
  }

  const clientId = settings.GOOGLE_CLIENT_ID || settings.clientId;
  const clientSecret = settings.GOOGLE_CLIENT_SECRET || settings.clientSecret;

  if (!clientId || !clientSecret) {
    return null;
  }

  return {
    clientId,
    clientSecret,
  };
}

/**
 * Get Google Analytics measurement ID from database
 * @returns Measurement ID or null if not configured
 */
export async function getGoogleAnalyticsMeasurementId(): Promise<string | null> {
  const settings = await getIntegrationSettings('google_analytics');
  
  if (!settings) {
    return null;
  }

  return settings.NEXT_PUBLIC_GA_MEASUREMENT_ID || settings.measurementId || null;
}

/**
 * Get LLM API configuration from database
 * @returns LLM configuration with provider and keys
 */
export async function getLLMConfig(): Promise<{
  provider: 'routellm' | 'openai' | 'gemini';
  openaiKey?: string;
  geminiKey?: string;
}> {
  const settings = await getIntegrationSettings('llm_api');
  
  // Default to RouteLLM if not configured
  if (!settings) {
    return { provider: 'routellm' };
  }

  const provider = settings.provider || 'routellm';
  const openaiKey = settings.openaiKey;
  const geminiKey = settings.geminiKey;

  // Validate keys if provider requires them
  if (provider === 'openai') {
    if (!openaiKey || !isValidOpenAIKey(openaiKey)) {
      throw new Error('Invalid or missing OpenAI API key. Please configure it in the Admin panel.');
    }
  }

  if (provider === 'gemini') {
    if (!geminiKey || !isValidGeminiKey(geminiKey)) {
      throw new Error('Invalid or missing Gemini API key. Please configure it in the Admin panel.');
    }
  }

  return {
    provider: provider as 'routellm' | 'openai' | 'gemini',
    openaiKey,
    geminiKey,
  };
}
