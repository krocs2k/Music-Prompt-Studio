/**
 * PWA Utility Functions
 * Handles service worker registration and PWA installation
 */

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

/**
 * Register service worker for PWA functionality
 */
export async function registerServiceWorker(): Promise<void> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    console.log('Service Worker not supported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
    });

    console.log('Service Worker registered:', registration);

    // Handle updates
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New service worker available
            console.log('New service worker available');
            // Optionally notify user about update
          }
        });
      }
    });
  } catch (error) {
    console.error('Service Worker registration failed:', error);
  }
}

/**
 * Check if app is running as PWA
 */
export function isPWA(): boolean {
  if (typeof window === 'undefined') return false;
  
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://')
  );
}

/**
 * Check if app can be installed
 */
export function canInstallPWA(): boolean {
  if (typeof window === 'undefined') return false;
  return !isPWA();
}

/**
 * Get device type based on screen size
 */
export function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  
  const width = window.innerWidth;
  
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

/**
 * Check if device supports touch
 */
export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    (navigator as any).msMaxTouchPoints > 0
  );
}

/**
 * Get platform information
 */
export function getPlatformInfo(): {
  os: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown';
  browser: 'chrome' | 'safari' | 'firefox' | 'edge' | 'unknown';
} {
  if (typeof window === 'undefined') {
    return { os: 'unknown', browser: 'unknown' };
  }

  const ua = navigator.userAgent.toLowerCase();
  
  let os: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown' = 'unknown';
  if (/iphone|ipad|ipod/.test(ua)) os = 'ios';
  else if (/android/.test(ua)) os = 'android';
  else if (/win/.test(ua)) os = 'windows';
  else if (/mac/.test(ua)) os = 'macos';
  else if (/linux/.test(ua)) os = 'linux';
  
  let browser: 'chrome' | 'safari' | 'firefox' | 'edge' | 'unknown' = 'unknown';
  if (/edg/.test(ua)) browser = 'edge';
  else if (/chrome/.test(ua)) browser = 'chrome';
  else if (/safari/.test(ua)) browser = 'safari';
  else if (/firefox/.test(ua)) browser = 'firefox';
  
  return { os, browser };
}
