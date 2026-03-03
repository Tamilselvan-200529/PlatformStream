import { getSession } from '@/app/lib/auth';
import { db } from '@/app/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Heart, MessageSquare, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) return null;

  const userBlogs = db.blogs.filter(b => b.userId === user.id);
  const totalLikes = db.likes.filter(l => userBlogs.some(b => b.id === l.blogId)).length;
  const totalComments = db.comments.filter(c => userBlogs.some(b => b.id === c.blogId)).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-slate-900">Welcome back, {user.name}</h1>
        <p className="text-slate-500">Here's what's happening with your content.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Posts</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{userBlogs.length}</div>
            <p className="text-xs text-slate-400 mt-1">Posts created so far</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Likes</CardTitle>
            <Heart className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{totalLikes}</div>
            <p className="text-xs text-slate-400 mt-1">Across all your content</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Comments</CardTitle>
            <MessageSquare className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{totalComments}</div>
            <p className="text-xs text-slate-400 mt-1">Reader engagement</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium opacity-80 text-white">Engagement Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-white">
              {userBlogs.length > 0 ? ((totalLikes + totalComments) / userBlogs.length).toFixed(1) : 0}
            </div>
            <p className="text-xs opacity-80 text-white mt-1">Avg interactions per post</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Recent Content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {userBlogs.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <p className="text-slate-500 italic">No posts found.</p>
                <Link href="/dashboard/blogs/new">
                  <Button size="sm">Create Your First Post</Button>
                </Link>
              </div>
            ) : (
              userBlogs.slice(0, 5).map(blog => (
                <div key={blog.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                  <div className="space-y-1">
                    <p className="font-bold text-sm truncate max-w-[200px]">{blog.title}</p>
                    <p className="text-[10px] text-slate-400">Published: {new Date(blog.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Link href={`/dashboard/blogs/${blog.id}/edit`}>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </Link>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Tips & Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
              <p className="text-xs font-bold text-accent-foreground uppercase tracking-wider mb-1">PRO TIP</p>
              <p className="text-sm leading-relaxed text-slate-700">
                Include clear summaries to increase click-through rates by up to 40%. Our AI can help you with that!
              </p>
            </div>
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
              <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">UPCOMING FEATURE</p>
              <p className="text-sm leading-relaxed text-slate-700">
                Email newsletters are coming soon. You'll be able to push your blogs directly to subscriber inboxes.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}