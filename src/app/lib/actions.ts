'use server';

import { db, Blog, User, Like, Comment } from './db';
import { getSession, setSession, logout } from './auth';
import { redirect } from 'next/navigation';
import { generateBlogSummary } from '@/ai/flows/generate-blog-summary';
import { revalidatePath } from 'next/cache';

// AUTH ACTIONS
export async function register(formData: FormData) {
  const email = formData.get('email') as string;
  const name = formData.get('name') as string;
  const password = formData.get('password') as string;

  if (db.users.find(u => u.email === email)) {
    return { error: 'User already exists' };
  }

  const newUser: User = {
    id: Math.random().toString(36).substring(2, 9),
    email,
    name,
    passwordHash: password,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  await setSession(newUser.id);
  redirect('/dashboard');
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required' };
  }

  let user = db.users.find(u => u.email === email);
  
  // Prototype convenience: If user doesn't exist, auto-register them
  if (!user) {
    user = {
      id: Math.random().toString(36).substring(2, 9),
      email,
      name: email.split('@')[0],
      passwordHash: password,
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
  } else if (user.passwordHash !== password) {
    return { error: 'Invalid credentials' };
  }

  await setSession(user.id);
  redirect('/dashboard');
}

export async function signOutAction() {
  await logout();
  redirect('/login');
}

// BLOG ACTIONS
export async function createBlog(formData: FormData) {
  const user = await getSession();
  if (!user) {
    redirect('/login');
    return;
  }

  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const isPublished = formData.get('isPublished') === 'true';
  const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') || `post-${Math.random().toString(36).substring(2, 7)}`;

  const newBlog: Blog = {
    id: Math.random().toString(36).substring(2, 9),
    userId: user.id,
    title,
    content,
    slug,
    isPublished,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.blogs.push(newBlog);

  if (isPublished) {
    generateBlogSummary({ title, content }).then(res => {
      const blog = db.blogs.find(b => b.id === newBlog.id);
      if (blog) blog.summary = res.summary;
    }).catch(err => {
      // Fail silently
    });
  }

  revalidatePath('/dashboard');
  revalidatePath('/feed');
  redirect('/dashboard/blogs');
}

export async function updateBlog(blogId: string, formData: FormData) {
  const user = await getSession();
  if (!user) {
    redirect('/login');
    return;
  }

  const blog = db.blogs.find(b => b.id === blogId && b.userId === user.id);
  if (!blog) {
    return { error: 'Blog not found or unauthorized' };
  }

  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const isPublished = formData.get('isPublished') === 'true';

  blog.title = title;
  blog.content = content;
  blog.isPublished = isPublished;
  blog.updatedAt = new Date().toISOString();

  if (isPublished && !blog.summary) {
    generateBlogSummary({ title, content }).then(res => {
      blog.summary = res.summary;
    }).catch(err => {
      // Fail silently
    });
  }

  revalidatePath('/dashboard');
  revalidatePath('/feed');
  revalidatePath(`/blogs/${blog.slug}`);
  redirect('/dashboard/blogs');
}

export async function deleteBlog(blogId: string) {
  const user = await getSession();
  if (!user) {
    redirect('/login');
    return;
  }

  const index = db.blogs.findIndex(b => b.id === blogId && b.userId === user.id);
  if (index === -1) {
    return { error: 'Blog not found or unauthorized' };
  }

  db.blogs.splice(index, 1);
  revalidatePath('/dashboard/blogs');
  revalidatePath('/feed');
  redirect('/dashboard/blogs');
}

// SOCIAL ACTIONS
export async function toggleLike(blogId: string) {
  const user = await getSession();
  if (!user) return { error: 'Please login to like posts' };

  const existingIndex = db.likes.findIndex(l => l.blogId === blogId && l.userId === user.id);
  if (existingIndex > -1) {
    db.likes.splice(existingIndex, 1);
  } else {
    db.likes.push({
      id: Math.random().toString(36).substring(2, 9),
      userId: user.id,
      blogId,
      createdAt: new Date().toISOString()
    });
  }

  revalidatePath(`/blogs/${blogId}`);
  revalidatePath('/feed');
  return { success: true };
}

export async function addComment(blogId: string, content: string) {
  const user = await getSession();
  if (!user) return { error: 'Please login to comment' };

  if (!content.trim()) return { error: 'Comment cannot be empty' };

  db.comments.push({
    id: Math.random().toString(36).substring(2, 9),
    userId: user.id,
    blogId,
    content,
    createdAt: new Date().toISOString()
  });

  revalidatePath(`/blogs/${blogId}`);
  return { success: true };
}

export async function deleteComment(commentId: string) {
  const user = await getSession();
  if (!user) return { error: 'Unauthorized' };

  const index = db.comments.findIndex(c => c.id === commentId && c.userId === user.id);
  if (index === -1) return { error: 'Comment not found or unauthorized' };

  const comment = db.comments[index];
  db.comments.splice(index, 1);
  
  revalidatePath(`/blogs/${comment.blogId}`);
  return { success: true };
}
