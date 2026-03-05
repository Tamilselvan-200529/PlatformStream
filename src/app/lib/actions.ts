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
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  serverTimestamp,
  increment,
  addDoc
} from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { setSession, logout, getSession } from './auth';

/**
 * PRODUCTION AUTH ACTIONS
 * In a real production environment, the client SDK is preferred for auth,
 * but these server actions manage session state for standard SSR protection.
 */

export async function register(formData: FormData) {
  const email = formData.get('email') as string;
  const name = formData.get('name') as string;
  const password = formData.get('password') as string;
  const { auth, firestore } = initializeFirebase();

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;

    // Create User Profile in Firestore
    await setDoc(doc(firestore, 'users', userId), {
      id: userId,
      email,
      name,
      createdAt: new Date().toISOString()
    });

    await setSession(userId);
  } catch (error: any) {
    return { error: error.message };
  }
  redirect('/dashboard');
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const { auth, firestore } = initializeFirebase();

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;
    await setSession(userId);
  } catch (error: any) {
    // If user doesn't exist, auto-register (Prototype Mode)
    if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
      return register(formData);
    }
    return { error: error.message };
  }
  redirect('/dashboard');
}

export async function signOutAction() {
  const { auth } = initializeFirebase();
  await signOut(auth);
  await logout();
  redirect('/login');
}

/**
 * BLOG ACTIONS (FIRESTORE)
 */

export async function createBlog(formData: FormData) {
  const user = await getSession();
  if (!user) redirect('/login');

  const { firestore } = initializeFirebase();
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
    
    // AI Summarization (Fire and forget in background)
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
  const user = await getSession();
  if (!user) redirect('/login');

  const { firestore } = initializeFirebase();
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const isPublished = formData.get('isPublished') === 'true';
  const tagsStr = formData.get('tags') as string;
  const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : [];

  const updateData = {
    title,
    content,
    isPublished,
    tags,
    updatedAt: new Date().toISOString()
  };

  // Update in user subcollection
  await updateDoc(doc(firestore, 'users', user.id, 'draft_blogs', blogId), updateData);

  // Sync to published blogs
  if (isPublished) {
    await setDoc(doc(firestore, 'published_blogs', blogId), {
      ...updateData,
      id: blogId,
      userId: user.id
    }, { merge: true });
  } else {
    // If it was published and now it's not, remove from public feed
    await deleteDoc(doc(firestore, 'published_blogs', blogId));
  }

  revalidatePath('/dashboard');
  revalidatePath('/feed');
  redirect('/dashboard/blogs');
}

export async function deleteBlog(blogId: string) {
  const user = await getSession();
  if (!user) redirect('/login');

  const { firestore } = initializeFirebase();
  await deleteDoc(doc(firestore, 'users', user.id, 'draft_blogs', blogId));
  await deleteDoc(doc(firestore, 'published_blogs', blogId));

  revalidatePath('/dashboard');
  revalidatePath('/feed');
  redirect('/dashboard/blogs');
}

/**
 * SOCIAL & ANALYTICS ACTIONS
 */

export async function toggleLike(blogId: string) {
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

export async function incrementView(blogId: string) {
  const { firestore } = initializeFirebase();
  const blogRef = doc(firestore, 'published_blogs', blogId);
  await updateDoc(blogRef, {
    views: increment(1)
  }).catch(() => {}); // Silent fail if doc doesn't exist
}
