'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { setSession, logout } from './auth';

/**
 * SESSION ACTIONS
 * These actions manage the server-side cookie.
 */

export async function createSessionAction(userId: string) {
  await setSession(userId);
  // Revalidate the root to ensure navbar updates immediately
  revalidatePath('/', 'layout');
  return { success: true };
}

export async function signOutAction() {
  await logout();
  revalidatePath('/', 'layout');
  redirect('/login');
}

/**
 * REVALIDATION ACTIONS
 * Triggered after client-side writes to refresh server-rendered pages.
 */

export async function revalidateDashboardAction() {
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/blogs');
  revalidatePath('/feed');
}

export async function revalidateFeedAction() {
  revalidatePath('/feed');
}
