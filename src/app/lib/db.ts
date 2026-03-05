/**
 * @fileOverview Data entity definitions for the PlatformStream blog platform.
 * These interfaces match the Firestore schema defined in backend.json.
 */

export interface User {
  id: string;
  email: string;
  name: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Blog {
  id: string;
  userId: string;
  authorName?: string;
  title: string;
  slug: string;
  content: string;
  summary?: string | null;
  tags: string[];
  isPublished: boolean;
  views: number;
  likesCount?: number;
  commentsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Like {
  id: string;
  userId: string;
  blogId: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  blogId: string;
  content: string;
  createdAt: string;
}

export interface Bookmark {
  id: string;
  userId: string;
  blogId: string;
  createdAt: string;
}

/**
 * PRODUCTION MIGRATION:
 * We no longer use a local 'db' object. All data is fetched via 
 * Firestore SDK or Hooks (useCollection, useDoc).
 * This file now serves as the source of truth for TypeScript interfaces.
 */
