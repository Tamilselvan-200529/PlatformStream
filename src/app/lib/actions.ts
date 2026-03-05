'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { setSession, logout } from './auth';

/**
 * SESSION ACTIONS
 * These actions only manage the server-side cookie.
 * Firebase logic is strictly client-side to maintain authentication context.
 */

export async function createSessionAction(userId: string) {
  await setSession(userId);
  return { success: true };
}

export async function signOutAction() {
  await logout();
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
