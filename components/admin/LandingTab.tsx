'use client';

import { useState, useEffect } from 'react';
import { Loader2, Save, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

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

export default function LandingTab() {
  const [landingPage, setLandingPage] = useState<LandingPageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLandingPage();
  }, []);

  const fetchLandingPage = async () => {
    try {
      const response = await fetch('/api/landing');
      if (response.ok) {
        const data = await response.json();
        setLandingPage(data.landingPage);
      }
    } catch (error) {
      console.error('Error fetching landing page:', error);
      toast.error('Failed to load landing page');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!landingPage) return;

    setSaving(true);
    try {
      const response = await fetch('/api/landing', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(landingPage),
      });

      if (response.ok) {
        toast.success('Landing page updated successfully');
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update landing page');
      }
    } catch (error: any) {
      console.error('Error updating landing page:', error);
      toast.error(error.message || 'Failed to update landing page');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof LandingPageContent, value: any) => {
    if (!landingPage) return;
    setLandingPage({ ...landingPage, [field]: value });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!landingPage) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        Failed to load landing page settings
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Landing Page</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Customize the landing page content and enable/disable it
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* Enable/Disable Toggle */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {landingPage.isEnabled ? (
              <Eye className="w-5 h-5 text-primary" />
            ) : (
              <EyeOff className="w-5 h-5 text-muted-foreground" />
            )}
            <div>
              <Label htmlFor="isEnabled" className="text-base font-semibold cursor-pointer">
                Landing Page Status
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                {landingPage.isEnabled
                  ? 'Landing page is currently enabled and visible to visitors'
                  : 'Landing page is disabled. Visitors will be redirected to /studio'}
              </p>
            </div>
          </div>
          <Switch
            id="isEnabled"
            checked={landingPage.isEnabled}
            onCheckedChange={(checked) => handleChange('isEnabled', checked)}
          />
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Hero Section</h3>
        
        <div className="space-y-2">
          <Label htmlFor="heroTitle">Hero Title</Label>
          <Input
            id="heroTitle"
            value={landingPage.heroTitle}
            onChange={(e) => handleChange('heroTitle', e.target.value)}
            placeholder="Transform Your Music Ideas Into Professional Prompts"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="heroSubtitle">Hero Subtitle</Label>
          <Textarea
            id="heroSubtitle"
            value={landingPage.heroSubtitle}
            onChange={(e) => handleChange('heroSubtitle', e.target.value)}
            placeholder="Brief description of what the platform offers"
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="heroCTA">Hero CTA Button Text</Label>
          <Input
            id="heroCTA"
            value={landingPage.heroCTA}
            onChange={(e) => handleChange('heroCTA', e.target.value)}
            placeholder="Get Started Free"
          />
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Social Proof Stats</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="statsPrompts">Prompts Count</Label>
            <Input
              id="statsPrompts"
              value={landingPage.statsPrompts}
              onChange={(e) => handleChange('statsPrompts', e.target.value)}
              placeholder="10,000+"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="statsPromptsLabel">Prompts Label</Label>
            <Input
              id="statsPromptsLabel"
              value={landingPage.statsPromptsLabel}
              onChange={(e) => handleChange('statsPromptsLabel', e.target.value)}
              placeholder="Prompts Generated"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="statsUsers">Users Count</Label>
            <Input
              id="statsUsers"
              value={landingPage.statsUsers}
              onChange={(e) => handleChange('statsUsers', e.target.value)}
              placeholder="1,000+"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="statsUsersLabel">Users Label</Label>
            <Input
              id="statsUsersLabel"
              value={landingPage.statsUsersLabel}
              onChange={(e) => handleChange('statsUsersLabel', e.target.value)}
              placeholder="Happy Creators"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="statsRating">Rating</Label>
            <Input
              id="statsRating"
              value={landingPage.statsRating}
              onChange={(e) => handleChange('statsRating', e.target.value)}
              placeholder="4.9/5"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="statsRatingLabel">Rating Label</Label>
            <Input
              id="statsRatingLabel"
              value={landingPage.statsRatingLabel}
              onChange={(e) => handleChange('statsRatingLabel', e.target.value)}
              placeholder="User Rating"
            />
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Features Section</h3>
        
        {/* Feature 1 */}
        <div className="space-y-4 pb-6 border-b border-border">
          <h4 className="text-sm font-semibold text-foreground">Feature 1</h4>
          <div className="space-y-2">
            <Label htmlFor="feature1Title">Title</Label>
            <Input
              id="feature1Title"
              value={landingPage.feature1Title}
              onChange={(e) => handleChange('feature1Title', e.target.value)}
              placeholder="AI-Powered Generation"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="feature1Desc">Description</Label>
            <Textarea
              id="feature1Desc"
              value={landingPage.feature1Desc}
              onChange={(e) => handleChange('feature1Desc', e.target.value)}
              rows={2}
            />
          </div>
        </div>

        {/* Feature 2 */}
        <div className="space-y-4 pb-6 border-b border-border">
          <h4 className="text-sm font-semibold text-foreground">Feature 2</h4>
          <div className="space-y-2">
            <Label htmlFor="feature2Title">Title</Label>
            <Input
              id="feature2Title"
              value={landingPage.feature2Title}
              onChange={(e) => handleChange('feature2Title', e.target.value)}
              placeholder="Lyrics Generation"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="feature2Desc">Description</Label>
            <Textarea
              id="feature2Desc"
              value={landingPage.feature2Desc}
              onChange={(e) => handleChange('feature2Desc', e.target.value)}
              rows={2}
            />
          </div>
        </div>

        {/* Feature 3 */}
        <div className="space-y-4 pb-6 border-b border-border">
          <h4 className="text-sm font-semibold text-foreground">Feature 3</h4>
          <div className="space-y-2">
            <Label htmlFor="feature3Title">Title</Label>
            <Input
              id="feature3Title"
              value={landingPage.feature3Title}
              onChange={(e) => handleChange('feature3Title', e.target.value)}
              placeholder="Copyright Safe"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="feature3Desc">Description</Label>
            <Textarea
              id="feature3Desc"
              value={landingPage.feature3Desc}
              onChange={(e) => handleChange('feature3Desc', e.target.value)}
              rows={2}
            />
          </div>
        </div>

        {/* Feature 4 */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-foreground">Feature 4</h4>
          <div className="space-y-2">
            <Label htmlFor="feature4Title">Title</Label>
            <Input
              id="feature4Title"
              value={landingPage.feature4Title}
              onChange={(e) => handleChange('feature4Title', e.target.value)}
              placeholder="Community Sharing"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="feature4Desc">Description</Label>
            <Textarea
              id="feature4Desc"
              value={landingPage.feature4Desc}
              onChange={(e) => handleChange('feature4Desc', e.target.value)}
              rows={2}
            />
          </div>
        </div>
      </div>

      {/* Plans Section */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Plans Section</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Display subscription plans on the landing page
            </p>
          </div>
          <Switch
            checked={landingPage.showPlans}
            onCheckedChange={(checked) => handleChange('showPlans', checked)}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="plansTitle">Plans Section Title</Label>
          <Input
            id="plansTitle"
            value={landingPage.plansTitle}
            onChange={(e) => handleChange('plansTitle', e.target.value)}
            placeholder="Choose Your Plan"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="plansSubtitle">Plans Section Subtitle</Label>
          <Textarea
            id="plansSubtitle"
            value={landingPage.plansSubtitle}
            onChange={(e) => handleChange('plansSubtitle', e.target.value)}
            rows={2}
            placeholder="Select the perfect plan for your creative needs..."
          />
        </div>

        <div className="bg-muted/50 border border-border rounded p-4 text-sm text-muted-foreground">
          <p className="font-medium mb-1">Note:</p>
          <p>Plans are managed in the "Plans" tab. Only active plans will be displayed on the landing page.</p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Final CTA Section</h3>
        
        <div className="space-y-2">
          <Label htmlFor="ctaTitle">CTA Title</Label>
          <Input
            id="ctaTitle"
            value={landingPage.ctaTitle}
            onChange={(e) => handleChange('ctaTitle', e.target.value)}
            placeholder="Ready to Create Amazing Music?"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="ctaSubtitle">CTA Subtitle</Label>
          <Textarea
            id="ctaSubtitle"
            value={landingPage.ctaSubtitle}
            onChange={(e) => handleChange('ctaSubtitle', e.target.value)}
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="ctaButton">CTA Button Text</Label>
          <Input
            id="ctaButton"
            value={landingPage.ctaButton}
            onChange={(e) => handleChange('ctaButton', e.target.value)}
            placeholder="Start Creating Now"
          />
        </div>
      </div>

      {/* Save Button at Bottom */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
