'use client';

import { createBlog } from '@/app/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { Save, Eye, ChevronLeft, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function NewBlogPage() {
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(false);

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

      <form action={async (formData) => {
        setLoading(true);
        formData.append('isPublished', isPublished.toString());
        await createBlog(formData);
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
                    placeholder="Enter an engaging title..." 
                    className="text-xl font-bold h-14 border-none bg-slate-50 focus:bg-white transition-all shadow-none placeholder:text-slate-300" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-sm font-bold uppercase tracking-wider text-slate-400">Content</Label>
                  <Textarea 
                    id="content" 
                    name="content" 
                    placeholder="Tell your story..." 
                    className="min-h-[400px] border-none bg-slate-50 focus:bg-white transition-all shadow-none resize-none text-lg leading-relaxed placeholder:text-slate-300" 
                    required 
                  />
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
                <CardDescription className="text-white/80">Manage visibility and AI tools</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/10">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold text-white">Publicly Live</Label>
                    <p className="text-[10px] text-white/60">Visible on your public feed</p>
                  </div>
                  <Switch checked={isPublished} onCheckedChange={setIsPublished} className="data-[state=checked]:bg-accent" />
                </div>
                
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">AI Summary</p>
                  <p className="text-xs leading-relaxed text-white/80 italic">
                    Summary will be generated automatically upon publishing.
                  </p>
                </div>

                <Button 
                  type="submit" 
                  disabled={loading} 
                  className="w-full bg-white text-primary hover:bg-slate-50 font-black h-12 shadow-xl shadow-black/10 transition-all hover:-translate-y-1"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isPublished ? <Globe className="h-5 w-5" /> : <Save className="h-5 w-5" />)}
                  <span className="ml-2">{isPublished ? 'Publish Now' : 'Save Draft'}</span>
                </Button>
              </CardContent>
            </Card>

            <div className="p-6 rounded-2xl bg-slate-100 border border-slate-200">
              <h4 className="font-bold text-sm mb-2 text-slate-700">Writing Guidelines</h4>
              <ul className="text-xs text-slate-500 space-y-3">
                <li className="flex gap-2">
                  <span className="text-primary font-bold">1.</span>
                  Use descriptive headings to structure your content.
                </li>
                <li className="flex gap-2">
                  <span className="text-primary font-bold">2.</span>
                  Keep paragraphs short for better readability on mobile.
                </li>
                <li className="flex gap-2">
                  <span className="text-primary font-bold">3.</span>
                  Ensure your slug is unique and descriptive.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

import { Globe } from 'lucide-react';