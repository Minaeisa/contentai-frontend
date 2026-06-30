'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Zap, Check, Crown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import axios from 'axios';
import api from '@/lib/axios';

const freeFeatures = [
  '5 generations per day',
  '10 content templates',
  'Content history (last 30 days)',
  'Favorites',
  'Export to clipboard',
];

const proFeatures = [
  'Unlimited generations',
  '10 content templates',
  'Full content history',
  'Unlimited favorites',
  'Export to clipboard',
  'Priority support',
];

export default function BillingPage() {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/stripe/checkout');
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err: unknown) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message || 'Failed to open checkout' : 'Failed to open checkout');
    } finally {
      setLoading(false);
    }
  };

  const isPro = user?.plan === 'pro';

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Billing & Subscription</h1>
        <p className="text-muted-foreground mt-1">Manage your plan and usage</p>
      </div>

      {/* Current Plan Status */}
      <div className="bg-card border border-border/50 rounded-2xl p-6 mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
              isPro ? 'bg-yellow-500/10' : 'bg-secondary'
            )}>
              {isPro ? <Crown className="w-6 h-6 text-yellow-400" /> : <Zap className="w-6 h-6 text-muted-foreground" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-lg">Current Plan</span>
                <Badge
                  className={cn(
                    isPro
                      ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      : 'bg-secondary text-muted-foreground border-border'
                  )}
                  variant="outline"
                >
                  {isPro ? '⚡ Pro' : 'Free'}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                {isPro
                  ? 'You have unlimited content generation.'
                  : `${Math.max(0, 5 - (user?.generationsToday || 0))} of 5 daily generations remaining.`}
              </p>
            </div>
          </div>
          {!isPro && (
            <Button onClick={handleUpgrade} disabled={loading} className="gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              Upgrade to Pro
            </Button>
          )}
          {isPro && (
            <div className="text-sm text-muted-foreground">
              Active subscription
            </div>
          )}
        </div>
      </div>

      {/* Plans Comparison */}
      <h2 className="font-semibold text-lg mb-4">Plans</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Free */}
        <div className={cn(
          'rounded-2xl border p-6 transition-all',
          !isPro ? 'border-primary/30 bg-primary/5' : 'border-border/50 bg-card'
        )}>
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-lg">Free</span>
            {!isPro && <Badge variant="outline" className="text-xs border-primary/30 text-primary">Current</Badge>}
          </div>
          <div className="text-3xl font-bold mb-1">$0</div>
          <div className="text-sm text-muted-foreground mb-5">Forever free</div>
          <Separator className="mb-5" />
          <ul className="space-y-3">
            {freeFeatures.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Pro */}
        <div className={cn(
          'rounded-2xl border p-6 transition-all relative overflow-hidden',
          isPro ? 'border-yellow-500/40 bg-yellow-500/5' : 'border-border/50 bg-card'
        )}>
          {isPro && (
            <div className="absolute top-0 right-0 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-bl-xl">
              ACTIVE
            </div>
          )}
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-lg">Pro</span>
            {!isPro && <Badge className="bg-primary/10 text-primary border-primary/20" variant="outline">Popular</Badge>}
          </div>
          <div className="text-3xl font-bold mb-1">
            $19<span className="text-base font-normal text-muted-foreground">/mo</span>
          </div>
          <div className="text-sm text-muted-foreground mb-5">Billed monthly</div>
          <Separator className="mb-5" />
          <ul className="space-y-3 mb-6">
            {proFeatures.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm">
                <Check className={cn('w-4 h-4 flex-shrink-0', isPro ? 'text-yellow-400' : 'text-primary')} />
                {f}
              </li>
            ))}
          </ul>
          {!isPro && (
            <Button onClick={handleUpgrade} disabled={loading} className="w-full gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              Upgrade to Pro
            </Button>
          )}
        </div>
      </div>

      {/* Usage Stats */}
      <div className="bg-card border border-border/50 rounded-2xl p-6">
        <h2 className="font-semibold mb-4">Usage</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Plan</span>
            <span className="font-medium capitalize">{user?.plan}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Generations today</span>
            <span className="font-medium">
              {user?.generationsToday || 0}
              {!isPro && ' / 5'}
            </span>
          </div>
          {!isPro && (
            <div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${Math.min(100, ((user?.generationsToday || 0) / 5) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
