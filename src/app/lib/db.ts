// This is a placeholder for actual Prisma client if it were installed.
// Since we are simulating the DB functionality in a scaffolded NextJS environment without a real DB connection, 
// we will use a global mock store or a local storage simulation for this demo.
// In a real project, this would be: 
// import { PrismaClient } from '@prisma/client'
// export const db = new PrismaClient()

import { GenerateBlogSummaryOutput } from '@/ai/flows/generate-blog-summary';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: string;
}

export interface Blog {
  id: string;
  userId: string;
  title: string;
  slug: string;
  content: string;
  summary?: string | null;
  isPublished: boolean;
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

// In-memory store to simulate PostgreSQL + Prisma
class MockDB {
  users: User[] = [];
  blogs: Blog[] = [];
  likes: Like[] = [];
  comments: Comment[] = [];

  constructor() {
    // Initial data for demo
    const demoUser: User = {
      id: 'u1',
      email: 'demo@rival.io',
      name: 'Demo User',
      passwordHash: '$2b$10$demoHash', // Simulating hashed password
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
export const db = globalForDb.mockDb || new MockDB();
if (process.env.NODE_ENV !== 'production') globalForDb.mockDb = db;
