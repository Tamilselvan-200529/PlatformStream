'use client';

import { useState, useEffect } from 'react';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { createSessionAction } from '@/app/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { LogIn, Loader2, Info } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const auth = useAuth();
  const firestore = useFirestore();
  const { user: currentUser, isUserLoading } = useUser();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser && !isUserLoading) {
      router.replace('/dashboard');
    }
  }, [currentUser, isUserLoading, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!auth || !firestore) return;
    
    setLoading(true);
    setError('');
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      let user;
      try {
        // Attempt login
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        user = userCredential.user;
      } catch (authError: any) {
        // Prototype mode: Auto-register if user doesn't exist or credentials fail
        if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential' || authError.code === 'auth/wrong-password') {
          const newUserCredential = await createUserWithEmailAndPassword(auth, email, password);
          user = newUserCredential.user;
        } else {
          throw authError;
        }
      }

      if (user) {
        // 1. Sync profile to Firestore (Non-blocking)
        const userRef = doc(firestore, 'users', user.uid);
        setDocumentNonBlocking(userRef, {
          id: user.uid,
          email: user.email,
          name: email.split('@')[0],
          createdAt: new Date().toISOString()
        }, { merge: true });

        // 2. Set server-side session
        await createSessionAction(user.uid);

        // 3. Force hard redirect to ensure cookies are picked up
        window.location.href = '/dashboard';
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed. Please check your credentials.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-2xl border-none">
        <CardHeader className="space-y-2 text-center">
          <Link href="/" className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-black text-2xl mx-auto mb-4 shadow-lg shadow-primary/20">
            P
          </Link>
          <CardTitle className="text-3xl font-black tracking-tight">Welcome Back</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-4">
            {error && (
              <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg font-medium border border-destructive/20 text-center animate-in fade-in zoom-in duration-300">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input 
                id="email" 
                name="email" 
                type="email" 
                placeholder="name@example.com" 
                required 
                disabled={loading || !auth}
                className="bg-slate-50 h-12 border-slate-200" 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                name="password" 
                type="password" 
                required 
                disabled={loading || !auth}
                className="bg-slate-50 h-12 border-slate-200" 
              />
            </div>
            <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-100 flex gap-3 text-[11px] leading-relaxed text-blue-700">
              <Info className="h-4 w-4 flex-shrink-0" />
              <p>Prototyping Mode: Any email will be registered automatically to speed up your testing flow.</p>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 pt-4 pb-8">
            <Button type="submit" className="w-full h-12 text-lg font-bold gap-2 shadow-lg shadow-primary/20" disabled={loading || !auth}>
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <LogIn className="h-5 w-5" />
                  Sign In
                </>
              )}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Don't have an account? <Link href="/register" className="text-primary font-bold hover:underline transition-colors">Create account</Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
