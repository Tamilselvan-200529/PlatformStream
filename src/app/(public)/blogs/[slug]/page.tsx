'use client';

import { use, useEffect, useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, updateDoc, increment } from 'firebase/firestore';
import { Navbar } from '@/components/Navbar';
import { format } from 'date-fns';
import { Heart, MessageSquare, ArrowLeft, Share2, Clock, Trash2, Edit3, Eye, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { CommentSection } from '@/components/CommentSection';
import { LikeAction } from '@/components/LikeAction';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Blog, User } from '@/app/lib/db';

export default function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { user: currentUser } = useUser();
  const firestore = useFirestore();
  const [hasIncremented, setHasIncremented] = useState(false);

  // 1. Fetch Blog by Slug
  const blogQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'published_blogs'), where('slug', '==', slug));
  }, [firestore, slug]);

  const { data: blogDocs, isLoading: blogLoading } = useCollection<Blog>(blogQuery);
  const blog = blogDocs?.[0] || null;

  // 2. Fetch Author Profile
  const authorRef = useMemoFirebase(() => {
    if (!firestore || !blog) return null;
    return doc(firestore, 'users', blog.userId);
  }, [firestore, blog]);

  const [author, setAuthor] = useState<User | null>(null);

  useEffect(() => {
    if (!blog || hasIncremented || !firestore) return;
    
    // Server-side rules might block this if not owner, so we ignore errors
    updateDoc(doc(firestore, 'published_blogs', blog.id), {
      views: increment(1)
    }).catch(() => {});
    
    setHasIncremented(true);
  }, [blog, hasIncremented, firestore]);

  async function handleDelete() {
    if (!blog || !firestore || !currentUser) return;
    if (!confirm('Are you sure you want to delete this post?')) return;
    
    // Delete from both places (non-blocking)
    deleteDocumentNonBlocking(doc(firestore, 'users', blog.userId, 'draft_blogs', blog.id));
    deleteDocumentNonBlocking(doc(firestore, 'published_blogs', blog.id));
    
    router.push('/feed');
  }

  if (blogLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!blog && !blogLoading) notFound();

  const isOwner = currentUser?.uid === blog?.userId;

  return (
    <div className="min-h-screen bg-white">
      <Navbar user={currentUser} />
      
      <article className="pb-24">
        {/* Header Section */}
        <header className="bg-slate-50 py-20 mb-12 border-b">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="flex items-center justify-between mb-8">
              <Link href="/feed" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-primary transition-colors group">
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Back to Feed
              </Link>
              {isOwner && (
                <div className="flex items-center gap-2">
                  <Link href={`/dashboard/blogs/${blog.id}/edit`}>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Edit3 className="h-4 w-4" />
                      Edit
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-destructive hover:bg-destructive/5 hover:text-destructive gap-2"
                    onClick={handleDelete}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
            <div className="space-y-6">
              <h1 className="text-4xl md:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
                {blog.title}
              </h1>
              <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                    {blog.authorName?.charAt(0) || 'W'}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">{blog.authorName || 'Writer'}</p>
                    <p className="text-xs text-slate-500">{format(new Date(blog.createdAt), 'MMMM d, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-slate-400 ml-auto">
                  <span className="flex items-center gap-1 text-sm">
                    <Eye className="h-4 w-4" />
                    {blog.views || 0} views
                  </span>
                  <span className="flex items-center gap-1 text-sm">
                    <Clock className="h-4 w-4" />
                    {Math.ceil(blog.content.split(' ').length / 200)} min read
                  </span>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Section */}
        <div className="container mx-auto px-4 max-w-4xl">
          {blog.summary && (
            <div className="p-6 rounded-2xl bg-accent/5 border border-accent/20 mb-12">
              <p className="text-xs font-black uppercase tracking-widest text-accent-foreground mb-3">AI Summary</p>
              <p className="text-lg leading-relaxed text-slate-800 italic">
                {blog.summary}
              </p>
            </div>
          )}

          <div className="prose prose-lg prose-slate max-w-none text-slate-700 leading-relaxed space-y-6 text-lg whitespace-pre-wrap">
            {blog.content}
          </div>

          <div className="mt-20 pt-12 border-t flex items-center justify-between">
            <LikeAction blogId={blog.id} initialLikes={0} hasLiked={false} />
            
            <div className="flex items-center gap-4">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Tags</p>
              <div className="flex gap-2">
                {blog.tags?.map(tag => (
                  <span key={tag} className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Comment Section placeholder */}
          <div className="mt-24 space-y-12">
            <div className="flex items-center gap-3">
              <MessageSquare className="h-6 w-6 text-accent" />
              <h2 className="text-3xl font-black text-slate-900">Conversations</h2>
            </div>
            <CommentSection blogId={blog.id} comments={[]} user={currentUser} />
          </div>
        </div>
      </article>
    </div>
  );
}
