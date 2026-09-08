import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, SellerStore, SellerApplication } from '../types';
import { 
  auth, 
  googleProvider,
  db,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithCustomToken,
  signInWithPopup,
  signOut, 
  sendPasswordResetEmail, 
  updateFirebaseProfile,
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  token: string | null;
  sellerStore: SellerStore | null;
  sellerStores: SellerStore[];
  activeStoreId: string | null;
  setActiveStoreId: (storeId: string) => void;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register' | 'forgot' | 'verify' | 'reset';
  pendingVerificationEmail: string;
  pendingRegistrationNumber: string;
  pendingResetEmail: string;
  pendingResetCode: string;
  setPendingVerificationEmail: (email: string) => void;
  setPendingRegistrationNumber: (regNo: string) => void;
  setPendingResetEmail: (email: string) => void;
  setPendingResetCode: (code: string) => void;
  openAuthModal: (tab?: 'login' | 'register' | 'forgot' | 'verify' | 'reset') => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; requiresVerification?: boolean; email?: string; registrationNumber?: string; message?: string; code?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password: string, phone?: string, registrationNumber?: string) => Promise<{ success: boolean; requiresVerification?: boolean; email?: string; registrationNumber?: string; message?: string; code?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: { name?: string; phone?: string; avatar?: string }) => Promise<{ success: boolean; message?: string }>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<{ success: boolean; message?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message?: string; email?: string }>;
  verifyResetCode: (code: string, email?: string) => Promise<{ success: boolean; message?: string }>;
  resetPassword: (tokenOrCode: string, newPassword: string, email?: string) => Promise<{ success: boolean; message?: string }>;
  verifyEmail: (code: string, email?: string) => Promise<{ success: boolean; message?: string; code?: string }>;
  resendVerificationCode: (email?: string) => Promise<{ success: boolean; message?: string; remainingSeconds?: number; code?: string }>;
  generateRegistrationNumber: () => Promise<string>;
  validateRegistrationNumber: (regNo: string) => Promise<{ success: boolean; available: boolean; message: string }>;
  applyForSeller: (data: SellerApplication, isAdditional?: boolean) => Promise<{ success: boolean; message?: string; store?: SellerStore; application?: any }>;
  openNewStore: (data: Partial<SellerStore>) => Promise<{ success: boolean; message?: string; store?: SellerStore }>;
  updateSellerStore: (data: Partial<SellerStore>, targetStoreId?: string) => Promise<{ success: boolean; message?: string; store?: SellerStore }>;
  fetchSellerStores: () => Promise<SellerStore[]>;
  refreshAuth: () => Promise<void>;
}

export const ALLOWED_ADMIN_EMAILS = [
  'zentor.admin@gmail.com',
  'zzstorebyzul@gmail.com',
  'zulqarnain.ztoz@gmail.com'
];

export const isAuthorizedAdminEmail = (email?: string | null): boolean => {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return ALLOWED_ADMIN_EMAILS.includes(clean);
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'zentor_auth_token';
const USER_KEY = 'zentor_auth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY) || localStorage.getItem('zentor_auth_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(USER_KEY) || localStorage.getItem('zentor_auth_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string>('');
  const [pendingRegistrationNumber, setPendingRegistrationNumber] = useState<string>('');
  const [pendingResetEmail, setPendingResetEmail] = useState<string>('');
  const [pendingResetCode, setPendingResetCode] = useState<string>('');
  const [sellerStore, setSellerStore] = useState<SellerStore | null>(null);
  const [sellerStores, setSellerStores] = useState<SellerStore[]>([]);
  const [activeStoreId, setActiveStoreId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | 'forgot' | 'verify' | 'reset'>('login');

  // Fetch or sync user document from Firestore or backend
  const syncUserProfile = async (uid: string, fallbackEmail?: string | null, fallbackName?: string | null, idToken?: string) => {
    try {
      // 1. Trigger backend Google Sync to handle initial auto-generated password credentials email & doc persistence
      if (fallbackEmail) {
        try {
          const syncRes = await fetch('/api/auth/google-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              uid,
              email: fallbackEmail,
              name: fallbackName
            })
          });
          const syncData = await syncRes.json();
          if (syncData.success && syncData.user) {
            setUser(syncData.user);
            localStorage.setItem(USER_KEY, JSON.stringify(syncData.user));
            if (syncData.token) {
              setToken(syncData.token);
              localStorage.setItem(TOKEN_KEY, syncData.token);
            }
            return;
          }
        } catch (syncErr) {
          console.warn('[syncUserProfile] Backend sync notice, falling back to Firestore client:', syncErr);
        }
      }

      // 2. Direct Firestore fallback
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      let userData: User;
      if (userSnap.exists()) {
        userData = userSnap.data() as User;
      } else {
        // Create initial user doc in Firestore
        const isAdmin = isAuthorizedAdminEmail(fallbackEmail);
        userData = {
          id: uid,
          name: fallbackName || 'Valued Customer',
          email: fallbackEmail || '',
          role: isAdmin ? 'admin' : 'customer',
          isEmailVerified: true,
          mustChangePassword: true,
          sellerStatus: 'none',
          createdAt: new Date().toISOString()
        };
        await setDoc(userRef, userData);
      }

      setUser(userData);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));

      // 3. Fetch associated seller stores if user is a seller/admin
      if (idToken) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${idToken}` }
          });
          const data = await res.json();
          if (data.success) {
            if (data.store) setSellerStore(data.store);
            if (Array.isArray(data.stores)) {
              setSellerStores(data.stores);
              if (data.stores.length > 0 && !activeStoreId) {
                setActiveStoreId(data.stores[0].id);
              }
            }
          }
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.error('Error syncing user profile:', err);
    }
  };

  // Auth State Observer & Session Restoration
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          // ignore parsing errors
        }
      }

      if (storedToken) {
        setToken(storedToken);
        try {
          const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${storedToken}` }
          });
          const data = await res.json();
          if (res.status === 401 || data.code === 'SESSION_EXPIRED_PASSWORD_CHANGED' || data.code === 'SESSION_EXPIRED') {
            if (isMounted) {
              setUser(null);
              setToken(null);
              setSellerStore(null);
              setSellerStores([]);
              localStorage.removeItem(USER_KEY);
              localStorage.removeItem(TOKEN_KEY);
            }
          } else if (isMounted && data.success && data.user) {
            setUser(data.user);
            localStorage.setItem(USER_KEY, JSON.stringify(data.user));
            if (data.store) {
              setSellerStore(data.store);
            }
            if (Array.isArray(data.stores)) {
              setSellerStores(data.stores);
              if (data.stores.length > 0) {
                setActiveStoreId(prev => prev || data.stores[0].id);
              }
            }
          }
        } catch (err) {
          console.warn('[Auth] Session validation notice:', err);
        }
      }
      if (isMounted) setIsLoading(false);
    }

    restoreSession();

    // Firebase Auth State Observer for Google popup authentication
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const idToken = await firebaseUser.getIdToken();
          setToken(idToken);
          localStorage.setItem(TOKEN_KEY, idToken);
          await syncUserProfile(
            firebaseUser.uid, 
            firebaseUser.email, 
            firebaseUser.displayName, 
            idToken
          );
        } catch (err) {
          console.error('Auth token fetch error:', err);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const refreshAuth = async () => {
    const currentToken = token || localStorage.getItem(TOKEN_KEY);
    if (currentToken) {
      try {
        const res = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
          if (data.store) setSellerStore(data.store);
          if (Array.isArray(data.stores)) {
            setSellerStores(data.stores);
            if (data.stores.length > 0) {
              setActiveStoreId(prev => prev || data.stores[0].id);
            }
          }
        }
      } catch {
        // ignore
      }
    }
  };

  const openAuthModal = (tab: 'login' | 'register' | 'forgot' | 'verify' | 'reset' = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim();
    try {
      // 1. Direct server authentication (robust, Firestore-backed password verification)
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password })
      });
      const data = await res.json();

      if (data.requiresVerification) {
        setPendingVerificationEmail(data.email || cleanEmail);
        if (data.registrationNumber) {
          setPendingRegistrationNumber(data.registrationNumber);
        }
        openAuthModal('verify');
        return {
          success: false,
          requiresVerification: true,
          email: data.email || cleanEmail,
          registrationNumber: data.registrationNumber,
          message: data.message || 'Please verify your email address to log in.'
        };
      }

      if (data.success && data.token && data.user) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        
        // Check if user has store
        if (data.user.storeId) {
          try {
            const storeSnap = await getDoc(doc(db, 'sellerStores', data.user.storeId));
            if (storeSnap.exists()) {
              setSellerStore(storeSnap.data() as SellerStore);
            }
          } catch {
            // ignore
          }
        }

        setIsAuthModalOpen(false);
        return { success: true };
      } else {
        return {
          success: false,
          code: data.code || 'auth/failed',
          message: data.message || 'Invalid email or password. Please try again.'
        };
      }
    } catch (err: any) {
      console.error('Sign in error:', err);
      return { success: false, message: err.message || 'Failed to sign in. Please check your network connection.' };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const idToken = await userCredential.user.getIdToken();
      setToken(idToken);
      localStorage.setItem(TOKEN_KEY, idToken);

      await syncUserProfile(
        userCredential.user.uid,
        userCredential.user.email,
        userCredential.user.displayName,
        idToken
      );

      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err: any) {
      console.error('Google sign in error:', err);
      let message = err.message || 'Google sign-in was cancelled or failed.';
      if (err.code === 'auth/popup-closed-by-user') {
        message = 'Sign-in popup was closed before completing. Please try again.';
      } else if (err.code === 'auth/popup-blocked') {
        message = 'The sign-in popup was blocked by your browser. Please allow popups for this site.';
      } else if (err.code === 'auth/unauthorized-domain') {
        message = 'This preview domain is not in the Firebase authorized domains list. Please add it in Firebase Console -> Authentication -> Settings.';
      }
      return { success: false, message, code: err.code };
    }
  };

  const register = async (name: string, email: string, password: string, phone?: string, registrationNumber?: string) => {
    const cleanEmail = email.trim();
    const cleanName = name.trim();
    const cleanPhone = phone?.trim() || '';
    const cleanRegNo = registrationNumber?.trim() || '';

    try {
      // Direct server registration with Firestore & PBKDF2 hashing
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: cleanName, 
          email: cleanEmail, 
          password, 
          phone: cleanPhone,
          registrationNumber: cleanRegNo || undefined
        })
      });
      const data = await res.json();

      if (data.requiresVerification) {
        setPendingVerificationEmail(data.email || cleanEmail);
        if (data.registrationNumber) {
          setPendingRegistrationNumber(data.registrationNumber);
        }
        openAuthModal('verify');
        return {
          success: true,
          requiresVerification: true,
          email: data.email || cleanEmail,
          registrationNumber: data.registrationNumber,
          message: data.message || 'Account created! Please enter the 6-digit verification code sent to your email.'
        };
      }

      if (data.success && data.token && data.user) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));

        setIsAuthModalOpen(false);
        return { success: true };
      } else {
        return {
          success: false,
          code: data.code || 'auth/registration-failed',
          message: data.message || 'Registration failed. Please check your information and try again.'
        };
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      return { success: false, message: err.message || 'Registration failed. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth).catch(() => {});
    } catch {
      // ignore
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setSellerStore(null);
  };

  const updateProfile = async (data: { name?: string; phone?: string; avatar?: string }) => {
    if (!user) return { success: false, message: 'Not authenticated' };
    const currentToken = token || localStorage.getItem(TOKEN_KEY);
    try {
      if (currentToken) {
        const res = await fetch('/api/auth/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentToken}`
          },
          body: JSON.stringify(data)
        });
        const resData = await res.json();
        if (!resData.success) {
          throw new Error(resData.message || 'Update failed');
        }
      }

      const updatedUser: User = {
        ...user,
        ...(data.name ? { name: data.name } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.avatar !== undefined ? { avatar: data.avatar } : {}),
        updatedAt: new Date().toISOString()
      };

      setUser(updatedUser);
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      return { success: true };
    } catch (err: any) {
      console.error('Update profile error:', err);
      return { success: false, message: err.message || 'Profile update failed' };
    }
  };

  const changePassword = async (oldPassword: string, newPassword: string) => {
    const currentToken = token || localStorage.getItem(TOKEN_KEY);
    if (!currentToken || !user) return { success: false, message: 'Please sign in first to change your password.' };

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({ oldPassword, newPassword })
      });
      const data = await res.json();
      if (data.success) {
        if (data.token) {
          setToken(data.token);
          localStorage.setItem(TOKEN_KEY, data.token);
        }
        if (data.user) {
          setUser(data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        }
        return { success: true, message: data.message || 'Password updated successfully! All other sessions were logged out.' };
      } else {
        return { success: false, message: data.message || 'Failed to update password.' };
      }
    } catch (err: any) {
      console.error('Password update error:', err);
      return { success: false, message: err.message || 'Network error while updating password.' };
    }
  };

  const forgotPassword = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail })
      });
      const data = await res.json();

      if (data.success) {
        setPendingResetEmail(cleanEmail);
        return {
          success: true,
          email: cleanEmail,
          message: data.message || `Password reset instructions and 6-digit code sent to ${cleanEmail}.`
        };
      } else {
        return {
          success: false,
          message: data.message || 'Could not process password reset request.'
        };
      }
    } catch (err: any) {
      console.error('Forgot password error:', err);
      return { success: false, message: err.message || 'Network error while requesting password reset.' };
    }
  };

  const verifyResetCode = async (code: string, targetEmail?: string) => {
    const cleanEmail = (targetEmail || pendingResetEmail || '').trim().toLowerCase();
    const cleanCode = code.trim();

    try {
      const res = await fetch('/api/auth/verify-reset-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, code: cleanCode })
      });
      const data = await res.json();
      return data;
    } catch (err: any) {
      console.error('Verify reset code error:', err);
      return { success: false, message: err.message || 'Verification failed. Please check network connection.' };
    }
  };

  const resetPassword = async (tokenOrCode: string, newPassword: string, targetEmail?: string) => {
    const cleanEmail = (targetEmail || pendingResetEmail || '').trim().toLowerCase();
    const cleanTokenOrCode = tokenOrCode.trim();

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          code: cleanTokenOrCode.length === 6 ? cleanTokenOrCode : undefined,
          token: cleanTokenOrCode.length !== 6 ? cleanTokenOrCode : undefined,
          newPassword
        })
      });
      const data = await res.json();

      if (data.success && data.token && data.user) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        setPendingResetEmail('');
        setPendingResetCode('');
        setIsAuthModalOpen(false);
        return { success: true, message: data.message || 'Password successfully reset! You are now logged in.' };
      }

      return data;
    } catch (err: any) {
      console.error('Reset password error:', err);
      return { success: false, message: err.message || 'Reset password failed. Please check network connection.' };
    }
  };

  const verifyEmail = async (code: string, targetEmail?: string) => {
    try {
      const emailToVerify = targetEmail || pendingVerificationEmail || user?.email;
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ code: code.trim(), email: emailToVerify?.trim() })
      });
      const result = await res.json();
      if (result.success && result.user) {
        setUser(result.user);
        localStorage.setItem(USER_KEY, JSON.stringify(result.user));
        if (result.token) {
          setToken(result.token);
          localStorage.setItem(TOKEN_KEY, result.token);
        }
      }
      return result;
    } catch (err: any) {
      return { success: false, message: err.message || 'Email verification error' };
    }
  };

  const resendVerificationCode = async (targetEmail?: string) => {
    try {
      const emailToResend = targetEmail || pendingVerificationEmail || user?.email;
      if (!emailToResend) {
        return { success: false, message: 'No email specified for verification.' };
      }
      const res = await fetch('/api/auth/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailToResend.trim() })
      });
      const result = await res.json();
      return result;
    } catch (err: any) {
      return { success: false, message: err.message || 'Failed to resend code.' };
    }
  };

  const generateRegistrationNumber = async (): Promise<string> => {
    try {
      const res = await fetch('/api/auth/generate-registration-number');
      const data = await res.json();
      if (data.success && data.registrationNumber) {
        return data.registrationNumber;
      }
      const year = new Date().getFullYear();
      const rand = Math.floor(10000 + Math.random() * 90000);
      return `ZTR-${year}-${rand}`;
    } catch {
      const year = new Date().getFullYear();
      const rand = Math.floor(10000 + Math.random() * 90000);
      return `ZTR-${year}-${rand}`;
    }
  };

  const validateRegistrationNumber = async (regNo: string) => {
    try {
      const res = await fetch(`/api/auth/validate-registration-number?number=${encodeURIComponent(regNo.trim())}`);
      const data = await res.json();
      return data;
    } catch {
      return { success: false, available: false, message: 'Could not validate registration number' };
    }
  };

  const applyForSeller = async (data: SellerApplication, isAdditional = false) => {
    if (!token && !auth.currentUser) {
      openAuthModal('login');
      return { success: false, message: 'Please sign in first to apply as a seller' };
    }
    try {
      const currentToken = token || (await auth.currentUser?.getIdToken());
      const res = await fetch('/api/sellers/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({ ...data, isAdditionalStore: isAdditional })
      });
      const result = await res.json();
      if (result.success) {
        if (result.store) {
          setSellerStore(result.store);
          setSellerStores(prev => [result.store, ...prev.filter(s => s.id !== result.store.id)]);
          setActiveStoreId(result.store.id);
        }
        setUser(prev => {
          if (!prev) return null;
          const updated = {
            ...prev,
            sellerStatus: (result.application?.status === 'approved' || result.store?.status === 'approved') ? ('approved' as const) : ('pending' as const),
            ...(result.user || {})
          };
          localStorage.setItem(USER_KEY, JSON.stringify(updated));
          return updated;
        });
        return { success: true, message: result.message, store: result.store, application: result.application };
      }
      return { success: false, message: result.message || 'Seller application failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error applying for seller' };
    }
  };

  const openNewStore = async (storeData: Partial<SellerStore>) => {
    if (!token && !auth.currentUser) return { success: false, message: 'Not authenticated' };
    try {
      const currentToken = token || (await auth.currentUser?.getIdToken());
      const res = await fetch('/api/seller/open-store', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify(storeData)
      });
      const result = await res.json();
      if (result.success && result.store) {
        setSellerStore(result.store);
        setActiveStoreId(result.store.id);
        setSellerStores(prev => [result.store, ...prev.filter(s => s.id !== result.store.id)]);
        return { success: true, store: result.store, message: result.message };
      }
      return { success: false, message: result.message || 'Failed to open store' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Failed to open store' };
    }
  };

  const fetchSellerStores = async () => {
    const currentToken = token || (await auth.currentUser?.getIdToken()) || localStorage.getItem(TOKEN_KEY);
    if (!currentToken) return [];
    try {
      const res = await fetch('/api/seller/my-stores', {
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.stores)) {
        setSellerStores(data.stores);
        if (data.stores.length > 0) {
          if (!activeStoreId) setActiveStoreId(data.stores[0].id);
          const current = data.stores.find((s: SellerStore) => s.id === (activeStoreId || data.activeStoreId));
          if (current) setSellerStore(current);
          else setSellerStore(data.stores[0]);
        }
        return data.stores;
      }
      return [];
    } catch {
      return [];
    }
  };

  const updateSellerStore = async (data: Partial<SellerStore>, targetStoreId?: string) => {
    if (!token && !auth.currentUser) return { success: false, message: 'Not authenticated' };
    try {
      const currentToken = token || (await auth.currentUser?.getIdToken());
      const storeIdToUpdate = targetStoreId || activeStoreId || sellerStore?.id;
      const res = await fetch('/api/seller/my-store', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
          ...(storeIdToUpdate ? { 'x-store-id': storeIdToUpdate } : {})
        },
        body: JSON.stringify({ ...data, storeId: storeIdToUpdate })
      });
      const result = await res.json();
      if (result.success && result.store) {
        setSellerStore(result.store);
        setSellerStores(prev => prev.map(s => s.id === result.store.id ? result.store : s));
        return { success: true, store: result.store };
      }
      return { success: false, message: result.message || 'Store update failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Store update error' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        sellerStore,
        sellerStores,
        activeStoreId,
        setActiveStoreId,
        isLoading,
        isAuthModalOpen,
        authModalTab,
        pendingVerificationEmail,
        pendingRegistrationNumber,
        pendingResetEmail,
        pendingResetCode,
        setPendingVerificationEmail,
        setPendingRegistrationNumber,
        setPendingResetEmail,
        setPendingResetCode,
        openAuthModal,
        closeAuthModal,
        login,
        loginWithGoogle,
        register,
        logout,
        updateProfile,
        changePassword,
        forgotPassword,
        verifyResetCode,
        resetPassword,
        verifyEmail,
        resendVerificationCode,
        generateRegistrationNumber,
        validateRegistrationNumber,
        applyForSeller,
        openNewStore,
        updateSellerStore,
        fetchSellerStores,
        refreshAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
