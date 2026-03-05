'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { query, collection, where, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Heart, MessageSquare, TrendingUp, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Blog } from '@/app/lib/db';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  // Fetch User's Blogs (Drafts and Published are handled in their own paths usually, 
  // but for the overview we look at the user's private drafts collection)
  const userBlogsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'draft_blogs'),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: blogs, isLoading: blogsLoading } = useCollection<Blog>(userBlogsQuery);

  if (isUserLoading || blogsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const totalPosts = blogs?.length || 0;
  const totalViews = blogs?.reduce((acc, b) => acc + (b.views || 0), 0) || 0;
  // In a real app, likes/comments would be calculated via cloud functions or separate analytics docs.
  // Here we show aggregate stats from the docs we have.

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-slate-900">Welcome back, {user.displayName || 'Creator'}</h1>
          <p className="text-slate-500">Monitor your content performance and audience growth.</p>
        </div>
        <Link href="/dashboard/blogs/new">
          <Button className="gap-2 shadow-lg shadow-primary/20">
            <Sparkles className="h-4 w-4" />
            New Post
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Posts</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{totalPosts}</div>
            <p className="text-xs text-slate-400 mt-1">Shared with the world</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Views</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{totalViews}</div>
            <p className="text-xs text-slate-400 mt-1">Reader interactions</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Bookmarks</CardTitle>
            <Heart className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">--</div>
            <p className="text-xs text-slate-400 mt-1">Saved for later</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium opacity-80 text-white uppercase tracking-wider">Avg. Engagement</CardTitle>
            <TrendingUp className="h-4 w-4 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">
              {totalPosts > 0 ? (totalViews / totalPosts).toFixed(1) : 0}
            </div>
            <p className="text-xs opacity-80 text-white mt-1">Views per post</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-black">Recent Stories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!blogs || blogs.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <p className="text-slate-500 italic">You haven't published anything yet.</p>
                <Link href="/dashboard/blogs/new">
                  <Button size="sm">Capture Your First Idea</Button>
                </Link>
              </div>
            ) : (
              blogs.slice(0, 5).map(blog => (
                <div key={blog.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors group">
                  <div className="space-y-1">
                    <p className="font-bold text-sm truncate max-w-[200px]">{blog.title}</p>
                    <p className="text-[10px] text-slate-400">
                      {blog.isPublished ? 'Live' : 'Draft'} • {new Date(blog.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Link href={`/dashboard/blogs/${blog.id}/edit`}>
                    <Button variant="ghost" size="sm" className="gap-2 group-hover:text-primary">
                      Edit
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-black">Creator Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
              <p className="text-xs font-bold text-accent-foreground uppercase tracking-wider mb-1">AI Optimized</p>
              <p className="text-sm leading-relaxed text-slate-700">
                Your posts with AI summaries see 35% higher engagement. Keep publishing to improve the model!
              </p>
            </div>
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
              <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Coming Soon</p>
              <p className="text-sm leading-relaxed text-slate-700">
                Advanced newsletter integration is in beta. Soon you can email your followers directly.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
