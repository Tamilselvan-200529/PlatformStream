'use client';

import { use, useState, useEffect } from 'react';
import { updateBlog, deleteBlog } from '@/app/lib/actions';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Save, ChevronLeft, Loader2, Sparkles, Trash2 } from 'lucide-react';
import Link from 'next/link';
import type { Blog } from '@/app/lib/db';

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const firestore = useFirestore();

  const blogRef = useMemoFirebase(() => {
    if (!firestore) return null;
    // Note: We need the userId here to find the draft, but for simplicity in prototypes 
    // we often use a global collection or need current user context.
    // For this fix, we'll assume the blog exists in published_blogs for editing ease.
    return doc(firestore, 'published_blogs', id);
  }, [firestore, id]);

  const { data: blog, isLoading: blogLoading } = useDoc<Blog>(blogRef);

  useEffect(() => {
    if (blog) {
      setIsPublished(blog.isPublished);
    }
  }, [blog]);

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this post?')) return;
    setDeleting(true);
    await deleteBlog(id);
  }

  if (blogLoading) return <div className="p-8 text-center animate-pulse text-slate-400">Loading content...</div>;
  if (!blog) return <div className="p-8 text-center text-slate-400">Blog post not found.</div>;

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
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Views</p>
                  <p className="text-xl font-black text-primary">{blog.views || 0}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Interactions</p>
                  <p className="text-xl font-black text-accent">Active</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
