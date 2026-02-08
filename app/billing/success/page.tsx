'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, ArrowRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

interface SessionDetails {
  customerEmail: string;
  planName: string;
  monthlyCoins: number;
  planPrice: number;
  status: string;
}

export default function BillingSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  
  const [loading, setLoading] = useState(true);
  const [sessionDetails, setSessionDetails] = useState<SessionDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError('No session ID found');
      setLoading(false);
      return;
    }

    // Fetch session details
    fetch(`/api/billing/session-details?session_id=${sessionId}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setSessionDetails(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch session details:', err);
        setError('Failed to load subscription details');
        setLoading(false);
      });
  }, [sessionId]);

  const handleGoToStudio = () => {
    router.push('/studio');
  };

  const handleGoToAccount = () => {
    router.push('/account');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-muted-foreground">Verifying your subscription...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !sessionDetails) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Error</CardTitle>
            <CardDescription>
              {error || 'Failed to load subscription details'}
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => router.push('/pricing')} className="w-full">
              Return to Pricing
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto bg-green-100 dark:bg-green-900/20 rounded-full p-3 w-16 h-16 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold">
              Welcome to Music Prompt Studio - Powered by AudioCopilot.app! 🎵
            </CardTitle>
            <CardDescription className="text-lg">
              Your subscription has been activated successfully
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <Separator />
          
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Subscription Details</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Plan</p>
                <p className="font-semibold">{sessionDetails.planName}</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Price</p>
                <p className="font-semibold">${sessionDetails.planPrice}/month</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Monthly Coins</p>
                <p className="font-semibold">{sessionDetails.monthlyCoins} coins</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-semibold truncate">{sessionDetails.customerEmail}</p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <h4 className="font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              What's Next?
            </h4>
            <ul className="space-y-1 text-sm text-muted-foreground ml-7">
              <li>• Your coins have been added to your account</li>
              <li>• Start generating professional music prompts right away</li>
              <li>• Access all premium features and themes</li>
              <li>• Coins refresh monthly on your billing date</li>
            </ul>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <p className="text-sm text-muted-foreground">
              <strong>Note:</strong> A confirmation email has been sent to <strong>{sessionDetails.customerEmail}</strong> with your subscription details.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex gap-3">
          <Button 
            onClick={handleGoToStudio} 
            className="flex-1"
            size="lg"
          >
            Start Creating
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button 
            onClick={handleGoToAccount} 
            variant="outline"
            className="flex-1"
            size="lg"
          >
            View Account
            <Home className="ml-2 h-5 w-5" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
