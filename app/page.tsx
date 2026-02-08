'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Music, Shield, Users, ArrowRight, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LandingPageContent {
  id: string;
  isEnabled: boolean;
  heroTitle: string;
  heroSubtitle: string;
  heroCTA: string;
  feature1Title: string;
  feature1Desc: string;
  feature2Title: string;
  feature2Desc: string;
  feature3Title: string;
  feature3Desc: string;
  feature4Title: string;
  feature4Desc: string;
  statsPrompts: string;
  statsPromptsLabel: string;
  statsUsers: string;
  statsUsersLabel: string;
  statsRating: string;
  statsRatingLabel: string;
  showPlans: boolean;
  plansTitle: string;
  plansSubtitle: string;
  ctaTitle: string;
  ctaSubtitle: string;
  ctaButton: string;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  monthlyCoins: number;
  stripePriceId: string;
  features: string[];
  isPopular?: boolean;
}

export default function HomePage() {
  const router = useRouter();
  const [landingPage, setLandingPage] = useState<LandingPageContent | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLandingPage();
    fetchPlans();
  }, []);

  const fetchLandingPage = async () => {
    try {
      const response = await fetch('/api/landing');
      if (response.ok) {
        const data = await response.json();
        if (!data.landingPage.isEnabled) {
          // If landing page is disabled, redirect to studio
          router.push('/studio');
        } else {
          setLandingPage(data.landingPage);
        }
      } else {
        // If API fails, redirect to studio
        router.push('/studio');
      }
    } catch (error) {
      console.error('Error fetching landing page:', error);
      router.push('/studio');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/billing/plans');
      if (response.ok) {
        const data = await response.json();
        setPlans(data.plans || []);
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!landingPage) {
    return null;
  }

  const features = [
    {
      icon: Sparkles,
      title: landingPage.feature1Title,
      description: landingPage.feature1Desc,
    },
    {
      icon: Music,
      title: landingPage.feature2Title,
      description: landingPage.feature2Desc,
    },
    {
      icon: Shield,
      title: landingPage.feature3Title,
      description: landingPage.feature3Desc,
    },
    {
      icon: Users,
      title: landingPage.feature4Title,
      description: landingPage.feature4Desc,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Music Prompt Studio</h1>
              <p className="text-xs text-muted-foreground">Powered by AudioCopilot.app</p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="outline" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            {landingPage.heroTitle}
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            {landingPage.heroSubtitle}
          </p>
          <Link href="/login">
            <Button size="lg" className="text-lg px-8 py-6">
              {landingPage.heroCTA}
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 px-6 border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {landingPage.statsPrompts}
              </div>
              <div className="text-sm text-muted-foreground">
                {landingPage.statsPromptsLabel}
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {landingPage.statsUsers}
              </div>
              <div className="text-sm text-muted-foreground">
                {landingPage.statsUsersLabel}
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {landingPage.statsRating}
              </div>
              <div className="text-sm text-muted-foreground">
                {landingPage.statsRatingLabel}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Create
            </h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful features designed for musicians, producers, and content creators
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-xl font-semibold text-foreground mb-2">
                  {feature.title}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plans Section */}
      {landingPage.showPlans && plans.length > 0 && (
        <section className="py-20 px-6 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {landingPage.plansTitle}
              </h3>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                {landingPage.plansSubtitle}
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`bg-card border-2 rounded-lg p-8 relative ${
                    plan.isPopular
                      ? 'border-primary shadow-lg scale-105'
                      : 'border-border hover:border-primary/50'
                  } transition-all`}
                >
                  {plan.isPopular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <h4 className="text-2xl font-bold text-foreground mb-2">
                      {plan.name}
                    </h4>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold text-foreground">
                        ${plan.price}
                      </span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {plan.monthlyCoins.toLocaleString()} coins per month
                    </p>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link href="/login" className="block">
                    <Button
                      className="w-full"
                      variant={plan.isPopular ? 'default' : 'outline'}
                    >
                      Get Started
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 px-6 bg-primary/5 border-y border-border">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {landingPage.ctaTitle}
          </h3>
          <p className="text-lg text-muted-foreground mb-8">
            {landingPage.ctaSubtitle}
          </p>
          <Link href="/login">
            <Button size="lg" className="text-lg px-8 py-6">
              {landingPage.ctaButton}
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p className="mb-2">© 2026 Music Prompt Studio - Powered by AudioCopilot.app</p>
          <div className="flex items-center justify-center gap-6">
            <Link href="/login" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Link href="/login" className="hover:text-foreground transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
