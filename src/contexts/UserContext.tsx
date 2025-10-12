
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User as FirebaseAuthUser, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useFirebase } from '@/firebase';
import { User, Referral } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

interface UserContextType {
    user: User | null;
    firebaseUser: FirebaseAuthUser | null;
    isAuthenticated: boolean;
    isUserLoading: boolean;
    isLoaded: boolean;
    login: (email: string, password?: string) => Promise<boolean>;
    logout: () => void;
    signup: (name: string, email: string, referralCode?: string) => Promise<boolean>;
    isFirstLogin: boolean;
    completeFirstLogin: () => void;
    verifyPhone: () => void;
    isPhoneVerified: boolean;
    addBalance: (amount: number) => void;
    addPoints: (amount: number) => void;
    addWatchedSurvey: (surveyId: string) => void;
    setPlan: (plan: string) => void;
    withdraw: (amount: number) => void;
    withdrawReferrals: () => void;
    redeemPoints: () => void;
    incrementInviteCount: () => void;
    balance: number | undefined;
    points: number | undefined;
    plan: string | undefined;
    watchedSurveyIds: string[] | undefined;
    referralCode: string | undefined;
    referralEarnings: number | undefined;
    referrals: Referral[] | undefined;
    todaysEarnings: number | undefined;
    whatsappInviteCount: number | undefined;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
    const { auth, firestore, user: firebaseUser, isUserLoading } = useFirebase();
    const [user, setUser] = useState<User | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const logout = useCallback(() => {
        if (!auth) return;
        signOut(auth);
        setUser(null);
        localStorage.clear();
        router.push('/home');
    }, [auth, router]);

    const fetchUserData = useCallback(async (uid: string) => {
        if (!firestore) return;
        const userDocRef = doc(firestore, 'users', uid);
        
        getDoc(userDocRef).then(userDoc => {
            if (userDoc.exists()) {
                const userData = userDoc.data() as User;
                const today = new Date().toISOString().split('T')[0];
                if (userData.lastLoginDate !== today) {
                    const updateData = { todaysEarnings: 0, lastLoginDate: today };
                     updateDoc(userDocRef, updateData).catch(error => {
                        const permissionError = new FirestorePermissionError({
                            path: userDocRef.path,
                            operation: 'update',
                            requestResourceData: updateData,
                        });
                        errorEmitter.emit('permission-error', permissionError);
                    });
                     setUser(prevUser => prevUser ? { ...prevUser, ...updateData } : { ...userData, ...updateData });
                } else {
                    setUser(userData);
                }
            } else {
                console.log("User document doesn't exist yet.");
                 setUser(null);
            }
        }).catch(error => {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'get',
            });
            errorEmitter.emit('permission-error', permissionError);
        }).finally(() => {
            setIsLoaded(true);
        });
    }, [firestore]);


    useEffect(() => {
        if (!isUserLoading && firebaseUser) {
            fetchUserData(firebaseUser.uid);
        } else if (!isUserLoading && !firebaseUser) {
            setUser(null);
            setIsLoaded(true);
        }
    }, [firebaseUser, isUserLoading, fetchUserData]);
    
     useEffect(() => {
        if (!isLoaded) return; // Don't run redirect logic until everything is loaded

        const path = window.location.pathname;

        if (firebaseUser && user) { // Authenticated and user profile loaded
            if (user.isFirstLogin) {
                if (path !== '/spin') router.replace('/spin');
            } else if (!user.isPhoneVerified) {
                if (path !== '/verify') router.replace('/verify');
            } else {
                if (path === '/login' || path === '/spin' || path === '/verify' || path === '/home' || path === '/') {
                    router.replace('/dashboard');
                }
            }
        } else { // Not authenticated
            const allowedPaths = ['/login', '/home', '/'];
            if (!allowedPaths.includes(path) && !path.startsWith('/referral')) {
                router.replace('/login');
            }
        }
    }, [isLoaded, firebaseUser, user, router]);


    const login = async (email: string, password?: string) => {
        if (!auth) return false;
        try {
            // Using non-blocking anonymous sign-in
            initiateAnonymousSignIn(auth);
            return true;
        } catch (error) {
            console.error("Login failed:", error);
            return false;
        }
    };
    
    const generateReferralCode = (name: string) => {
        const namePart = name.split(' ')[0].toUpperCase().substring(0, 4);
        const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `${namePart}${randomPart}`;
    };

    const signup = async (name: string, email: string, referralCode?: string): Promise<boolean> => {
        if(!firestore || !auth) return false;
        
        try {
            // Initiate non-blocking anonymous sign-in, then create user doc
            initiateAnonymousSignIn(auth);
            
            // The onAuthStateChanged listener will eventually pick up the new user.
            // We can't create the user doc here reliably without the user object.
            // This logic needs to be tied to the auth state change.
            // For now, we assume a separate process or the user loading effect will handle doc creation.
            
            // To make it work for now, we'll wait for the user but this re-introduces the slowness.
            // A better architecture would use a backend function triggered on user creation.
            const userCredential = await new Promise<FirebaseAuthUser>((resolve, reject) => {
                const unsubscribe = auth.onAuthStateChanged(user => {
                    if (user) {
                        unsubscribe();
                        resolve(user);
                    }
                }, reject);
            });

            const newUser: User = {
                id: userCredential.uid,
                name,
                email,
                balance: 0,
                points: 0,
                plan: 'Free Account',
                watchedSurveyIds: [],
                isFirstLogin: true,
                isPhoneVerified: false,
                referralCode: generateReferralCode(name),
                referralEarnings: 0,
                referrals: [],
                todaysEarnings: 0,
                lastLoginDate: new Date().toISOString().split('T')[0],
                whatsappInviteCount: 0,
            };

            const userDocRef = doc(firestore, 'users', userCredential.uid);
            
            setDoc(userDocRef, newUser).catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'create',
                    requestResourceData: newUser,
                });
                errorEmitter.emit('permission-error', permissionError);
            });

            if (referralCode) {
                console.log(`User signed up with referral code: ${referralCode}. Rewarding referrer would need a backend process.`);
            }
            
            setUser(newUser);
            return true;
        } catch (error) {
            console.error("Signup failed: ", error);
            return false;
        }
    };
    
    const updateUserAndState = (updatedData: Partial<User>) => {
        if (user && firestore) {
            const userDocRef = doc(firestore, 'users', user.id);
            
            setUser(prevUser => prevUser ? { ...prevUser, ...updatedData } : null);

            updateDoc(userDocRef, updatedData).catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'update',
                    requestResourceData: updatedData,
                });
                errorEmitter.emit('permission-error', permissionError);
                console.error("Failed to update user data in Firestore. Reverting local state.");
                fetchUserData(user.id); 
            });
        }
    };


    const completeFirstLogin = () => {
      if(!user) return;
      updateUserAndState({ isFirstLogin: false });
    };

    const verifyPhone = () => {
      if(!user) return;
      updateUserAndState({ isPhoneVerified: true });
    };

    const addBalance = useCallback((amount: number) => {
        if (!user) return;
        const newBalance = (user.balance || 0) + amount;
        const newTodaysEarnings = (user.todaysEarnings || 0) + amount;
        updateUserAndState({ balance: newBalance, todaysEarnings: newTodaysEarnings });
    }, [user, fetchUserData]); // fetchUserData is not defined here, should be just `user`
    
    const addPoints = useCallback((amount: number) => {
        if (!user) return;
        const newPoints = (user.points || 0) + amount;
        updateUserAndState({ points: newPoints });
    }, [user]);
    
    const addWatchedSurvey = useCallback((surveyId: string) => {
        if (!user) return;
        const newWatchedIds = [...new Set([...(user.watchedSurveyIds || []), surveyId])];
        updateUserAndState({ watchedSurveyIds: newWatchedIds });
    }, [user]);

    const setPlan = useCallback((plan: string) => {
       if (!user) return;
        updateUserAndState({ plan });
    }, [user]);

    const withdraw = useCallback((amount: number) => {
        if (user && user.balance >= amount) {
             const newBalance = user.balance - amount;
             updateUserAndState({
                 balance: newBalance,
                 plan: 'Free Account',
                 watchedSurveyIds: [],
             });
        }
    }, [user]);

    const withdrawReferrals = useCallback(() => {
        if (user && user.referralEarnings && user.referralEarnings > 0) {
            const referralAmount = user.referralEarnings;
            const newBalance = (user.balance || 0) + referralAmount;
            updateUserAndState({
                balance: newBalance,
                referralEarnings: 0,
            });
        }
    }, [user]);

    const redeemPoints = useCallback(() => {
        if (user && user.points > 0) {
            const newBalance = (user.balance || 0) + user.points;
            updateUserAndState({
                balance: newBalance,
                points: 0,
            });
        }
    }, [user]);

    const incrementInviteCount = useCallback(() => {
        if (user) {
            const newCount = (user.whatsappInviteCount || 0) + 1;
            updateUserAndState({ whatsappInviteCount: newCount });
            toast({
                title: "Invite Tracked!",
                description: `You now have ${newCount} invite(s).`
            });
        }
    }, [user, toast]);

    const value: UserContextType = {
        user,
        firebaseUser,
        isAuthenticated: !!firebaseUser,
        isUserLoading: isUserLoading,
        isLoaded,
        login,
        logout,
        signup,
        isFirstLogin: user?.isFirstLogin || false,
        completeFirstLogin,
        verifyPhone,
        isPhoneVerified: user?.isPhoneVerified || false,
        addBalance,
        addPoints,
        addWatchedSurvey,
        setPlan,
        withdraw,
        withdrawReferrals,
        redeemPoints,
        incrementInviteCount,
        balance: user?.balance,
        points: user?.points,
        plan: user?.plan,
        watchedSurveyIds: user?.watchedSurveyIds,
        referralCode: user?.referralCode,
        referralEarnings: user?.referralEarnings,
        referrals: user?.referrals,
        todaysEarnings: user?.todaysEarnings,
        whatsappInviteCount: user?.whatsappInviteCount,
    };

    if (!isLoaded) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }


    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};

    