import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Syncs integration settings from database to .env file on startup
 * This ensures Stripe and other integration credentials are always up-to-date
 * even after redeploy or when .env file is missing/incomplete
 */
export async function syncEnvFromDatabase() {
  // Skip only during build phase to avoid database calls during compilation
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    console.log('⏭️  Skipping env sync during build phase');
    return;
  }

  try {
    console.log('🔄 Syncing environment variables from database...');
    const prisma = new PrismaClient();
    const envPath = path.join(process.cwd(), '.env');
    
    // Read current .env file
    let envContent = '';
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf-8');
    }

    // Parse current .env into a map, preserving comments and blank lines
    const envLines: string[] = [];
    const envMap = new Map<string, string>();
    
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        // Keep comments and blank lines
        envLines.push(line);
      } else {
        const [key, ...valueParts] = trimmed.split('=');
        if (key) {
          envMap.set(key.trim(), valueParts.join('=').trim());
        }
      }
    });

    // Fetch integration settings from database
    const integrations = await prisma.integrationSettings.findMany();
    let updated = false;

    for (const integration of integrations) {
      const settings = JSON.parse(integration.settings);
      
      // STRIPE: ALWAYS sync from database if values exist
      if (integration.key === 'stripe') {
        if (settings.secretKey) {
          const currentValue = envMap.get('STRIPE_SECRET_KEY');
          const dbValue = settings.secretKey;
          
          // 🔥 ALWAYS update process.env with database value (even if .env is correct)
          process.env.STRIPE_SECRET_KEY = dbValue;
          
          // Update .env file if missing, placeholder, or different from database
          if (!currentValue || 
              currentValue.includes('your-stripe') || 
              currentValue.includes('sk_test_') === false && currentValue.includes('sk_live_') === false ||
              currentValue !== dbValue) {
            envMap.set('STRIPE_SECRET_KEY', dbValue);
            updated = true;
            console.log('  ✓ Updated STRIPE_SECRET_KEY from database');
          } else {
            console.log('  ✓ STRIPE_SECRET_KEY already up-to-date');
          }
        }
        
        if (settings.publishableKey) {
          const currentValue = envMap.get('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY');
          const dbValue = settings.publishableKey;
          
          // 🔥 ALWAYS update process.env with database value (even if .env is correct)
          process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = dbValue;
          
          // Update .env file if missing, placeholder, or different from database
          if (!currentValue || 
              currentValue.includes('your-stripe') ||
              currentValue.includes('pk_test_') === false && currentValue.includes('pk_live_') === false ||
              currentValue !== dbValue) {
            envMap.set('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', dbValue);
            updated = true;
            console.log('  ✓ Updated NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY from database');
          } else {
            console.log('  ✓ NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY already up-to-date');
          }
        }
        
        if (settings.webhookSecret) {
          const currentValue = envMap.get('STRIPE_WEBHOOK_SECRET');
          const dbValue = settings.webhookSecret;
          
          // 🔥 ALWAYS update process.env with database value (even if .env is correct)
          process.env.STRIPE_WEBHOOK_SECRET = dbValue;
          
          // Update .env file if missing, placeholder, or different from database
          if (!currentValue || 
              currentValue.includes('your-stripe') ||
              currentValue.includes('whsec_') === false ||
              currentValue !== dbValue) {
            envMap.set('STRIPE_WEBHOOK_SECRET', dbValue);
            updated = true;
            console.log('  ✓ Updated STRIPE_WEBHOOK_SECRET from database');
          } else {
            console.log('  ✓ STRIPE_WEBHOOK_SECRET already up-to-date');
          }
        }
      }

      // GOOGLE SSO: ALWAYS sync from database if values exist
      if (integration.key === 'google_sso') {
        if (settings.clientId) {
          const currentValue = envMap.get('GOOGLE_CLIENT_ID');
          const dbValue = settings.clientId;
          
          // 🔥 ALWAYS update process.env with database value (even if .env is correct)
          process.env.GOOGLE_CLIENT_ID = dbValue;
          
          // Update .env file if different or placeholder
          if (!currentValue || 
              currentValue.includes('your-google') ||
              currentValue.includes('client-id-here') ||
              currentValue !== dbValue) {
            envMap.set('GOOGLE_CLIENT_ID', dbValue);
            updated = true;
            console.log('  ✓ Updated GOOGLE_CLIENT_ID from database');
          } else {
            console.log('  ✓ GOOGLE_CLIENT_ID already up-to-date');
          }
        }
        
        if (settings.clientSecret) {
          const currentValue = envMap.get('GOOGLE_CLIENT_SECRET');
          const dbValue = settings.clientSecret;
          
          // 🔥 ALWAYS update process.env with database value (even if .env is correct)
          process.env.GOOGLE_CLIENT_SECRET = dbValue;
          
          // Update .env file if different or placeholder
          if (!currentValue || 
              currentValue.includes('your-google') ||
              currentValue.includes('client-secret-here') ||
              currentValue !== dbValue) {
            envMap.set('GOOGLE_CLIENT_SECRET', dbValue);
            updated = true;
            console.log('  ✓ Updated GOOGLE_CLIENT_SECRET from database');
          } else {
            console.log('  ✓ GOOGLE_CLIENT_SECRET already up-to-date');
          }
        }
      }

      // GOOGLE ANALYTICS: ALWAYS sync from database if values exist
      if (integration.key === 'google_analytics') {
        if (settings.measurementId) {
          const currentValue = envMap.get('NEXT_PUBLIC_GA_MEASUREMENT_ID');
          const dbValue = settings.measurementId;
          
          // 🔥 ALWAYS update process.env with database value (even if .env is correct)
          process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = dbValue;
          
          // Update .env file if missing, placeholder, or different from database
          if (!currentValue || 
              currentValue.includes('G-XXXXXXXXXX') ||
              currentValue !== dbValue) {
            envMap.set('NEXT_PUBLIC_GA_MEASUREMENT_ID', dbValue);
            updated = true;
            console.log('  ✓ Updated NEXT_PUBLIC_GA_MEASUREMENT_ID from database');
          } else {
            console.log('  ✓ NEXT_PUBLIC_GA_MEASUREMENT_ID already up-to-date');
          }
        }
      }
    }

    // Write back to .env if updated
    if (updated) {
      const newEnvContent = Array.from(envMap.entries())
        .map(([key, value]) => `${key}=${value}`)
        .join('\n');
      fs.writeFileSync(envPath, newEnvContent + '\n');
      console.log('✅ Environment variables synced successfully from database');
    } else {
      console.log('✓ Environment variables are already up-to-date');
    }

    await prisma.$disconnect();
  } catch (error) {
    // Log error but don't crash the app if sync fails
    console.error('❌ Failed to sync env from database:', error);
    console.log('   App will continue with existing .env values');
  }
}

/**
 * Initialize environment sync on app startup
 * Call this in instrumentation.ts or at the top of your server
 */
export async function initializeEnvSync() {
  // Only run on server-side
  if (typeof window === 'undefined') {
    await syncEnvFromDatabase();
  }
}
