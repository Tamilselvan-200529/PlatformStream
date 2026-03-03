import { db } from '@/app/lib/db';
import { getSession } from '@/app/lib/auth';
import { Navbar } from '@/components/Navbar';
import { BlogCard } from '@/components/BlogCard';
import { Sparkles, TrendingUp } from 'lucide-react';

export default async function FeedPage() {
  const user = await getSession();
  const publishedBlogs = db.blogs
    .filter(b => b.isPublished)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <header className="mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold uppercase tracking-widest">
            <Sparkles className="h-4 w-4" />
            Community Stream
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            Latest Stories
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl">
            Explore the latest insights, tutorials, and perspectives from our global community of creators.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {publishedBlogs.length === 0 ? (
            <div className="col-span-full py-24 text-center space-y-4">
              <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-300">
                <TrendingUp className="h-10 w-10" />
              </div>
              <h2 className="text-2xl font-black text-slate-800">The feed is quiet today</h2>
              <p className="text-slate-500">Be the first to share your thoughts with the world.</p>
            </div>
          ) : (
            publishedBlogs.map(blog => {
              const author = db.users.find(u => u.id === blog.userId);
              const likeCount = db.likes.filter(l => l.blogId === blog.id).length;
              const commentCount = db.comments.filter(c => c.blogId === blog.id).length;
              return (
                <BlogCard 
                  key={blog.id} 
                  blog={blog} 
                  author={author} 
                  likeCount={likeCount} 
                  commentCount={commentCount} 
                  currentUserId={user?.id}
                />
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
