'use client';

import { use, useState, useEffect } from 'react';
import { updateBlog, deleteBlog } from '@/app/lib/actions';
import { db, Blog } from '@/app/lib/db';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Save, ChevronLeft, Loader2, Sparkles, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [blog, setBlog] = useState<Blog | null>(null);
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const found = db.blogs.find(b => b.id === id);
    if (found) {
      setBlog(found);
      setIsPublished(found.isPublished);
    }
  }, [id]);

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this post?')) return;
    setDeleting(true);
    await deleteBlog(id);
  }

  if (!blog) return <div className="p-8 text-center animate-pulse">Loading content...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4">
        <Link href="/dashboard/blogs">
          <Button variant="ghost" size="sm" className="gap-2 text-slate-500">
            <ChevronLeft className="h-4 w-4" />
            My Blogs
          </Button>
        </Link>
        <Button 
          variant="destructive" 
          size="sm" 
          className="gap-2" 
          onClick={handleDelete}
          disabled={deleting}
        >
          {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          Delete Post
        </Button>
      </div>

      <div className="space-y-1">
        <h1 className="text-3xl font-black text-slate-900">Edit Post</h1>
        <p className="text-slate-500">Update your content and refine your message.</p>
      </div>

      <form action={async (formData) => {
        setLoading(true);
        formData.append('isPublished', isPublished.toString());
        await updateBlog(id, formData);
      }}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-sm">
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-bold uppercase tracking-wider text-slate-400">Post Title</Label>
                  <Input 
                    id="title" 
                    name="title" 
                    defaultValue={blog.title}
                    placeholder="Enter title..." 
                    className="text-xl font-bold h-14 border-none bg-slate-50 focus:bg-white transition-all shadow-none" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-sm font-bold uppercase tracking-wider text-slate-400">Content</Label>
                  <Textarea 
                    id="content" 
                    name="content" 
                    defaultValue={blog.content}
                    placeholder="Tell your story..." 
                    className="min-h-[400px] border-none bg-slate-50 focus:bg-white transition-all shadow-none resize-none text-lg leading-relaxed" 
                    required 
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm bg-primary text-primary-foreground overflow-hidden">
              <CardHeader className="relative">
                <CardTitle className="text-white text-lg font-black flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Management
                </CardTitle>
                <CardDescription className="text-white/80">Update visibility settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/10">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold text-white">Published</Label>
                    <p className="text-[10px] text-white/60">Live for everyone</p>
                  </div>
                  <Switch checked={isPublished} onCheckedChange={setIsPublished} className="data-[state=checked]:bg-accent" />
                </div>
                
                {blog.summary && (
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Generated Summary</p>
                    <p className="text-xs leading-relaxed text-white/90">
                      {blog.summary}
                    </p>
                  </div>
                )}

                <Button 
                  type="submit" 
                  disabled={loading} 
                  className="w-full bg-white text-primary hover:bg-slate-50 font-black h-12 shadow-xl shadow-black/10 transition-all hover:-translate-y-1"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                  <span className="ml-2">Update Changes</span>
                </Button>
              </CardContent>
            </Card>

            <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm space-y-4">
              <h4 className="font-bold text-sm text-slate-900">Statistics</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Likes</p>
                  <p className="text-xl font-black text-primary">{db.likes.filter(l => l.blogId === id).length}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Comments</p>
                  <p className="text-xl font-black text-accent">{db.comments.filter(c => c.blogId === id).length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
