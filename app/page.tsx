'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles, Zap, Shield, BarChart3, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const features = [
  { icon: Sparkles, title: 'AI-Powered Generation', desc: 'Powered by Google Gemini 1.5 Flash for blazing-fast, high-quality content.' },
  { icon: Zap, title: 'Real-Time Streaming', desc: 'Watch your content appear word-by-word with server-sent events.' },
  { icon: BarChart3, title: '10+ Content Templates', desc: 'Blog posts, emails, social media, ad copy, cover letters and more.' },
  { icon: Shield, title: 'Secure & Private', desc: 'JWT authentication with refresh tokens. Your content stays yours.' },
];

const templates = [
  { icon: '📝', name: 'Blog Post', cat: 'Blog' },
  { icon: '✉️', name: 'Email', cat: 'Email' },
  { icon: '📱', name: 'Social Media', cat: 'Social' },
  { icon: '🛍️', name: 'Product Description', cat: 'Marketing' },
  { icon: '📣', name: 'Ad Copy', cat: 'Marketing' },
  { icon: '📄', name: 'Cover Letter', cat: 'Career' },
  { icon: '💡', name: 'Startup Idea', cat: 'Business' },
  { icon: '🎬', name: 'YouTube Script', cat: 'Video' },
  { icon: '🤝', name: 'Cold Outreach', cat: 'Outreach' },
  { icon: '📋', name: 'Summary', cat: 'Business' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Sparkles className="w-5 h-5 text-primary" />
            ContentAI
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started Free</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
          <Sparkles className="w-3 h-3 mr-1" />
          Powered by Google Gemini AI
        </Badge>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-br from-foreground via-foreground/80 to-foreground/50 bg-clip-text text-transparent">
          Create Content
          <br />
          <span className="text-primary">10x Faster</span> with AI
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
          Generate blog posts, emails, social media content, ad copy, and more — instantly.
          No prompt engineering needed. Just pick a template and go.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/register">
            <Button size="lg" className="gap-2 text-base h-12 px-8">
              Start for Free <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="text-base h-12 px-8">
              Sign In
            </Button>
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Free plan · 5 generations/day · No credit card required
        </p>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need to create great content</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f) => (
            <div key={f.title} className="p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/30 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Templates */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">10+ Ready-to-use templates</h2>
        <p className="text-muted-foreground text-center mb-12">Pick a template, fill in the details, and let AI do the work.</p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {templates.map((t) => (
            <div key={t.name} className="p-4 rounded-xl border border-border/50 bg-card text-center hover:border-primary/30 hover:bg-card/80 transition-colors cursor-default">
              <div className="text-2xl mb-2">{t.icon}</div>
              <div className="text-sm font-medium">{t.name}</div>
              <div className="text-xs text-muted-foreground mt-1">{t.cat}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Simple, transparent pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <div className="p-8 rounded-2xl border border-border/50 bg-card">
            <div className="text-lg font-semibold mb-1">Free</div>
            <div className="text-4xl font-bold mb-1">$0</div>
            <div className="text-muted-foreground text-sm mb-6">Forever free</div>
            <ul className="space-y-3 mb-8">
              {['5 generations per day', '10 content templates', 'Content history', 'Export to clipboard'].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/register">
              <Button variant="outline" className="w-full">Get Started</Button>
            </Link>
          </div>
          <div className="p-8 rounded-2xl border border-primary/40 bg-primary/5 relative overflow-hidden">
            <div className="absolute top-4 right-4">
              <Badge className="bg-primary text-primary-foreground">Popular</Badge>
            </div>
            <div className="text-lg font-semibold mb-1">Pro</div>
            <div className="text-4xl font-bold mb-1">$19<span className="text-lg font-normal text-muted-foreground">/mo</span></div>
            <div className="text-muted-foreground text-sm mb-6">Billed monthly</div>
            <ul className="space-y-3 mb-8">
              {['Unlimited generations', '10 content templates', 'Content history & favorites', 'Export to clipboard', 'Priority support'].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/register">
              <Button className="w-full">Start Free Trial</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-sm text-muted-foreground flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="font-semibold">ContentAI</span>
          </div>
          <span>Built with Next.js, NestJS & Google Gemini</span>
        </div>
      </footer>
    </div>
  );
}
