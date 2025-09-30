'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { app } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import type { Role } from '@/app/onboarding/page';
import { getUserProfile, type UserProfile } from '@/lib/firestore';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  role: Role | null;
  signUpWithEmail: (email: string, password: string) => Promise<any>;
  signInWithEmail: (email: string, password: string) => Promise<any>;
  signInWithGoogle: () => Promise<any>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<Role | null>(null);
  const auth = getAuth(app);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        setUser(user);
        const userProfile = await getUserProfile(user.uid);
        if (userProfile) {
          setProfile(userProfile);
          const userRole = userProfile.role as Role;
          setRole(userRole);
           // For compatibility with old onboarding flow
          localStorage.setItem('onboardingRole', userRole);

          if (pathname.startsWith('/login') || pathname.startsWith('/signup')) {
            router.replace('/dashboard');
          }
        } else if (!pathname.startsWith('/onboarding')) {
            // If no profile, but user exists, they need to onboard.
            router.replace('/onboarding');
        }
      } else {
        setUser(null);
        setProfile(null);
        setRole(null);
        const isPublicPage = pathname === '/' || pathname.startsWith('/login') || pathname.startsWith('/signup');
        if (!isPublicPage && !pathname.startsWith('/onboarding')) {
          router.replace('/login');
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const signUpWithEmail = (email: string, password: string) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const signInWithEmail = (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signInWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  };

  const signOut = () => {
    localStorage.removeItem('onboardingRole');
    setProfile(null);
    setRole(null);
    return firebaseSignOut(auth);
  };

  const value = {
    user,
    profile,
    loading,
    role,
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    signOut,
  };
  
  if (loading) {
    return (
       <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
