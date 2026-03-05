'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { revalidateDashboardAction } from '@/app/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Save, ChevronLeft, Loader2, Sparkles, Trash2 } from 'lucide-react';
import Link from 'next/link';
import type { Blog } from '@/app/lib/db';

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const blogRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid, 'draft_blogs', id);
  }, [firestore, user, id]);

  const { data: blog, isLoading: blogLoading } = useDoc<Blog>(blogRef);

  useEffect(() => {
    if (blog) {
      setIsPublished(blog.isPublished);
    }
  }, [blog]);

  async function handleDelete() {
    if (!user || !firestore) return;
    if (!confirm('Are you sure you want to delete this post?')) return;
    setDeleting(true);
    
    const draftRef = doc(firestore, 'users', user.uid, 'draft_blogs', id);
    const publishedRef = doc(firestore, 'published_blogs', id);
    
    deleteDocumentNonBlocking(draftRef);
    deleteDocumentNonBlocking(publishedRef);
    
    await revalidateDashboardAction();
    router.push('/dashboard/blogs');
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || !firestore || !blog) return;

    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const content = formData.get('content') as string;

    const updateData = {
      ...blog,
      title,
      content,
      isPublished,
      updatedAt: new Date().toISOString()
    };

    try {
      // 1. Update Private Draft
      const draftRef = doc(firestore, 'users', user.uid, 'draft_blogs', id);
      updateDocumentNonBlocking(draftRef, updateData);

      // 2. Handle Public Visibility
      const publishedRef = doc(firestore, 'published_blogs', id);
      if (isPublished) {
        setDocumentNonBlocking(publishedRef, updateData, { merge: true });
      } else {
        deleteDocumentNonBlocking(publishedRef);
      }

      await revalidateDashboardAction();
      router.push('/dashboard/blogs');
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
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
        <Button variant="destructive" size="sm" className="gap-2" onClick={handleDelete} disabled={deleting}>
          {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          Delete Post
        </Button>
      </div>

      <form onSubmit={handleUpdate}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-sm">
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-bold uppercase tracking-wider text-slate-400">Post Title</Label>
                  <Input id="title" name="title" defaultValue={blog.title} className="text-xl font-bold h-14" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-sm font-bold uppercase tracking-wider text-slate-400">Content</Label>
                  <Textarea id="content" name="content" defaultValue={blog.content} className="min-h-[400px]" required />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="text-white text-lg font-black flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/10">
                  <Label className="text-sm font-bold text-white">Published</Label>
                  <Switch checked={isPublished} onCheckedChange={setIsPublished} className="data-[state=checked]:bg-accent" />
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-white text-primary hover:bg-slate-50 font-black h-12">
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                  <span className="ml-2">Update Changes</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
