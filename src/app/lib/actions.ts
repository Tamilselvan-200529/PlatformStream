'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { setSession, logout } from './auth';

/**
 * SESSION ACTIONS
 * These actions manage the server-side cookie only.
 * Authentication logic should remain on the client.
 */

export async function createSessionAction(userId: string) {
  await setSession(userId);
  return { success: true };
}

export async function signOutAction() {
  await logout();
  // Ensure the entire app tree is aware the session is gone
  revalidatePath('/', 'layout');
  redirect('/login');
}

/**
 * REVALIDATION ACTIONS
 * Triggered after client-side writes to refresh server-rendered pages.
 */

export async function revalidateDashboardAction() {
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/feed');
}

export async function revalidateFeedAction() {
  revalidatePath('/feed');
}
