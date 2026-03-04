'use client';

import { useState, useMemo } from 'react';
import { db } from '@/app/lib/db';
import { getSession } from '@/app/lib/auth';
import { Navbar } from '@/components/Navbar';
import { BlogCard } from '@/components/BlogCard';
import { Sparkles, TrendingUp, Search, Tag as TagIcon, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function FeedPage() {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  
  // Use local state simulation for now, will be updated by Firebase
  const [publishedBlogs] = useState(() => 
    db.blogs
      .filter(b => b.isPublished)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  );

  const filteredBlogs = useMemo(() => {
    return publishedBlogs.filter(blog => {
      const matchesSearch = blog.title.toLowerCase().includes(search.toLowerCase()) || 
                            blog.content.toLowerCase().includes(search.toLowerCase());
      // Placeholder for tag matching as tags are being implemented
      const matchesTag = !selectedTag || (blog as any).tags?.includes(selectedTag);
      return matchesSearch && matchesTag;
    });
  }, [publishedBlogs, search, selectedTag]);

  // Simulated tags
  const allTags = ['Technology', 'AI', 'Web Dev', 'Career', 'Design'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar user={null} />
      
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <header className="mb-12 space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold uppercase tracking-widest">
              <Sparkles className="h-4 w-4" />
              Community Stream
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              Latest Stories
            </h1>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search articles, authors, or topics..." 
                className="pl-10 h-12 bg-white dark:bg-slate-900 border-none shadow-sm focus:ring-2 focus:ring-primary/20"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge 
              variant={selectedTag === null ? "default" : "outline"}
              className="cursor-pointer h-8 px-4"
              onClick={() => setSelectedTag(null)}
            >
              All Topics
            </Badge>
            {allTags.map(tag => (
              <Badge 
                key={tag} 
                variant={selectedTag === tag ? "default" : "outline"}
                className="cursor-pointer h-8 px-4 gap-2"
                onClick={() => setSelectedTag(tag)}
              >
                <TagIcon className="h-3 w-3" />
                {tag}
              </Badge>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredBlogs.length === 0 ? (
            <div className="col-span-full py-24 text-center space-y-4">
              <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto text-slate-300">
                <TrendingUp className="h-10 w-10" />
              </div>
              <h2 className="text-2xl font-black text-slate-800 dark:text-slate-200">The feed is quiet today</h2>
              <p className="text-slate-500">Try adjusting your search or filters.</p>
            </div>
          ) : (
            filteredBlogs.map(blog => {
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
                />
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}