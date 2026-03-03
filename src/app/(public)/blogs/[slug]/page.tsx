import { use } from 'react';
import { db } from '@/app/lib/db';
import { getSession } from '@/app/lib/auth';
import { Navbar } from '@/components/Navbar';
import { format } from 'date-fns';
import { Heart, MessageSquare, ArrowLeft, Share2, Clock, Trash2, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommentSection } from '@/components/CommentSection';
import { LikeAction } from '@/components/LikeAction';
import { deleteBlog } from '@/app/lib/actions';

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSession();
  const blog = db.blogs.find(b => b.slug === slug && b.isPublished);

  if (!blog) notFound();

  const author = db.users.find(u => u.id === blog.userId);
  const likes = db.likes.filter(l => l.blogId === blog.id);
  const hasLiked = user ? likes.some(l => l.userId === user.id) : false;
  const comments = db.comments
    .filter(c => c.blogId === blog.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const isOwner = user?.id === blog.userId;

  return (
    <div className="min-h-screen bg-white">
      <Navbar user={user} />
      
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
                  <form action={async () => { 'use server'; await deleteBlog(blog.id); }}>
                    <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/5 hover:text-destructive gap-2">
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </form>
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
                    {author?.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">{author?.name}</p>
                    <p className="text-xs text-slate-500">{format(new Date(blog.createdAt), 'MMMM d, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-slate-400 ml-auto">
                  <span className="flex items-center gap-1 text-sm">
                    <Clock className="h-4 w-4" />
                    8 min read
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

          <div className="prose prose-lg prose-slate max-w-none text-slate-700 leading-relaxed space-y-6 text-lg">
            {blog.content.split('\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="mt-20 pt-12 border-t flex items-center justify-between">
            <LikeAction blogId={blog.id} initialLikes={likes.length} hasLiked={hasLiked} />
            
            <div className="flex items-center gap-4">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Share this story</p>
              <div className="flex gap-2">
                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer hover:bg-primary hover:text-white transition-colors">
                  <Share2 className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Comment Section */}
          <div className="mt-24 space-y-12">
            <div className="flex items-center gap-3">
              <MessageSquare className="h-6 w-6 text-accent" />
              <h2 className="text-3xl font-black text-slate-900">Conversations ({comments.length})</h2>
            </div>
            <CommentSection blogId={blog.id} comments={comments} user={user} />
          </div>
        </div>
      </article>
    </div>
  );
}
