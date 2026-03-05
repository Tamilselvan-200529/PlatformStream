export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Blog {
  id: string;
  userId: string;
  title: string;
  slug: string;
  content: string;
  summary?: string | null;
  tags: string[];
  isPublished: boolean;
  views: number;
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

export interface Notification {
  id: string;
  userId: string; // The person being notified
  type: 'like' | 'comment';
  fromUserId: string;
  blogId: string;
  isRead: boolean;
  createdAt: string;
}

// In-memory store to simulate PostgreSQL + Prisma
class MockDB {
  users: User[] = [];
  blogs: Blog[] = [];
  likes: Like[] = [];
  comments: Comment[] = [];
  bookmarks: Bookmark[] = [];
  notifications: Notification[] = [];

  constructor() {
    // Initial data for demo
    const demoUser: User = {
      id: 'u1',
      email: 'demo@rival.io',
      name: 'Demo User',
      bio: 'Tech enthusiast and full-stack developer.',
      passwordHash: 'password',
      createdAt: new Date().toISOString()
    };
    this.users.push(demoUser);

    const demoBlog: Blog = {
      id: 'b1',
      userId: 'u1',
      title: 'The Future of Professional Blogging',
      slug: 'the-future-of-professional-blogging',
      content: 'Blogging has evolved into a powerful tool for professional growth. This article explores how modern platforms empower creators with AI and secure sharing...',
      isPublished: true,
      tags: ['Technology', 'AI'],
      views: 1240,
      summary: 'An exploration of modern blogging trends and professional growth.',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString()
    };
    this.blogs.push(demoBlog);

    this.comments.push({
      id: 'c1',
      userId: 'u1',
      blogId: 'b1',
      content: 'Insightful read! Looking forward to more.',
      createdAt: new Date().toISOString()
    });

    this.likes.push({
      id: 'l1',
      userId: 'u1',
      blogId: 'b1',
      createdAt: new Date().toISOString()
    });
  }
}

const globalForDb = global as unknown as { mockDb: MockDB };

if (!globalForDb.mockDb) {
  globalForDb.mockDb = new MockDB();
}

export const db = globalForDb.mockDb;