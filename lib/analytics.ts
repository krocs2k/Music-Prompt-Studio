import { sendGAEvent } from '@next/third-parties/google';

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';

// Check if analytics should be enabled
export const isAnalyticsEnabled = (): boolean => {
  return Boolean(
    process.env.NODE_ENV === 'production' &&
    GA_MEASUREMENT_ID &&
    GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX' &&
    typeof window !== 'undefined'
  );
};

// Track custom events
export const trackEvent = (eventName: string, eventParams?: Record<string, any>) => {
  if (isAnalyticsEnabled()) {
    sendGAEvent({
      event: eventName,
      ...eventParams,
    });
  }
};

// Track page views (for custom navigation)
export const trackPageView = (url: string) => {
  if (isAnalyticsEnabled()) {
    sendGAEvent({
      event: 'page_view',
      page_path: url,
    });
  }
};

// Track prompt generation
export const trackPromptGeneration = (genre: string, mode: string) => {
  trackEvent('generate_prompt', {
    event_category: 'engagement',
    event_label: `${genre} - ${mode}`,
  });
};

// Track user actions
export const trackUserAction = (action: string, label?: string) => {
  trackEvent(action, {
    event_category: 'user_action',
    event_label: label,
  });
};

// Report Web Vitals
export const reportWebVitals = (metric: any) => {
  if (isAnalyticsEnabled()) {
    const { name, value, id } = metric;
    sendGAEvent({
      event: name,
      value: Math.round(name === 'CLS' ? value * 1000 : value),
      event_category: 'Web Vitals',
      event_label: id,
      non_interaction: true,
    });
  }
};
