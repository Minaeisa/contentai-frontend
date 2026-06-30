'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Wand2, Star, Zap, ArrowRight, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/auth.store';
import api from '@/lib/axios';
import { Stats, ContentItem } from '@/types';
import { cn } from '@/lib/utils';

const quickTemplates = [
  { id: 'blog-post', icon: '📝', title: 'Blog Post' },
  { id: 'email', icon: '✉️', title: 'Email' },
  { id: 'social-media', icon: '📱', title: 'Social Media' },
  { id: 'ad-copy', icon: '📣', title: 'Ad Copy' },
];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, recentRes] = await Promise.all([
          api.get('/content/stats'),
          api.get('/content?limit=5'),
        ]);
        setStats(statsRes.data);
        setRecent(recentRes.data.items || []);
        if (statsRes.data.user) setUser(statsRes.data.user);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [setUser]);

  const remainingPercent = stats
    ? user?.plan === 'pro'
      ? 100
      : Math.round(((5 - (stats.generationsToday || 0)) / 5) * 100)
    : 0;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          Good morning, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-muted-foreground mt-1">Ready to create something great today?</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              icon={<Wand2 className="w-5 h-5 text-primary" />}
              label="Total Generations"
              value={stats?.totalGenerations ?? 0}
              color="bg-primary/10"
            />
            <StatCard
              icon={<TrendingUp className="w-5 h-5 text-blue-400" />}
              label="Today's Generations"
              value={stats?.generationsToday ?? 0}
              color="bg-blue-500/10"
            />
            <StatCard
              icon={<Star className="w-5 h-5 text-yellow-400" />}
              label="Favorites"
              value={stats?.totalFavorites ?? 0}
              color="bg-yellow-500/10"
            />
            <div className="bg-card border border-border/50 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-green-400" />
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    user?.plan === 'pro'
                      ? 'border-yellow-500/40 text-yellow-400 bg-yellow-500/10'
                      : 'border-border text-muted-foreground'
                  )}
                >
                  {user?.plan === 'pro' ? '⚡ Pro' : 'Free'}
                </Badge>
              </div>
              <div className="text-2xl font-bold mb-0.5">
                {user?.plan === 'pro' ? '∞' : `${Math.max(0, 5 - (stats?.generationsToday ?? 0))}/5`}
              </div>
              <div className="text-xs text-muted-foreground mb-2">
                {user?.plan === 'pro' ? 'Unlimited' : 'Remaining today'}
              </div>
              {user?.plan === 'free' && (
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-400 rounded-full transition-all"
                    style={{ width: `${remainingPercent}%` }}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Quick Generate */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">Quick Generate</h2>
          <Link href="/generate">
            <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-foreground">
              All templates <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickTemplates.map((t) => (
            <Link key={t.id} href={`/generate?template=${t.id}`}>
              <div className="bg-card border border-border/50 rounded-xl p-4 text-center hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer group">
                <div className="text-2xl mb-2">{t.icon}</div>
                <div className="text-sm font-medium group-hover:text-primary transition-colors">{t.title}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Content */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">Recent Content</h2>
          <Link href="/history">
            <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-foreground">
              View all <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        ) : recent.length === 0 ? (
          <div className="bg-card border border-border/50 rounded-xl p-8 text-center">
            <div className="text-3xl mb-3">✨</div>
            <p className="text-muted-foreground">No content yet. Generate your first piece!</p>
            <Link href="/generate">
              <Button size="sm" className="mt-4">Start Generating</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recent.map((item) => (
              <div key={item._id} className="bg-card border border-border/50 rounded-xl p-4 hover:border-border transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{item.templateTitle}</span>
                      {item.isFavorite && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{item.output}</p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upgrade Banner */}
      {user?.plan === 'free' && (
        <div className="mt-8 p-6 rounded-2xl bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h3 className="font-semibold">Upgrade to Pro</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Get unlimited generations for just $19/month.
              </p>
            </div>
            <Link href="/billing">
              <Button className="gap-2 flex-shrink-0">
                <Zap className="w-4 h-4" /> Upgrade Now
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="bg-card border border-border/50 rounded-2xl p-5">
      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', color)}>
        {icon}
      </div>
      <div className="text-2xl font-bold mb-0.5">{value.toLocaleString()}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
