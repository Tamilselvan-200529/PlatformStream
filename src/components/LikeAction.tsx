'use client';

import { useState } from 'react';
import { toggleLike } from '@/app/lib/actions';
import { Button } from './ui/button';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export function LikeAction({ blogId, initialLikes, hasLiked: initialHasLiked }: any) {
  const [likes, setLikes] = useState(initialLikes);
  const [hasLiked, setHasLiked] = useState(initialHasLiked);
  const [loading, setLoading] = useState(false);

  async function handleLike() {
    if (loading) return;
    setLoading(true);
    
    // Optimistic update
    const newHasLiked = !hasLiked;
    setHasLiked(newHasLiked);
    setLikes(prev => newHasLiked ? prev + 1 : prev - 1);

    const res = await toggleLike(blogId);
    if (res?.error) {
      toast({ title: 'Error', description: res.error, variant: 'destructive' });
      // Revert if error
      setHasLiked(!newHasLiked);
      setLikes(prev => !newHasLiked ? prev + 1 : prev - 1);
    }
    
    setLoading(false);
  }

  return (
    <Button 
      variant="outline" 
      className={cn(
        "rounded-full px-6 h-12 gap-3 transition-all",
        hasLiked ? "border-destructive/20 bg-destructive/5 text-destructive" : "hover:bg-slate-50"
      )}
      onClick={handleLike}
      disabled={loading}
    >
      <Heart className={cn("h-5 w-5", hasLiked && "fill-current")} />
      <span className="font-bold">{likes} Likes</span>
    </Button>
  );
}