'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, query, where } from 'firebase/firestore';
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from './ui/button';
import { Heart, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export function LikeAction({ blogId }: { blogId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Real-time listener for this blog's likes
  const likesQuery = useMemoFirebase(() => {
    if (!firestore || !blogId) return null;
    return collection(firestore, 'published_blogs', blogId, 'likes');
  }, [firestore, blogId]);

  const { data: likesDocs } = useCollection(likesQuery);
  
  const likesCount = likesDocs?.length || 0;
  const hasLiked = likesDocs?.some(like => like.id === user?.uid) || false;

  async function handleLike() {
    if (!user) {
      router.push('/login');
      return;
    }
    
    if (!firestore || loading) return;
    
    setLoading(true);
    const likeRef = doc(firestore, 'published_blogs', blogId, 'likes', user.uid);

    if (hasLiked) {
      deleteDocumentNonBlocking(likeRef);
    } else {
      setDocumentNonBlocking(likeRef, {
        userId: user.uid,
        blogId: blogId,
        createdAt: new Date().toISOString()
      }, { merge: true });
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
      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Heart className={cn("h-5 w-5", hasLiked && "fill-current")} />}
      <span className="font-bold">{likesCount} Likes</span>
    </Button>
  );
}
