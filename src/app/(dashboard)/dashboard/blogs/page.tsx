import { getSession } from '@/app/lib/auth';
import { db } from '@/app/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Edit3, Trash2, Globe, Lock, MoreVertical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { deleteBlog } from '@/app/lib/actions';

export default async function MyBlogsPage() {
  const user = await getSession();
  if (!user) return null;

  const userBlogs = db.blogs.filter(b => b.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-slate-900">My Blogs</h1>
          <p className="text-slate-500">Manage and publish your professional content.</p>
        </div>
        <Link href="/dashboard/blogs/new">
          <Button className="gap-2 shadow-lg shadow-primary/20">
            <PlusCircle className="h-4 w-4" />
            Write New Post
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {userBlogs.length === 0 ? (
          <Card className="border-dashed border-2 bg-transparent">
            <CardContent className="py-20 flex flex-col items-center justify-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <FileText className="h-8 w-8" />
              </div>
              <div className="text-center">
                <p className="font-bold text-lg text-slate-700">No blog posts yet</p>
                <p className="text-sm text-slate-500">Share your first story with the world.</p>
              </div>
              <Link href="/dashboard/blogs/new">
                <Button variant="outline">Get Started</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          userBlogs.map(blog => (
            <Card key={blog.id} className="border-none shadow-sm hover:shadow-md transition-all overflow-hidden bg-white">
              <CardContent className="p-0">
                <div className="flex items-center p-6 gap-6">
                  <div className="hidden sm:flex h-12 w-12 rounded-xl bg-slate-100 items-center justify-center text-slate-400 flex-shrink-0">
                    {blog.isPublished ? <Globe className="h-6 w-6 text-primary" /> : <Lock className="h-6 w-6" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-black text-lg truncate leading-none">{blog.title}</h3>
                      <Badge variant={blog.isPublished ? "default" : "secondary"} className="text-[10px] h-5">
                        {blog.isPublished ? "Live" : "Draft"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span>Created {new Date(blog.createdAt).toLocaleDateString()}</span>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span className="capitalize">{blog.slug}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/dashboard/blogs/${blog.id}/edit`}>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Edit3 className="h-4 w-4" />
                        <span className="hidden md:inline">Edit</span>
                      </Button>
                    </Link>
                    <form action={async () => { 'use server'; await deleteBlog(blog.id); }}>
                      <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/5 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </form>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

import { FileText } from 'lucide-react';