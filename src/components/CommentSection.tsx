'use client';

import { useState } from 'react';
import { addComment, deleteComment } from '@/app/lib/actions';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { formatDistanceToNow } from 'date-fns';
import { db } from '@/app/lib/db';
import { Loader2, Send, Trash2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function CommentSection({ blogId, comments, user }: any) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleSubmit() {
    if (!content.trim()) return;
    setLoading(true);
    const res = await addComment(blogId, content);
    if (!res?.error) {
      setContent('');
    } else {
      toast({ title: 'Error', description: res.error, variant: 'destructive' });
    }
    setLoading(false);
  }

  async function handleDelete(commentId: string) {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    setDeletingId(commentId);
    const res = await deleteComment(commentId);
    if (res?.error) {
      toast({ title: 'Error', description: res.error, variant: 'destructive' });
    }
    setDeletingId(null);
  }

  return (
    <div className="space-y-12">
      {user ? (
        <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold text-xs">
              {user.name.charAt(0)}
            </div>
            <p className="font-bold text-sm">Join the discussion as {user.name}</p>
          </div>
          <Textarea 
            placeholder="What are your thoughts?" 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[120px] bg-white border-slate-200 shadow-none resize-none focus:ring-accent"
          />
          <div className="flex justify-end">
            <Button 
              onClick={handleSubmit} 
              disabled={loading || !content.trim()} 
              className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90 px-8"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Post Comment
            </Button>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50">
          <p className="text-slate-600 mb-6 font-medium">Please sign in to join the conversation.</p>
          <Button asChild variant="outline" className="px-12">
            <Link href="/login">Sign In</Link>
          </Button>
        </div>
      )}

      <div className="space-y-8">
        {comments.map((comment: any) => {
          const commenter = db.users.find(u => u.id === comment.userId);
          const isOwner = user?.id === comment.userId;
          const isDeleting = deletingId === comment.id;

          return (
            <div key={comment.id} className="flex gap-4 animate-in fade-in slide-in-from-top-2 duration-300 group">
              <div className="h-10 w-10 rounded-full bg-slate-100 flex-shrink-0 flex items-center justify-center text-slate-500 font-bold">
                {commenter?.name.charAt(0)}
              </div>
              <div className="flex-1 space-y-1.5 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <p className="font-black text-sm text-slate-900">{commenter?.name}</p>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      {formatDistanceToNow(new Date(comment.createdAt))} ago
                    </span>
                  </div>
                  {isOwner && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-slate-300 hover:text-destructive hover:bg-destructive/5 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleDelete(comment.id)}
                      disabled={isDeleting}
                    >
                      {isDeleting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                    </Button>
                  )}
                </div>
                <div className="bg-slate-50 p-4 rounded-xl rounded-tl-none border border-slate-100">
                  <p className="text-slate-700 leading-relaxed">{comment.content}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import Link from 'next/link';
