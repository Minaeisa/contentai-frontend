'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Star, Copy, Trash2, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import api from '@/lib/axios';
import { ContentItem } from '@/types';

export default function HistoryPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'favorites'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<ContentItem | null>(null);
  const limit = 10;

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(tab === 'favorites' ? { favorites: 'true' } : {}),
        ...(search ? { search } : {}),
      });
      const { data } = await api.get(`/content?${params}`);
      setItems(data.items || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [page, tab]);
  useEffect(() => {
    setPage(1);
    const timeout = setTimeout(load, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, tab]);

  const toggleFavorite = async (item: ContentItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.patch(`/content/${item._id}/favorite`);
      setItems((prev) =>
        prev.map((i) => i._id === item._id ? { ...i, isFavorite: !i.isFavorite } : i)
      );
      if (selected?._id === item._id) {
        setSelected((prev) => prev ? { ...prev, isFavorite: !prev.isFavorite } : prev);
      }
      toast.success(item.isFavorite ? 'Removed from favorites' : 'Added to favorites');
    } catch {
      toast.error('Failed to update');
    }
  };

  const deleteItem = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.delete(`/content/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
      setTotal((t) => t - 1);
      if (selected?._id === id) setSelected(null);
      toast.success('Deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const copyItem = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    toast.success('Copied!');
  };

  const handleDialogDelete = async (e: React.MouseEvent) => {
    if (selected) {
      await deleteItem(selected._id, e);
      setSelected(null);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Content History</h1>
        <p className="text-muted-foreground mt-1">{total} pieces of content generated</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background/50"
          />
        </div>
        <Tabs value={tab} onValueChange={(v) => { setTab(v as 'all' | 'favorites'); setPage(1); }}>
          <TabsList className="bg-card">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="favorites">
              <Star className="w-3 h-3 mr-1" /> Favorites
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-card border border-border/50 rounded-xl p-12 text-center">
          <div className="text-4xl mb-3">{tab === 'favorites' ? '⭐' : '📭'}</div>
          <p className="text-muted-foreground">
            {tab === 'favorites' ? 'No favorites yet.' : 'No content found.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item._id}
              onClick={() => setSelected(item)}
              className="bg-card border border-border/50 rounded-xl p-4 hover:border-border cursor-pointer transition-colors group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-sm font-medium">{item.templateTitle}</span>
                    {item.isFavorite && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{item.output}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <button
                    onClick={(e) => copyItem(item.output, e)}
                    className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => toggleFavorite(item, e)}
                    className={cn('p-1.5 rounded-lg hover:bg-secondary transition-colors', item.isFavorite ? 'text-yellow-400' : 'text-muted-foreground hover:text-foreground')}
                  >
                    <Star className={cn('w-3.5 h-3.5', item.isFavorite && 'fill-yellow-400')} />
                  </button>
                  <button
                    onClick={(e) => deleteItem(item._id, e)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors text-muted-foreground hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                {new Date(item.createdAt).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={page === totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selected?.templateTitle}
              {selected?.isFavorite && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground">
              {selected?.output}
            </pre>
          </div>
          <div className="flex items-center gap-2 pt-4 border-t border-border/50">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => selected && copyItem(selected.output, e)}
              className="gap-2"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => selected && toggleFavorite(selected, e)}
              className={cn('gap-2', selected?.isFavorite && 'text-yellow-400 border-yellow-500/30')}
            >
              <Star className={cn('w-3.5 h-3.5', selected?.isFavorite && 'fill-yellow-400')} />
              {selected?.isFavorite ? 'Unfavorite' : 'Favorite'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDialogDelete}
              className="gap-2 text-red-400 border-red-500/20 hover:bg-red-500/10 ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
