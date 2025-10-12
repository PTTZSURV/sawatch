
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User as FirebaseAuthUser, signInAnonymously, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useFirebase } from '@/firebase';
import { User, Referral } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface UserContextType {
    user: User | null;
    firebaseUser: FirebaseAuthUser | null;
    isAuthenticated: boolean;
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
                    userData.todaysEarnings = 0;
                    userData.lastLoginDate = today;
                    const updateData = { todaysEarnings: 0, lastLoginDate: today };
                    updateDoc(userDocRef, updateData).catch(error => {
                        const permissionError = new FirestorePermissionError({
                            path: userDocRef.path,
                            operation: 'update',
                            requestResourceData: updateData,
                        });
                        errorEmitter.emit('permission-error', permissionError);
                    });
                }
                setUser(userData);
            } else {
                console.log("User document doesn't exist yet.");
            }
        }).catch(error => {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'get',
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }, [firestore]);


    useEffect(() => {
        if (!isUserLoading && firebaseUser) {
            fetchUserData(firebaseUser.uid).finally(() => setIsLoaded(true));
        } else if (!isUserLoading && !firebaseUser) {
            setUser(null);
            setIsLoaded(true);
        }
    }, [firebaseUser, isUserLoading, fetchUserData]);
    
     useEffect(() => {
        if (isLoaded) {
            if (firebaseUser) { // Authenticated
                 if (user?.isFirstLogin) {
                    router.replace('/spin');
                } else if (user && !user.isPhoneVerified) {
                    router.replace('/verify');
                } else if(user) {
                    // This is the default state for a fully authenticated and verified user.
                    // No redirect needed if they are already in the dashboard area.
                    // Or redirect to dashboard if they land elsewhere.
                    if(!window.location.pathname.startsWith('/dashboard')) {
                        router.replace('/dashboard');
                    }
                }
            } else {
                // Not authenticated
                const allowedPaths = ['/login', '/home', '/spin', '/verify'];
                if (!allowedPaths.some(p => window.location.pathname.startsWith(p)) && window.location.pathname !== '/') {
                     router.replace('/login');
                }
            }
        }
    }, [isLoaded, firebaseUser, user, router]);


    const login = async (email: string, password?: string) => {
        if (!auth) return false;
        try {
            const userCredential = await signInAnonymously(auth);
            const fbUser = userCredential.user;
            // Fetching user data is now handled by the useEffect listening to firebaseUser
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
            const userCredential = await signInAnonymously(auth);
            const firebaseUser = userCredential.user;

            const newUser: User = {
                id: firebaseUser.uid,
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

            const userDocRef = doc(firestore, 'users', firebaseUser.uid);
            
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
            
            // Setting the user state directly to avoid waiting for the next fetch cycle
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
    }, [user, updateUserAndState]);
    
    const addPoints = useCallback((amount: number) => {
        if (!user) return;
        const newPoints = (user.points || 0) + amount;
        updateUserAndState({ points: newPoints });
    }, [user, updateUserAndState]);
    
    const addWatchedSurvey = useCallback((surveyId: string) => {
        if (!user) return;
        const newWatchedIds = [...new Set([...(user.watchedSurveyIds || []), surveyId])];
        updateUserAndState({ watchedSurveyIds: newWatchedIds });
    }, [user, updateUserAndState]);

    const setPlan = useCallback((plan: string) => {
       if (!user) return;
        updateUserAndState({ plan });
    }, [user, updateUserAndState]);

    const withdraw = useCallback((amount: number) => {
        if (user && user.balance >= amount) {
             const newBalance = user.balance - amount;
             updateUserAndState({
                 balance: newBalance,
                 plan: 'Free Account',
                 watchedSurveyIds: [],
             });
        }
    }, [user, updateUserAndState]);

    const withdrawReferrals = useCallback(() => {
        if (user && user.referralEarnings && user.referralEarnings > 0) {
            const referralAmount = user.referralEarnings;
            const newBalance = (user.balance || 0) + referralAmount;
            updateUserAndState({
                balance: newBalance,
                referralEarnings: 0,
            });
        }
    }, [user, updateUserAndState]);

    const redeemPoints = useCallback(() => {
        if (user && user.points > 0) {
            const newBalance = (user.balance || 0) + user.points;
            updateUserAndState({
                balance: newBalance,
                points: 0,
            });
        }
    }, [user, updateUserAndState]);

    const incrementInviteCount = useCallback(() => {
        if (user) {
            const newCount = (user.whatsappInviteCount || 0) + 1;
            updateUserAndState({ whatsappInviteCount: newCount });
            toast({
                title: "Invite Tracked!",
                description: `You now have ${newCount} invite(s).`
            });
        }
    }, [user, toast, updateUserAndState]);

    const value: UserContextType = {
        user,
        firebaseUser,
        isAuthenticated: !!firebaseUser,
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
