'use client';

import { useState, useMemo } from 'react';
import { db } from '@/app/lib/db';
import { Navbar } from '@/components/Navbar';
import { BlogCard } from '@/components/BlogCard';
import { Sparkles, TrendingUp, Search, Tag as TagIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function FeedPage() {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  
  const publishedBlogs = useMemo(() => 
    db.blogs
      .filter(b => b.isPublished)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    []
  );

  const filteredBlogs = useMemo(() => {
    return publishedBlogs.filter(blog => {
      const matchesSearch = blog.title.toLowerCase().includes(search.toLowerCase()) || 
                            blog.content.toLowerCase().includes(search.toLowerCase());
      const matchesTag = !selectedTag || blog.tags.includes(selectedTag);
      return matchesSearch && matchesTag;
    });
  }, [publishedBlogs, search, selectedTag]);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    publishedBlogs.forEach(blog => blog.tags.forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }, [publishedBlogs]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Navbar user={null} />
      
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <header className="mb-12 space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold uppercase tracking-widest">
              <Sparkles className="h-4 w-4" />
              Community Stream
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
              Explore the <span className="text-primary">Latest Stories.</span>
            </h1>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Search by title, content, or author..." 
                className="pl-12 h-14 bg-white dark:bg-slate-900 border-none shadow-xl shadow-slate-200/50 dark:shadow-none focus:ring-2 focus:ring-primary/20 text-lg rounded-2xl transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge 
              variant={selectedTag === null ? "default" : "outline"}
              className="cursor-pointer h-9 px-5 rounded-full text-sm font-bold transition-all hover:scale-105"
              onClick={() => setSelectedTag(null)}
            >
              All Topics
            </Badge>
            {allTags.map(tag => (
              <Badge 
                key={tag} 
                variant={selectedTag === tag ? "default" : "outline"}
                className="cursor-pointer h-9 px-5 rounded-full gap-2 text-sm font-bold transition-all hover:scale-105"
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
            <div className="col-span-full py-32 text-center space-y-4">
              <div className="h-24 w-24 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto text-slate-300">
                <TrendingUp className="h-12 w-12" />
              </div>
              <h2 className="text-3xl font-black text-slate-800 dark:text-slate-200">The stream is quiet...</h2>
              <p className="text-slate-500 max-w-sm mx-auto">Try a different search term or check back later for new professional insights.</p>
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