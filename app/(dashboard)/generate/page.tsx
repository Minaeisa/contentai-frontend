'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Wand2, Copy, Check, RotateCcw, Star, ChevronLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import api from '@/lib/axios';
import { Template } from '@/types';
import { CATEGORY_COLORS } from '@/lib/templates';

function GeneratePage() {
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);

  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState<Template | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [output, setOutput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [favorited, setFavorited] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const preselect = searchParams.get('template');
    api.get('/templates').then((res) => {
      const data: Template[] = res.data;
      setTemplates(data);
      if (preselect) {
        const found = data.find((t) => t.id === preselect);
        if (found) selectTemplate(found);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectTemplate = (t: Template) => {
    setSelected(t);
    setFields({});
    setOutput('');
    setSavedId(null);
    setFavorited(false);
  };

  const handleGenerate = async () => {
    if (!selected) return;
    const missing = selected.fields.filter((f) => f.required && !fields[f.name]);
    if (missing.length > 0) {
      toast.error(`Please fill in: ${missing.map((f) => f.label).join(', ')}`);
      return;
    }
    if (user?.plan === 'free' && (user.generationsToday ?? 0) >= 5) {
      toast.error('Daily limit reached. Upgrade to Pro for unlimited generations.');
      return;
    }

    setOutput('');
    setStreaming(true);
    setSavedId(null);
    setFavorited(false);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/generate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ templateId: selected.id, fields }),
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Generation failed');
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.text) {
              fullText += parsed.text;
              setOutput(fullText);
            }
            if (parsed.done) {
              setSavedId(parsed.contentId || null);
            }
          } catch {}
        }
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setStreaming(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFavorite = async () => {
    if (!savedId) return;
    try {
      await api.patch(`/content/${savedId}/favorite`);
      setFavorited(!favorited);
      toast.success(favorited ? 'Removed from favorites' : 'Added to favorites');
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  const filtered = templates.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left — Template Picker */}
      <div className={cn('flex flex-col border-r border-border/50 bg-card/30 transition-all', selected ? 'w-64 flex-shrink-0' : 'flex-1')}>
        <div className="p-4 border-b border-border/50">
          <Input
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-background/50"
          />
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin">
          {filtered.map((t) => (
            <button
              key={t.id}
              onClick={() => selectTemplate(t)}
              className={cn(
                'w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all',
                selected?.id === t.id
                  ? 'bg-primary/10 border border-primary/20'
                  : 'hover:bg-secondary border border-transparent'
              )}
            >
              <span className="text-xl flex-shrink-0">{t.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{t.title}</div>
                <Badge
                  variant="outline"
                  className={cn('text-xs mt-0.5', CATEGORY_COLORS[t.category] || 'border-border text-muted-foreground')}
                >
                  {t.category}
                </Badge>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right — Generate */}
      {selected ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-6 py-4 border-b border-border/50">
            <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-xl">{selected.icon}</span>
            <div>
              <h2 className="font-semibold">{selected.title}</h2>
              <p className="text-xs text-muted-foreground">{selected.description}</p>
            </div>
          </div>

          <div className="flex-1 flex overflow-hidden">
            {/* Form */}
            <div className="w-80 flex-shrink-0 border-r border-border/50 overflow-y-auto p-5 space-y-4 scrollbar-thin">
              {selected.fields.map((f) => (
                <div key={f.name} className="space-y-2">
                  <Label>
                    {f.label}
                    {f.required && <span className="text-primary ml-1">*</span>}
                  </Label>
                  {f.type === 'textarea' ? (
                    <Textarea
                      placeholder={f.placeholder}
                      value={fields[f.name] || ''}
                      onChange={(e) => setFields({ ...fields, [f.name]: e.target.value })}
                      className="bg-background/50 resize-none min-h-[80px]"
                      rows={3}
                    />
                  ) : f.type === 'select' && f.options ? (
                    <Select
                      value={fields[f.name] || ''}
                      onValueChange={(v) => setFields((prev) => ({ ...prev, [f.name]: v ?? '' }))}
                    >
                      <SelectTrigger className="bg-background/50">
                        <SelectValue placeholder={f.placeholder || 'Select...'} />
                      </SelectTrigger>
                      <SelectContent>
                        {f.options.map((opt) => (
                          <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      placeholder={f.placeholder}
                      value={fields[f.name] || ''}
                      onChange={(e) => setFields({ ...fields, [f.name]: e.target.value })}
                      className="bg-background/50"
                    />
                  )}
                </div>
              ))}

              <Button
                onClick={handleGenerate}
                disabled={streaming}
                className="w-full gap-2 mt-2"
              >
                {streaming ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
                ) : (
                  <><Wand2 className="w-4 h-4" /> Generate</>
                )}
              </Button>

              {user?.plan === 'free' && (
                <p className="text-xs text-center text-muted-foreground">
                  {Math.max(0, 5 - (user.generationsToday || 0))} / 5 generations remaining today
                </p>
              )}
            </div>

            {/* Output */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Output toolbar */}
              {output && (
                <div className="flex items-center gap-2 px-5 py-3 border-b border-border/50 bg-card/30">
                  <Button variant="ghost" size="sm" onClick={handleCopy} className="gap-1.5 text-xs h-8">
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </Button>
                  {savedId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleFavorite}
                      className={cn('gap-1.5 text-xs h-8', favorited && 'text-yellow-400')}
                    >
                      <Star className={cn('w-3 h-3', favorited && 'fill-yellow-400')} />
                      {favorited ? 'Unfavorite' : 'Favorite'}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={handleGenerate} disabled={streaming} className="gap-1.5 text-xs h-8 ml-auto">
                    <RotateCcw className="w-3 h-3" /> Regenerate
                  </Button>
                </div>
              )}

              {/* Output content */}
              <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
                {!output && !streaming ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="text-5xl mb-4">{selected.icon}</div>
                    <h3 className="font-semibold text-lg mb-2">Ready to generate</h3>
                    <p className="text-muted-foreground text-sm max-w-xs">
                      Fill in the fields on the left and click Generate to create your {selected.title.toLowerCase()}.
                    </p>
                  </div>
                ) : (
                  <div className="prose prose-invert max-w-none">
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground bg-transparent p-0 border-0">
                      {output}
                      {streaming && (
                        <span className="inline-block w-0.5 h-4 bg-primary animate-pulse ml-0.5 align-middle" />
                      )}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden" />
      )}
    </div>
  );
}

export default function GeneratePageWrapper() {
  return (
    <Suspense>
      <GeneratePage />
    </Suspense>
  );
}
