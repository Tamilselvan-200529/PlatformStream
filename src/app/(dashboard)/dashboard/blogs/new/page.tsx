'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { revalidateDashboardAction } from '@/app/lib/actions';
import { generateBlogSummary } from '@/ai/flows/generate-blog-summary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Save, ChevronLeft, Loader2, Sparkles, Globe } from 'lucide-react';
import Link from 'next/link';

export default function NewBlogPage() {
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || !firestore) return;

    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const content = formData.get('content') as string;
    const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') || `post-${Date.now()}`;
    const blogId = doc(collection(firestore, 'published_blogs')).id;

    const blogData = {
      id: blogId,
      userId: user.uid,
      authorName: user.displayName || 'Creator',
      title,
      content,
      slug,
      tags: [],
      isPublished,
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      // 1. Write to Private User collection
      const draftRef = doc(firestore, 'users', user.uid, 'draft_blogs', blogId);
      setDocumentNonBlocking(draftRef, blogData, { merge: true });

      // 2. If published, write to Global collection
      if (isPublished) {
        const publishedRef = doc(firestore, 'published_blogs', blogId);
        setDocumentNonBlocking(publishedRef, blogData, { merge: true });
        
        // Background AI Summary
        generateBlogSummary({ title, content }).then(async (res) => {
          const updateRef = doc(firestore, 'published_blogs', blogId);
          await setDoc(updateRef, { summary: res.summary }, { merge: true });
        }).catch(() => {});
      }

      await revalidateDashboardAction();
      router.push('/dashboard/blogs');
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/blogs">
          <Button variant="ghost" size="sm" className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            Back to List
          </Button>
        </Link>
      </div>

      <div className="space-y-1">
        <h1 className="text-3xl font-black text-slate-900">Draft New Post</h1>
        <p className="text-slate-500">Capture your ideas and share them with your network.</p>
      </div>

      <form onSubmit={handleSave}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-sm">
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-bold uppercase tracking-wider text-slate-400">Post Title</Label>
                  <Input id="title" name="title" placeholder="Enter title..." className="text-xl font-bold h-14" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-sm font-bold uppercase tracking-wider text-slate-400">Content</Label>
                  <Textarea id="content" name="content" placeholder="Tell your story..." className="min-h-[400px]" required />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="text-white text-lg font-black flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Publishing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/10">
                  <Label className="text-sm font-bold text-white">Publicly Live</Label>
                  <Switch checked={isPublished} onCheckedChange={setIsPublished} className="data-[state=checked]:bg-accent" />
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-white text-primary hover:bg-slate-50 font-black h-12 shadow-xl shadow-black/10">
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isPublished ? <Globe className="h-5 w-5" /> : <Save className="h-5 w-5" />)}
                  <span className="ml-2">{isPublished ? 'Publish Now' : 'Save Draft'}</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
