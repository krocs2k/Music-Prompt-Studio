import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { maskAndTruncate, isValidStripeKey, isValidGoogleClientId, isValidGoogleAnalyticsId, isValidOpenAIKey, isValidGeminiKey } from '@/lib/integration-utils';
import * as fs from 'fs';
import * as path from 'path';

export const dynamic = 'force-dynamic';

// GET - Fetch specific integration settings (masked)
export async function GET(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const integration = await prisma.integrationSettings.findUnique({
      where: { key: params.key },
    });

    if (!integration) {
      return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
    }

    // Return unmasked settings for editing (admin only)
    const settings = JSON.parse(integration.settings);

    // Get integration info (callback URLs, webhook URLs, etc.)
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    let integrationInfo: Record<string, any> = {};

    if (params.key === 'stripe') {
      integrationInfo = {
        webhookUrl: `${baseUrl}/api/billing/webhook`,
        webhookEvents: [
          'checkout.session.completed',
          'customer.subscription.created',
          'customer.subscription.updated',
          'customer.subscription.deleted',
          'invoice.payment_succeeded',
          'invoice.payment_failed',
        ],
      };
    } else if (params.key === 'google_sso') {
      integrationInfo = {
        callbackUrl: `${baseUrl}/api/auth/callback/google`,
        authorizedJavaScriptOrigins: [baseUrl],
      };
    } else if (params.key === 'google_analytics') {
      integrationInfo = {
        propertyType: 'GA4',
        dataStreamType: 'Web',
      };
    } else if (params.key === 'llm_api') {
      integrationInfo = {
        providers: ['routellm', 'openai', 'gemini'],
        models: {
          routellm: ['gpt-5-mini', 'gemini-3-flash-preview'],
          openai: ['gpt-4o-mini'],
          gemini: ['gemini-2.0-flash-exp'],
        },
      };
    }

    return NextResponse.json({
      integration: {
        id: integration.id,
        key: integration.key,
        settings, // Return unmasked values for admin editing
        updatedBy: integration.updatedBy,
        createdAt: integration.createdAt,
        updatedAt: integration.updatedAt,
      },
      info: integrationInfo,
    });
  } catch (error) {
    console.error('Failed to fetch integration:', error);
    return NextResponse.json(
      { error: 'Failed to fetch integration' },
      { status: 500 }
    );
  }
}

// PUT - Update integration settings
export async function PUT(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { settings } = body;

    if (!settings || typeof settings !== 'object') {
      return NextResponse.json({ error: 'Invalid settings' }, { status: 400 });
    }

    // Validate based on integration type
    if (params.key === 'stripe') {
      if (settings.secretKey && !isValidStripeKey(settings.secretKey)) {
        return NextResponse.json({ error: 'Invalid Stripe secret key format' }, { status: 400 });
      }
      if (settings.publishableKey && !isValidStripeKey(settings.publishableKey)) {
        return NextResponse.json({ error: 'Invalid Stripe publishable key format' }, { status: 400 });
      }
      if (settings.webhookSecret && !isValidStripeKey(settings.webhookSecret)) {
        return NextResponse.json({ error: 'Invalid Stripe webhook secret format' }, { status: 400 });
      }
    } else if (params.key === 'google_sso') {
      if (settings.clientId && !isValidGoogleClientId(settings.clientId)) {
        return NextResponse.json({ error: 'Invalid Google Client ID format' }, { status: 400 });
      }
    } else if (params.key === 'google_analytics') {
      if (settings.measurementId && !isValidGoogleAnalyticsId(settings.measurementId)) {
        return NextResponse.json({ error: 'Invalid Google Analytics Measurement ID format' }, { status: 400 });
      }
    } else if (params.key === 'llm_api') {
      // Validate provider
      if (!settings.provider || !['routellm', 'openai', 'gemini'].includes(settings.provider)) {
        return NextResponse.json({ error: 'Invalid provider. Must be routellm, openai, or gemini.' }, { status: 400 });
      }
      
      // Validate OpenAI key if provider is openai
      if (settings.provider === 'openai') {
        if (!settings.openaiKey || !isValidOpenAIKey(settings.openaiKey)) {
          return NextResponse.json({ error: 'Invalid or missing OpenAI API key format' }, { status: 400 });
        }
      }
      
      // Validate Gemini key if provider is gemini
      if (settings.provider === 'gemini') {
        if (!settings.geminiKey || !isValidGeminiKey(settings.geminiKey)) {
          return NextResponse.json({ error: 'Invalid or missing Gemini API key format' }, { status: 400 });
        }
      }
    }

    // Fetch existing settings before upsert (for mode switch detection)
    const existingIntegration = await prisma.integrationSettings.findUnique({
      where: { key: params.key },
    });

    // Upsert integration settings
    // IMPORTANT: Settings are stored UNMASKED in the database
    // This allows automatic sync to .env file on app startup via instrumentation.ts
    const integration = await prisma.integrationSettings.upsert({
      where: { key: params.key },
      create: {
        key: params.key,
        settings: JSON.stringify(settings), // Stored unmasked for env sync
        updatedBy: (session.user as any).id,
      },
      update: {
        settings: JSON.stringify(settings), // Stored unmasked for env sync
        updatedBy: (session.user as any).id,
      },
    });

    // Update .env file
    try {
      const envPath = path.join(process.cwd(), '.env');
      let envContent = '';
      if (fs.existsSync(envPath)) {
        envContent = fs.readFileSync(envPath, 'utf-8');
      }

      const envMap = new Map<string, string>();
      envContent.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const [key, ...valueParts] = trimmed.split('=');
          if (key) {
            envMap.set(key.trim(), valueParts.join('=').trim());
          }
        }
      });

      // Update environment variables based on integration type
      if (params.key === 'stripe') {
        if (settings.secretKey) envMap.set('STRIPE_SECRET_KEY', settings.secretKey);
        if (settings.publishableKey) envMap.set('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', settings.publishableKey);
        if (settings.webhookSecret) envMap.set('STRIPE_WEBHOOK_SECRET', settings.webhookSecret);
      } else if (params.key === 'google_sso') {
        if (settings.clientId) envMap.set('GOOGLE_CLIENT_ID', settings.clientId);
        if (settings.clientSecret) envMap.set('GOOGLE_CLIENT_SECRET', settings.clientSecret);
      } else if (params.key === 'google_analytics') {
        if (settings.measurementId) envMap.set('NEXT_PUBLIC_GA_MEASUREMENT_ID', settings.measurementId);
      }

      const newEnvContent = Array.from(envMap.entries())
        .map(([key, value]) => `${key}=${value}`)
        .join('\n');
      fs.writeFileSync(envPath, newEnvContent + '\n');
    } catch (error) {
      console.error('Failed to update .env file:', error);
    }

    // Mask for response
    const maskedSettings: Record<string, any> = {};
    Object.keys(settings).forEach(key => {
      if (typeof settings[key] === 'string' && settings[key]) {
        maskedSettings[key] = maskAndTruncate(settings[key], 4, 50);
      } else {
        maskedSettings[key] = settings[key];
      }
    });

    // Determine appropriate success message based on integration type
    let message = 'Integration settings updated successfully.';
    
    // Stripe changes are reflected immediately (no restart needed)
    if (params.key === 'stripe') {
      // Check if we're potentially switching between test and live modes
      const oldSettings = existingIntegration ? JSON.parse(existingIntegration.settings) : {};
      const oldSecretKey = oldSettings.STRIPE_SECRET_KEY || oldSettings.secretKey || '';
      const newSecretKey = settings.secretKey || '';
      
      const oldIsTest = oldSecretKey.startsWith('sk_test_');
      const newIsTest = newSecretKey.startsWith('sk_test_');
      
      if (oldSecretKey && newSecretKey && oldIsTest !== newIsTest) {
        // Mode switch detected
        const switchDirection = newIsTest ? 'live → test' : 'test → live';
        message = `Stripe settings updated successfully (switched ${switchDirection}). Changes take effect immediately. Note: Existing customer IDs will be automatically invalidated and recreated on next checkout.`;
      } else {
        message = 'Stripe settings updated successfully. Changes will take effect immediately on the next API call.';
      }
    } 
    // Google SSO and Analytics require restart for NextAuth/Analytics initialization
    else if (params.key === 'google_sso' || params.key === 'google_analytics') {
      message = 'Integration settings updated successfully. Restart the application to apply changes.';
    }
    // LLM API changes are reflected immediately (fetched from DB on each request)
    else if (params.key === 'llm_api') {
      message = 'LLM API settings updated successfully. Changes will take effect immediately on the next generation.';
    }

    return NextResponse.json({
      integration: {
        id: integration.id,
        key: integration.key,
        settings: maskedSettings,
        updatedBy: integration.updatedBy,
        createdAt: integration.createdAt,
        updatedAt: integration.updatedAt,
      },
      message,
    });
  } catch (error) {
    console.error('Failed to update integration:', error);
    return NextResponse.json(
      { error: 'Failed to update integration' },
      { status: 500 }
    );
  }
}

// DELETE - Remove integration settings
export async function DELETE(
  request: NextRequest,
  { params }: { params: { key: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await prisma.integrationSettings.delete({
      where: { key: params.key },
    });

    return NextResponse.json({ message: 'Integration settings deleted successfully' });
  } catch (error) {
    console.error('Failed to delete integration:', error);
    return NextResponse.json(
      { error: 'Failed to delete integration' },
      { status: 500 }
    );
  }
}
