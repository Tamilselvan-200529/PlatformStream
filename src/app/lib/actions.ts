'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { generateBlogSummary } from '@/ai/flows/generate-blog-summary';
import { initializeFirebase } from '@/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  increment
} from 'firebase/firestore';
import { setSession, logout } from './auth';

/**
 * PRODUCTION AUTH ACTIONS
 * These actions manage the session state after client-side authentication.
 */

export async function createSessionAction(userId: string, email: string, name: string) {
  const { firestore } = initializeFirebase();
  
  // Ensure user profile exists in Firestore
  const userRef = doc(firestore, 'users', userId);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) {
    await setDoc(userRef, {
      id: userId,
      email,
      name,
      createdAt: new Date().toISOString()
    });
  }

  await setSession(userId);
  return { success: true };
}

export async function signOutAction() {
  await logout();
  redirect('/login');
}

/**
 * BLOG ACTIONS (FIRESTORE)
 */

export async function createBlog(formData: FormData) {
  const { auth, firestore } = initializeFirebase();
  // We use the firestore instance to verify the session or get the user
  // In this prototype, we rely on the session cookie set previously
  const { getSession } = await import('./auth');
  const user = await getSession();
  if (!user) redirect('/login');

  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const isPublished = formData.get('isPublished') === 'true';
  const tagsStr = formData.get('tags') as string;
  const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : [];
  const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') || `post-${Date.now()}`;

  const blogId = doc(collection(firestore, 'blogs')).id;
  const blogData = {
    id: blogId,
    userId: user.id,
    title,
    content,
    slug,
    tags,
    isPublished,
    views: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // 1. Write to Private User collection
  await setDoc(doc(firestore, 'users', user.id, 'draft_blogs', blogId), blogData);

  // 2. If published, write to Global collection
  if (isPublished) {
    await setDoc(doc(firestore, 'published_blogs', blogId), blogData);
    
    // AI Summarization
    generateBlogSummary({ title, content }).then(async (res) => {
      const blogRef = doc(firestore, 'published_blogs', blogId);
      await updateDoc(blogRef, { summary: res.summary });
    }).catch(() => {});
  }

  revalidatePath('/dashboard');
  revalidatePath('/feed');
  redirect('/dashboard/blogs');
}

export async function updateBlog(blogId: string, formData: FormData) {
  const { getSession } = await import('./auth');
  const user = await getSession();
  if (!user) redirect('/login');

  const { firestore } = initializeFirebase();
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const isPublished = formData.get('isPublished') === 'true';
  const tagsStr = formData.get('tags') as string;
  const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : [];

  const updateData: any = {
    title,
    content,
    isPublished,
    tags,
    updatedAt: new Date().toISOString()
  };

  await updateDoc(doc(firestore, 'users', user.id, 'draft_blogs', blogId), updateData);

  if (isPublished) {
    await setDoc(doc(firestore, 'published_blogs', blogId), {
      ...updateData,
      id: blogId,
      userId: user.id
    }, { merge: true });
  } else {
    await deleteDoc(doc(firestore, 'published_blogs', blogId));
  }

  revalidatePath('/dashboard');
  revalidatePath('/feed');
  redirect('/dashboard/blogs');
}

export async function deleteBlog(blogId: string) {
  const { getSession } = await import('./auth');
  const user = await getSession();
  if (!user) redirect('/login');

  const { firestore } = initializeFirebase();
  await deleteDoc(doc(firestore, 'users', user.id, 'draft_blogs', blogId));
  await deleteDoc(doc(firestore, 'published_blogs', blogId));

  revalidatePath('/dashboard');
  revalidatePath('/feed');
  redirect('/dashboard/blogs');
}

export async function toggleLike(blogId: string) {
  const { getSession } = await import('./auth');
  const user = await getSession();
  if (!user) return { error: 'Login required' };

  const { firestore } = initializeFirebase();
  const likeRef = doc(firestore, 'published_blogs', blogId, 'likes', user.id);
  const likeDoc = await getDoc(likeRef);

  if (likeDoc.exists()) {
    await deleteDoc(likeRef);
  } else {
    await setDoc(likeRef, {
      id: user.id,
      userId: user.id,
      blogId,
      createdAt: new Date().toISOString()
    });
  }

  revalidatePath('/feed');
  return { success: true };
}
